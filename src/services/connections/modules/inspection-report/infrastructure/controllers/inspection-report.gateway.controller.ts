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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import type { Request } from 'express';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import type { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import {
  INSPECTION_REPORT_KAFKA_PATTERNS,
  MAX_SIGNED_INSPECTION_REPORT_FILE_SIZE_BYTES,
} from '../../domain/constants/inspection-report.gateway.constants';
import {
  INSPECTION_REPORT_DOCUMENT_UPLOAD_PORT,
  type IInspectionReportDocumentUploadPort,
} from '../../domain/contracts/inspection-report-document-upload.port';
import { ApproveInspectionReportRequest } from '../../domain/schemas/dto/request/approve-inspection-report.request';
import { SubmitInspectionReportRequest } from '../../domain/schemas/dto/request/submit-inspection-report.request';
import { UploadSignedInspectionReportGatewayRequest } from '../../domain/schemas/dto/request/upload-signed-inspection-report.request';

interface AuthenticatedGatewayRequest extends Request {
  user?: AccessTokenPayload;
}

interface UploadSignedInspectionReportKafkaResult {
  readonly reportId?: string;
  readonly solicitudId?: string;
  readonly signedReportUrl?: string;
}

@Controller('inspection-report')
@ApiTags('inspection-report')
export class InspectionReportGatewayController {
  private readonly logger = new Logger(InspectionReportGatewayController.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    @Inject(INSPECTION_REPORT_DOCUMENT_UPLOAD_PORT)
    private readonly documentUploadPort: IInspectionReportDocumentUploadPort,
  ) {}

  private resolveUserId(
    request: AuthenticatedGatewayRequest,
    bodyUserId?: string,
  ): string {
    return bodyUserId?.trim() || request.user?.sub?.trim() || '';
  }

  private rethrowError(error: unknown): never {
    if (error instanceof HttpException) {
      throw error;
    }
    const err = error instanceof RpcException ? error.getError() : error;
    throw new RpcException(err as string | object);
  }

  /**
   * FASE 8: Subida de Informe Técnico
   * POST /inspection-report/ordenes/informe
   */
  @Post('ordenes/informe')
  @ApiOperation({
    summary:
      'Fase 8: Enviar informe técnico de inspección (Agua Potable / Alcantarillado)',
    description:
      'El técnico sube su informe de campo para AGUA_POTABLE (detalle red/presión) o ALCANTARILLADO (detalle colector/gravedad/caja). Cierra la OT y transiciona la solicitud a INFORME_EN_REVISION.',
  })
  async submitReport(
    @Body() body: SubmitInspectionReportRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Submitting inspection report (${body.serviceType ?? 'AUTO'}) for OT: ${body.workOrderId}`,
      );
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          'inspection_report.submit',
          body,
        ),
      );
      return new ApiResponse(
        'Informe técnico enviado exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error) {
      const err = error instanceof RpcException ? error.getError() : error;
      throw new RpcException(err as string | object);
    }
  }

  /**
   * FASE 9 (Paso previo al dictamen): Subida del PDF firmado con las firmas departamentales
   * PATCH /inspection-report/informes/documento-firmado
   */
  @Patch('informes/documento-firmado')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_SIGNED_INSPECTION_REPORT_FILE_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: UploadSignedInspectionReportGatewayRequest })
  @ApiOperation({
    summary:
      'Fase 9 (Paso previo): Cargar solicitud / informe técnico PDF firmado',
    description:
      'Sube el PDF firmado (Hoja EPAA-SERV con las 4 firmas departamentales) a documents-service y registra su URL en el informe de inspección antes de habilitar el dictamen.',
  })
  async uploadSignedReportDocument(
    @Body() body: UploadSignedInspectionReportGatewayRequest,
    @Req() request: AuthenticatedGatewayRequest,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const reportId = body.reportId?.trim();
      if (!reportId) {
        throw new BadRequestException(
          'El ID del informe de inspección es requerido.',
        );
      }

      const userId = this.resolveUserId(request, body.userId);
      if (!userId) {
        throw new BadRequestException('El ID del usuario es requerido.');
      }

      let resolvedSignedReportUrl = body.signedReportUrl?.trim() || '';
      let uploadedDocumentId: string | undefined;

      if (file) {
        const uploaded =
          await this.documentUploadPort.uploadSignedInspectionReport({
            file,
            reportId,
            uploadedBy: userId,
            solicitudId: body.solicitudId,
            documentTypeCode: body.documentTypeCode,
          });
        resolvedSignedReportUrl = uploaded.previewUrl;
        uploadedDocumentId = uploaded.documentId;
      }

      if (!resolvedSignedReportUrl) {
        throw new BadRequestException(
          'Debe adjuntar el archivo PDF firmado en `file` o proporcionar `signedReportUrl`.',
        );
      }

      this.logger.log(
        `Attaching signed inspection report PDF: ${reportId} | hasFile: ${Boolean(file)}`,
      );

      const kafkaResult =
        await sendKafkaRequest<UploadSignedInspectionReportKafkaResult>(
          this.kafkaProxy.send(
            this.kafkaClient,
            INSPECTION_REPORT_KAFKA_PATTERNS.UPLOAD_SIGNED_DOCUMENT,
            {
              reportId,
              signedReportUrl: resolvedSignedReportUrl,
              userId,
            },
          ),
        );

      return new ApiResponse(
        'Informe técnico firmado cargado exitosamente',
        {
          ...kafkaResult,
          signedReportUrl: resolvedSignedReportUrl,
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
   * FASE 9: Aprobación Técnica del Informe
   * PATCH /inspection-report/informes/aprobar
   */
  @Patch('informes/aprobar')
  @ApiOperation({
    summary: 'Fase 9: Aprobar o rechazar el informe técnico',
    description:
      'El jefe de operaciones emite su dictamen. Transiciona a INFORME_APROBADO o RECHAZADA_TECNICA.',
  })
  async approveReport(
    @Body() body: ApproveInspectionReportRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(`Approving inspection report: ${body.reportId}`);
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          'inspection_report.approve',
          body,
        ),
      );
      return new ApiResponse(
        'Dictamen emitido exitosamente',
        result,
        request.url,
        200,
      );
    } catch (error) {
      const err = error instanceof RpcException ? error.getError() : error;
      throw new RpcException(err as string | object);
    }
  }

  @Get('ordenes/:orderCodeOrRequestNumber/informe')
  @ApiOperation({
    summary:
      'Obtener informe técnico por código de orden o número de solicitud',
  })
  async getReport(
    @Req() request: Request,
    @Param('orderCodeOrRequestNumber') orderCodeOrRequestNumber: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Fetching inspection report for: ${orderCodeOrRequestNumber}`,
      );
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          'inspection_report.get-by-order-code-or-request-number',
          { orderCodeOrRequestNumber },
        ),
      );
      return new ApiResponse(
        'Informe técnico obtenido exitosamente',
        result,
        request.url,
        200,
      );
    } catch (error) {
      const err = error instanceof RpcException ? error.getError() : error;
      throw new RpcException(err as string | object);
    }
  }

  @Get('ordenes-trabajo/:workOrderId/informe')
  @ApiOperation({
    summary: 'Obtener informe técnico por UUID de orden de trabajo',
  })
  async getReportByWorkOrderId(
    @Req() request: Request,
    @Param('workOrderId') workOrderId: string,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(this.kafkaClient, 'inspection_report.get', {
          workOrderId,
        }),
      );
      return new ApiResponse(
        'Informe técnico obtenido exitosamente',
        result,
        request.url,
        200,
      );
    } catch (error) {
      const err = error instanceof RpcException ? error.getError() : error;
      throw new RpcException(err as string | object);
    }
  }
}
