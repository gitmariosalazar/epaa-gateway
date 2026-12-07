import {
  Body,
  Controller,
  Get,
  Inject,
  Logger,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import type { Request } from 'express';
import { AllowedUserTypes } from '../../../../../../auth/decorator/allowed-user-types.decorator';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import {
  SubmitInstallationReportKafkaPayload,
  SubmitInstallationReportRequest,
} from '../../domain/schemas/dto/request/submit-installation-report.request';

interface AuthenticatedRequest extends Request {
  user: AccessTokenPayload;
}

@Controller('installation-report')
@ApiTags('installation-report')
export class InstallationReportGatewayController {
  private readonly logger = new Logger(
    InstallationReportGatewayController.name,
  );

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  private getUserIdFromRequest(request: AuthenticatedRequest): string {
    return request.user.sub;
  }

  @Post('ordenes/informe')
  @ApiOperation({
    summary: 'Fase 14: Enviar informe de instalación (Agua Potable / Alcantarillado)',
    description:
      'El técnico envía el informe de instalación para acometida de AGUA_POTABLE (detalle medidor) o ALCANTARILLADO (detalle tubería/empalme/caja de revisión). Se cierra la OT y se transiciona la solicitud.',
  })
  @UseGuards(AuthGuard)
  @AllowedUserTypes('employee')
  @ApiBearerAuth()
  async submitReport(
    @Body() body: SubmitInstallationReportRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    try {
      const userId = this.getUserIdFromRequest(request);
      const payload: SubmitInstallationReportKafkaPayload = {
        ...body,
        userId,
      };

      this.logger.log(
        `Submitting installation report (${body.serviceType ?? 'AUTO'}) for OT: ${body.workOrderId}`,
      );
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          'installation_report.submit',
          payload,
        ),
      );
      return new ApiResponse(
        'Informe de instalación enviado exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error) {
      const err = error instanceof RpcException ? error.getError() : error;
      throw new RpcException(err as string | object);
    }
  }

  @Get('ordenes/:orderCodeOrRequestNumber/informe')
  @ApiOperation({
    summary:
      'Obtener informe de instalación por código de orden o número de solicitud',
  })
  async getReportByOrderCodeOrRequestNumber(
    @Param('orderCodeOrRequestNumber') orderCodeOrRequestNumber: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.kafkaClient,
          'installation_report.get-by-order-code-or-request-number',
          { orderCodeOrRequestNumber },
        ),
      );
      return new ApiResponse(
        'Informe de instalación obtenido',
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
    summary: 'Obtener informe de instalación por UUID de orden de trabajo',
  })
  async getReportByWorkOrderId(
    @Param('workOrderId') workOrderId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest(
        this.kafkaProxy.send(this.kafkaClient, 'installation_report.get', {
          workOrderId,
        }),
      );
      return new ApiResponse(
        'Informe de instalación obtenido',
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
