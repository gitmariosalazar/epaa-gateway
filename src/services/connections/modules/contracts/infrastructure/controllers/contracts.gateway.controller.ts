import {
  BadRequestException,
  Body,
  Controller,
  HttpException,
  Inject,
  Logger,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import type { Request } from 'express';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import type { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import {
  CONTRACT_KAFKA_PATTERNS,
  MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES,
  VALID_CONTRACT_SIGNATURE_STATUSES,
  type ContractSignatureStatus,
} from '../../domain/constants/contracts.gateway.constants';
import {
  CONTRACT_DOCUMENT_UPLOAD_PORT,
  type IContractDocumentUploadPort,
} from '../../domain/contracts/contract-document-upload.port';
import {
  GenerateContractGatewayRequest,
  SignContractGatewayRequest,
} from '../../domain/dto/request/contracts.gateway.requests';

interface AuthenticatedGatewayRequest extends Request {
  user?: AccessTokenPayload;
}

interface SignContractKafkaResult {
  readonly solicitudId?: string;
  readonly newStatus?: string;
}

@Controller('contracts')
@ApiTags('contracts')
export class ContractsGatewayController {
  private readonly logger = new Logger(ContractsGatewayController.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    @Inject(CONTRACT_DOCUMENT_UPLOAD_PORT)
    private readonly documentUploadPort: IContractDocumentUploadPort,
  ) {}

  private resolveUserId(
    request: AuthenticatedGatewayRequest,
    bodyUserId?: string,
  ): string {
    return bodyUserId?.trim() || request.user?.sub?.trim() || '';
  }

  private assertValidSignatureStatus(
    status: string | undefined,
  ): ContractSignatureStatus {
    const normalized = status?.trim() as ContractSignatureStatus | undefined;
    if (!normalized || !VALID_CONTRACT_SIGNATURE_STATUSES.has(normalized)) {
      throw new BadRequestException(
        'El estado de firma debe ser FIRMADO_CLIENTE, FIRMADO_EPAA o COMPLETO.',
      );
    }
    return normalized;
  }

  private rethrowError(error: unknown): never {
    if (error instanceof HttpException) {
      throw error;
    }
    const err = error instanceof RpcException ? error.getError() : error;
    throw new RpcException(err as string | object);
  }

  /**
   * FASE 10: Generación de Contrato
   * POST /contracts/solicitudes/generar
   */
  @Post('solicitudes/generar')
  @ApiOperation({
    summary: 'Fase 10: Generar contrato de servicio',
    description:
      'Crea el documento de contrato basado en los datos del informe de inspección aprobado. Transiciona a CONTRATO_GENERADO.',
  })
  async generateContract(
    @Body() body: GenerateContractGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(`Generating contract for solicitud: ${body.solicitudId}`);
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          CONTRACT_KAFKA_PATTERNS.GENERATE,
          body,
        ),
      );
      return new ApiResponse(
        'Contrato generado exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error: unknown) {
      this.rethrowError(error);
    }
  }

  /**
   * FASE 11: Firma de Contrato
   * PATCH /contracts/firmar
   *
   * Accepts either:
   *  - `multipart/form-data` with physical signed contract file in `file`
   *    (uploaded to `documents-service` under `CONTRATO_SERVICIO`), OR
   *  - `application/json` with an existing `signedContractUrl` (backwards-compatible).
   */
  @Patch('firmar')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: SignContractGatewayRequest })
  @ApiOperation({
    summary: 'Fase 11: Registrar firma del contrato',
    description:
      'Registra la firma del contrato adjuntando el archivo físico firmado (CONTRATO_SERVICIO) o su URL. Cuando estado_firma = COMPLETO transiciona la solicitud a CONTRATO_FIRMADO.',
  })
  async signContract(
    @Body() body: SignContractGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const contractId = body.contractId?.trim();
      if (!contractId) {
        throw new BadRequestException('El ID del contrato es requerido.');
      }

      const signatureStatus = this.assertValidSignatureStatus(
        body.signatureStatus,
      );
      const userId = this.resolveUserId(request, body.userId);
      if (!userId) {
        throw new BadRequestException('El ID del usuario es requerido.');
      }

      let resolvedSignedContractUrl = body.signedContractUrl?.trim() || '';
      let uploadedDocumentId: string | undefined;

      if (file) {
        const uploaded = await this.documentUploadPort.uploadSignedContract({
          file,
          contractId,
          signatureStatus,
          uploadedBy: userId,
          solicitudId: body.solicitudId,
          documentTypeCode: body.documentTypeCode,
        });
        resolvedSignedContractUrl = uploaded.previewUrl;
        uploadedDocumentId = uploaded.documentId;
      }

      if (!resolvedSignedContractUrl) {
        throw new BadRequestException(
          'Debe adjuntar el archivo físico del contrato firmado en `file` o proporcionar `signedContractUrl`.',
        );
      }

      this.logger.log(
        `Signing contract: ${contractId} | status: ${signatureStatus} | hasFile: ${Boolean(file)}`,
      );

      const kafkaResult = await sendKafkaRequest<SignContractKafkaResult>(
        this.kafkaProxy.send(this.kafkaClient, CONTRACT_KAFKA_PATTERNS.SIGN, {
          contractId,
          signatureStatus,
          signedContractUrl: resolvedSignedContractUrl,
          userId,
        }),
      );

      return new ApiResponse(
        'Firma registrada exitosamente',
        {
          ...kafkaResult,
          signedContractUrl: resolvedSignedContractUrl,
          ...(uploadedDocumentId ? { documentId: uploadedDocumentId } : {}),
        },
        request.url,
        200,
      );
    } catch (error: unknown) {
      this.rethrowError(error);
    }
  }
}
