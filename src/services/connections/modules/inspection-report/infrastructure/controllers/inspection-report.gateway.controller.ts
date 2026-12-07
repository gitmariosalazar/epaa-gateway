import {
  Body,
  Controller,
  Get,
  Inject,
  Logger,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import type { Request } from 'express';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { ApproveInspectionReportRequest } from '../../domain/schemas/dto/request/approve-inspection-report.request';
import { SubmitInspectionReportRequest } from '../../domain/schemas/dto/request/submit-inspection-report.request';

@Controller('inspection-report')
@ApiTags('inspection-report')
export class InspectionReportGatewayController {
  private readonly logger = new Logger(InspectionReportGatewayController.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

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
