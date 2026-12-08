import {
  Controller,
  Get,
  HttpException,
  Inject,
  Logger,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { environments } from '../../../../../../settings/environments/environments';
import { statusCode } from '../../../../../../settings/environments/status-code';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { TankAnalyticsFilterMapper } from '../../application/mappers/tank-analytics-filter.mapper';
import {
  TankAnalyticsFilterQueryDto,
  TankAnalyticsKafkaPayload,
} from '../../domain/schemas/dto/request/tank-analytics-filter.request';
import { TankConnectionDetailGatewayResponse } from '../../domain/schemas/dto/response/tank-connection-detail.response';
import { TankMonthlySummaryGatewayResponse } from '../../domain/schemas/dto/response/tank-monthly-summary.response';

export const TANK_ANALYTICS_MESSAGE_PATTERNS = {
  MONTHLY_SUMMARY: 'epaa-legacy.tank-analytics.monthly-summary',
  CONNECTIONS_DETAIL: 'epaa-legacy.tank-analytics.connections-detail',
} as const;

@Controller('tank-analytics-legacy')
@ApiTags('Tank Analytics - Legacy')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class TankAnalyticsLegacyGatewayController {
  private readonly logger: Logger = new Logger(
    TankAnalyticsLegacyGatewayController.name,
  );

  constructor(
    @Inject(environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT)
    private readonly legacyClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  @Get('monthly-summary')
  @ApiOperation({
    summary: 'GET - Tank Monthly Consumption & Billing Summary (Legacy)',
    description:
      'Obtiene el resumen mensual de consumo, facturación, recaudación y mora de las acometidas asociadas a un tanque para el año indicado.',
  })
  @ApiQuery({
    name: 'year',
    required: true,
    type: Number,
    example: 2026,
    description: 'Año de consulta en AP_LECTURAS (también acepta alias anio).',
  })
  @ApiQuery({
    name: 'tankCode',
    required: true,
    type: String,
    example: 'EL_RANCHO',
    description:
      'Código del tanque en dbo.acometidas_tanque_atuntaqui (también acepta alias codigoTanque).',
  })
  @ApiQuery({
    name: 'excludeDecember',
    required: false,
    type: Boolean,
    example: true,
    description: 'Excluir DICIEMBRE del resumen mensual (por defecto true).',
  })
  @ApiOkResponse({
    type: TankMonthlySummaryGatewayResponse,
    isArray: true,
  })
  public async getMonthlySummary(
    @Req() request: Request,
    @Query() query: TankAnalyticsFilterQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = TankAnalyticsFilterMapper.toKafkaPayload(
        query ?? {},
        true,
      );

      this.logger.log(
        `Sending ${TANK_ANALYTICS_MESSAGE_PATTERNS.MONTHLY_SUMMARY} request: ${JSON.stringify(payload)}`,
      );

      const response = await sendKafkaRequest<
        TankMonthlySummaryGatewayResponse[]
      >(
        this.kafkaProxy.send<
          TankMonthlySummaryGatewayResponse[],
          TankAnalyticsKafkaPayload
        >(
          this.legacyClient,
          TANK_ANALYTICS_MESSAGE_PATTERNS.MONTHLY_SUMMARY,
          payload,
        ),
      );

      return new ApiResponse(
        'Tank monthly summary analytics retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      this.handleControllerError('getMonthlySummary', error);
    }
  }

  @Get('connections-detail')
  @ApiOperation({
    summary: 'GET - Tank Connections Consumption & Debt Detail (Legacy)',
    description:
      'Obtiene el detalle por acometida del tanque con titular, última lectura, promedio anual, desviación, novedades y mora acumulada.',
  })
  @ApiQuery({
    name: 'year',
    required: true,
    type: Number,
    example: 2026,
    description: 'Año de consulta en AP_LECTURAS (también acepta alias anio).',
  })
  @ApiQuery({
    name: 'tankCode',
    required: true,
    type: String,
    example: 'EL_RANCHO',
    description:
      'Código del tanque en dbo.acometidas_tanque_atuntaqui (también acepta alias codigoTanque).',
  })
  @ApiOkResponse({
    type: TankConnectionDetailGatewayResponse,
    isArray: true,
  })
  public async getConnectionsDetail(
    @Req() request: Request,
    @Query() query: TankAnalyticsFilterQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = TankAnalyticsFilterMapper.toKafkaPayload(
        query ?? {},
        false,
      );

      this.logger.log(
        `Sending ${TANK_ANALYTICS_MESSAGE_PATTERNS.CONNECTIONS_DETAIL} request: ${JSON.stringify(payload)}`,
      );

      const response = await sendKafkaRequest<
        TankConnectionDetailGatewayResponse[]
      >(
        this.kafkaProxy.send<
          TankConnectionDetailGatewayResponse[],
          TankAnalyticsKafkaPayload
        >(
          this.legacyClient,
          TANK_ANALYTICS_MESSAGE_PATTERNS.CONNECTIONS_DETAIL,
          payload,
        ),
      );

      return new ApiResponse(
        'Tank connections detail analytics retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      this.handleControllerError('getConnectionsDetail', error);
    }
  }

  private handleControllerError(action: string, error: unknown): never {
    if (error instanceof HttpException || error instanceof RpcException) {
      throw error;
    }

    if (error instanceof Error) {
      this.logger.error(`Error in ${action}: ${error.message}`, error.stack);
      throw new RpcException({
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
        message: error.message,
      });
    }

    if (typeof error === 'object' && error !== null) {
      this.logger.error(`Error in ${action}: ${JSON.stringify(error)}`);
      throw new RpcException(error);
    }

    const fallbackMessage = String(error);
    this.logger.error(`Error in ${action}: ${fallbackMessage}`);
    throw new RpcException({
      statusCode: statusCode.INTERNAL_SERVER_ERROR,
      message: fallbackMessage,
    });
  }
}
