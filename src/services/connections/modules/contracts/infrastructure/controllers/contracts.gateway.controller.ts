import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  Logger,
  Param,
  Patch,
  Post,
  Req,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import type { Request } from 'express';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import type { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import {
  CONTRACT_KAFKA_PATTERNS,
  MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES,
  SEWER_CONTRACT_DOCUMENT_TYPE_CODE,
  VALID_CONTRACT_SIGNATURE_STATUSES,
  WATER_CONTRACT_DOCUMENT_TYPE_CODE,
  type ContractSignatureStatus,
} from '../../domain/constants/contracts.gateway.constants';
import {
  CONTRACT_DOCUMENT_UPLOAD_PORT,
  type IContractDocumentUploadPort,
} from '../../domain/contracts/contract-document-upload.port';
import {
  AttachGeneratedContractDocumentsGatewayRequest,
  GenerateContractGatewayRequest,
  RejectContractSignatureGatewayRequest,
  SignContractGatewayRequest,
} from '../../domain/dto/request/contracts.gateway.requests';

interface AuthenticatedGatewayRequest extends Request {
  user?: AccessTokenPayload;
}

interface SignContractKafkaResult {
  readonly solicitudId?: string;
  readonly newStatus?: string;
  readonly signedContractUrl?: string | null;
  readonly waterSignedContractUrl?: string | null;
  readonly sewerSignedContractUrl?: string | null;
}

interface DualContractUploadedFiles {
  readonly file?: Express.Multer.File[];
  readonly waterFile?: Express.Multer.File[];
  readonly sewerFile?: Express.Multer.File[];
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
    const raw = status?.trim().toUpperCase();
    const mapped = raw === 'FIRMADO_CLIENTE' ? 'FIRMADO_USUARIO' : raw;
    const normalized = mapped as ContractSignatureStatus | undefined;
    if (!normalized || !VALID_CONTRACT_SIGNATURE_STATUSES.has(normalized)) {
      throw new BadRequestException(
        'El estado de firma debe ser FIRMADO_USUARIO, FIRMADO_EPAA o COMPLETO.',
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
   * FASE 10: Generación de Contrato (número automático + listo para firmas)
   * POST /contracts/solicitudes/generar
   */
  @Post('solicitudes/generar')
  @ApiOperation({
    summary: 'Fase 10: Generar contrato de servicio (número automático)',
    description:
      'Crea el registro del contrato con numeración secuencial automática (CTR-EPAA-YYYY-NNNNNN) y transiciona la solicitud a CONTRATO_GENERADO (listo para firma del cliente y EPAA).',
  })
  async generateContract(
    @Body() body: GenerateContractGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
  ): Promise<ApiResponse> {
    try {
      const generatorId = this.resolveUserId(request, body.generatorId);
      if (!generatorId) {
        throw new BadRequestException('El ID del usuario generador es requerido.');
      }

      this.logger.log(`Generating contract for solicitud: ${body.solicitudId}`);
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(this.kafkaClient, CONTRACT_KAFKA_PATTERNS.GENERATE, {
          ...body,
          generatorId,
        }),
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
   * FASE 10 (Adjunto de 2 PDFs oficiales listos para firma):
   * PATCH /contracts/documentos-generados
   */
  @Patch('documentos-generados')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'waterFile', maxCount: 1 },
        { name: 'sewerFile', maxCount: 1 },
      ],
      { limits: { fileSize: MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES } },
    ),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: AttachGeneratedContractDocumentsGatewayRequest })
  @ApiOperation({
    summary:
      'Fase 10: Almacenar los 2 PDFs generados (Agua Potable + Canalización) listos para firma',
    description:
      'Sube los PDFs oficiales generados (EPAA-AA-FCO-07 y EPAA-AA-FCO-08) a documents-service y guarda sus URLs en el contrato para que queden disponibles para firma del cliente y de EPAA.',
  })
  async attachGeneratedDocuments(
    @Body() body: AttachGeneratedContractDocumentsGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
    @UploadedFiles() files?: DualContractUploadedFiles,
  ): Promise<ApiResponse> {
    try {
      const contractId = body.contractId?.trim();
      if (!contractId) {
        throw new BadRequestException('El ID del contrato es requerido.');
      }

      const userId = this.resolveUserId(request, body.userId);
      if (!userId) {
        throw new BadRequestException('El ID del usuario es requerido.');
      }

      const waterFile = files?.waterFile?.[0];
      const sewerFile = files?.sewerFile?.[0];

      if (!waterFile && !sewerFile) {
        throw new BadRequestException(
          'Debe adjuntar al menos uno de los contratos generados (`waterFile` y/o `sewerFile`).',
        );
      }

      let waterGeneratedContractUrl: string | null = null;
      let sewerGeneratedContractUrl: string | null = null;

      if (waterFile) {
        const uploadedWater = await this.documentUploadPort.uploadSignedContract({
          file: waterFile,
          contractId,
          stage: 'CONTRATO_GENERADO',
          signatureStatus: 'PENDIENTE',
          uploadedBy: userId,
          solicitudId: body.solicitudId,
          documentTypeCode: WATER_CONTRACT_DOCUMENT_TYPE_CODE,
        });
        waterGeneratedContractUrl = uploadedWater.previewUrl;
      }

      if (sewerFile) {
        const uploadedSewer = await this.documentUploadPort.uploadSignedContract({
          file: sewerFile,
          contractId,
          stage: 'CONTRATO_GENERADO',
          signatureStatus: 'PENDIENTE',
          uploadedBy: userId,
          solicitudId: body.solicitudId,
          documentTypeCode: SEWER_CONTRACT_DOCUMENT_TYPE_CODE,
        });
        sewerGeneratedContractUrl = uploadedSewer.previewUrl;
      }

      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          CONTRACT_KAFKA_PATTERNS.ATTACH_GENERATED_DOCUMENTS,
          {
            contractId,
            waterGeneratedContractUrl,
            sewerGeneratedContractUrl,
            userId,
          },
        ),
      );

      return new ApiResponse(
        'Documentos del contrato almacenados y listos para firmas',
        result,
        request.url,
        200,
      );
    } catch (error: unknown) {
      this.rethrowError(error);
    }
  }

  /**
   * FASE 11: Firma de Contrato (soporta 2 documentos: Agua Potable + Canalización, o 1 retrocompatible)
   * PATCH /contracts/firmar
   */
  @Patch('firmar')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'waterFile', maxCount: 1 },
        { name: 'sewerFile', maxCount: 1 },
      ],
      { limits: { fileSize: MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES } },
    ),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: SignContractGatewayRequest })
  @ApiOperation({
    summary:
      'Fase 11: Registrar firma del contrato (Agua Potable + Canalización)',
    description:
      'Registra la firma del cliente y/o EPAA adjuntando los 2 contratos firmados (`waterFile`, `sewerFile`) o un archivo único (`file`). Cuando ambas partes han firmado (COMPLETO), transiciona la solicitud a CONTRATO_FIRMADO.',
  })
  async signContract(
    @Body() body: SignContractGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
    @UploadedFiles() files?: DualContractUploadedFiles,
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

      const legacyFile = files?.file?.[0];
      const waterFile = files?.waterFile?.[0];
      const sewerFile = files?.sewerFile?.[0];

      let resolvedSignedContractUrl = body.signedContractUrl?.trim() || '';
      let resolvedWaterSignedUrl = body.waterSignedContractUrl?.trim() || '';
      let resolvedSewerSignedUrl = body.sewerSignedContractUrl?.trim() || '';
      let uploadedDocumentId: string | undefined;

      if (waterFile) {
        const uploadedWater = await this.documentUploadPort.uploadSignedContract({
          file: waterFile,
          contractId,
          stage: 'CONTRATO_FIRMADO',
          signatureStatus,
          uploadedBy: userId,
          solicitudId: body.solicitudId,
          documentTypeCode: WATER_CONTRACT_DOCUMENT_TYPE_CODE,
        });
        resolvedWaterSignedUrl = uploadedWater.previewUrl;
        uploadedDocumentId = uploadedWater.documentId;
      }

      if (sewerFile) {
        const uploadedSewer = await this.documentUploadPort.uploadSignedContract({
          file: sewerFile,
          contractId,
          stage: 'CONTRATO_FIRMADO',
          signatureStatus,
          uploadedBy: userId,
          solicitudId: body.solicitudId,
          documentTypeCode: SEWER_CONTRACT_DOCUMENT_TYPE_CODE,
        });
        resolvedSewerSignedUrl = uploadedSewer.previewUrl;
        uploadedDocumentId = uploadedDocumentId ?? uploadedSewer.documentId;
      }

      if (legacyFile) {
        const uploadedLegacy =
          await this.documentUploadPort.uploadSignedContract({
            file: legacyFile,
            contractId,
            stage: 'CONTRATO_FIRMADO',
            signatureStatus,
            uploadedBy: userId,
            solicitudId: body.solicitudId,
            documentTypeCode: body.documentTypeCode,
          });
        resolvedSignedContractUrl = uploadedLegacy.previewUrl;
        uploadedDocumentId = uploadedLegacy.documentId;
      }

      if (
        !resolvedSignedContractUrl &&
        !resolvedWaterSignedUrl &&
        !resolvedSewerSignedUrl
      ) {
        throw new BadRequestException(
          'Debe adjuntar al menos un archivo firmado (`waterFile`, `sewerFile` o `file`) o indicar su URL.',
        );
      }

      this.logger.log(
        `Signing contract: ${contractId} | status: ${signatureStatus} | water: ${Boolean(resolvedWaterSignedUrl)} | sewer: ${Boolean(resolvedSewerSignedUrl)}`,
      );

      const kafkaResult = await sendKafkaRequest<SignContractKafkaResult>(
        this.kafkaProxy.send(this.kafkaClient, CONTRACT_KAFKA_PATTERNS.SIGN, {
          contractId,
          signatureStatus,
          signedContractUrl:
            resolvedSignedContractUrl ||
            resolvedWaterSignedUrl ||
            resolvedSewerSignedUrl,
          waterSignedContractUrl: resolvedWaterSignedUrl || undefined,
          sewerSignedContractUrl: resolvedSewerSignedUrl || undefined,
          userId,
        }),
      );

      return new ApiResponse(
        'Firma registrada exitosamente',
        {
          ...kafkaResult,
          ...(uploadedDocumentId ? { documentId: uploadedDocumentId } : {}),
        },
        request.url,
        200,
      );
    } catch (error: unknown) {
      this.rethrowError(error);
    }
  }

  /**
   * FASE 11 (Híbrido): Observar / devolver firma del cliente para corrección
   * PATCH /contracts/observar-firma
   */
  @Patch('observar-firma')
  @ApiBody({ type: RejectContractSignatureGatewayRequest })
  @ApiOperation({
    summary: 'Fase 11: Observar y devolver firma de contratos al cliente',
    description:
      'Devuelve el estado de firma a PENDIENTE, guarda la observación visible para el cliente y registra la auditoría en el historial sin retroceder la solicitud.',
  })
  async rejectContractSignature(
    @Body() body: RejectContractSignatureGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
  ): Promise<ApiResponse> {
    try {
      const contractId = body.contractId?.trim();
      if (!contractId) {
        throw new BadRequestException('El ID del contrato es requerido.');
      }

      const reason = body.reason?.trim();
      if (!reason || reason.length < 5) {
        throw new BadRequestException(
          'Debe ingresar un motivo de observación (mínimo 5 caracteres).',
        );
      }

      const reviewerId = this.resolveUserId(request, body.reviewerId);
      if (!reviewerId) {
        throw new BadRequestException('El ID del usuario revisor es requerido.');
      }

      this.logger.log(`Observing contract signature: ${contractId}`);
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          CONTRACT_KAFKA_PATTERNS.REJECT_SIGNATURE,
          {
            contractId,
            reason,
            reviewerId,
          },
        ),
      );

      return new ApiResponse(
        'Observación registrada y devuelta al cliente para nueva carga',
        result,
        request.url,
        200,
      );
    } catch (error: unknown) {
      this.rethrowError(error);
    }
  }

  @Get('solicitudes/:solicitudId')
  @ApiOperation({
    summary: 'Obtener contrato y sus documentos (generados y firmados) por solicitud',
  })
  async getContractBySolicitud(
    @Param('solicitudId') solicitudId: string,
    @Req() request: AuthenticatedGatewayRequest,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          CONTRACT_KAFKA_PATTERNS.GET_BY_SOLICITUD,
          { solicitudId },
        ),
      );
      return new ApiResponse(
        'Contrato obtenido exitosamente',
        result,
        request.url,
        200,
      );
    } catch (error: unknown) {
      this.rethrowError(error);
    }
  }
}
