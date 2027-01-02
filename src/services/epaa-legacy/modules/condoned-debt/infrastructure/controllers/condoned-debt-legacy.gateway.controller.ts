import {
  Controller,
  Get,
  Inject,
  Logger,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { environments } from '../../../../../../settings/environments/environments';
import { statusCode } from '../../../../../../settings/environments/status-code';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { CONDONED_DEBT_MESSAGE_PATTERNS } from '../../application/constants/condoned-debt-patterns.constants';
import { CondonedDebtGatewayErrorHelper } from '../../application/helpers/condoned-debt-gateway-error.helper';
import { CondonedDebtFilterMapper } from '../../application/mappers/condoned-debt-filter.mapper';
import {
  CondonedDebtAccountsKafkaPayload,
  CondonedDebtAccountsQueryDto,
  CondonedDebtFilterKafkaPayload,
  CondonedDebtFilterQueryDto,
} from '../../domain/schemas/dto/request/condoned-debt-filter.request';
import {
  CondonedDebtAgingBucketGatewayResponse,
  CondonedDebtInvoiceGatewayResponse,
  CondonedDebtKpiSummaryGatewayResponse,
  CondonedDebtYearlyBreakdownGatewayResponse,
  PaginatedCondonedDebtAccountsGatewayResponse,
} from '../../domain/schemas/dto/response/condoned-debt.response';

@Controller('condoned-debt-legacy')
@ApiTags('Condoned Debt Analytics - Legacy')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class CondonedDebtLegacyGatewayController {
  private readonly logger: Logger = new Logger(
    CondonedDebtLegacyGatewayController.name,
  );

  constructor(
    @Inject(environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT)
    private readonly legacyClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  @Get('kpi-summary')
  @ApiOperation({
    summary: 'GET - Condoned Debt Executive KPI Summary (Legacy)',
    description:
      'Returns executive KPI metrics for unpaid condoned records in dbo.Datos_ingreso (excluding trash fees). Defaults to 2013-01-05 through 2018-03-30.',
  })
  @ApiOkResponse({ type: CondonedDebtKpiSummaryGatewayResponse })
  public async getKpiSummary(
    @Req() request: Request,
    @Query() query: CondonedDebtFilterQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = CondonedDebtFilterMapper.toFilterKafkaPayload(
        query ?? {},
        false,
      );

      this.logger.log(
        `Sending ${CONDONED_DEBT_MESSAGE_PATTERNS.KPI_SUMMARY} request: ${JSON.stringify(payload)}`,
      );

      const response =
        await sendKafkaRequest<CondonedDebtKpiSummaryGatewayResponse>(
          this.kafkaProxy.send<
            CondonedDebtKpiSummaryGatewayResponse,
            CondonedDebtFilterKafkaPayload
          >(
            this.legacyClient,
            CONDONED_DEBT_MESSAGE_PATTERNS.KPI_SUMMARY,
            payload,
          ),
        );

      return new ApiResponse(
        'Condoned debt KPI summary retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      CondonedDebtGatewayErrorHelper.handle(
        this.logger,
        'getKpiSummary',
        error,
      );
    }
  }

  @Get('accounts')
  @ApiOperation({
    summary:
      'GET - Search & List Condoned Debt Accounts by Cadastral Key or Client ID (Legacy)',
    description:
      'Returns paginated unpaid condoned accounts grouped by ClaveCatastral and CodCliente_Ingreso, always including months owed (>= 1) and excluding trash fees.',
  })
  @ApiOkResponse({ type: PaginatedCondonedDebtAccountsGatewayResponse })
  public async getAccounts(
    @Req() request: Request,
    @Query() query: CondonedDebtAccountsQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = CondonedDebtFilterMapper.toAccountsKafkaPayload(
        query ?? {},
      );

      this.logger.log(
        `Sending ${CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNTS} request: ${JSON.stringify(payload)}`,
      );

      const response =
        await sendKafkaRequest<PaginatedCondonedDebtAccountsGatewayResponse>(
          this.kafkaProxy.send<
            PaginatedCondonedDebtAccountsGatewayResponse,
            CondonedDebtAccountsKafkaPayload
          >(
            this.legacyClient,
            CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNTS,
            payload,
          ),
        );

      return new ApiResponse(
        'Condoned debt accounts retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.total,
      );
    } catch (error: unknown) {
      CondonedDebtGatewayErrorHelper.handle(this.logger, 'getAccounts', error);
    }
  }

  @Get('account-invoices')
  @ApiOperation({
    summary:
      'GET - Itemized Condoned Invoices by Cadastral Key or Client ID (Legacy)',
    description:
      'Returns bill-by-bill unpaid condoned records from dbo.Datos_ingreso (excluding trash fees) for a given cadastralKey, clientId, or search term.',
  })
  @ApiOkResponse({
    type: CondonedDebtInvoiceGatewayResponse,
    isArray: true,
  })
  public async getAccountInvoices(
    @Req() request: Request,
    @Query() query: CondonedDebtFilterQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = CondonedDebtFilterMapper.toFilterKafkaPayload(
        query ?? {},
        true,
      );

      this.logger.log(
        `Sending ${CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNT_INVOICES} request: ${JSON.stringify(payload)}`,
      );

      const response = await sendKafkaRequest<
        CondonedDebtInvoiceGatewayResponse[]
      >(
        this.kafkaProxy.send<
          CondonedDebtInvoiceGatewayResponse[],
          CondonedDebtFilterKafkaPayload
        >(
          this.legacyClient,
          CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNT_INVOICES,
          payload,
        ),
      );

      return new ApiResponse(
        'Condoned debt account invoices retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      CondonedDebtGatewayErrorHelper.handle(
        this.logger,
        'getAccountInvoices',
        error,
      );
    }
  }

  @Get('yearly-breakdown')
  @ApiOperation({
    summary: 'GET - Yearly Condoned Debt Breakdown (Legacy)',
    description:
      'Returns yearly aggregated KPIs across the condoned range (default 2013-2018) from dbo.Datos_ingreso, excluding trash fees.',
  })
  @ApiOkResponse({
    type: CondonedDebtYearlyBreakdownGatewayResponse,
    isArray: true,
  })
  public async getYearlyBreakdown(
    @Req() request: Request,
    @Query() query: CondonedDebtFilterQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = CondonedDebtFilterMapper.toFilterKafkaPayload(
        query ?? {},
        false,
      );

      this.logger.log(
        `Sending ${CONDONED_DEBT_MESSAGE_PATTERNS.YEARLY_BREAKDOWN} request: ${JSON.stringify(payload)}`,
      );

      const response = await sendKafkaRequest<
        CondonedDebtYearlyBreakdownGatewayResponse[]
      >(
        this.kafkaProxy.send<
          CondonedDebtYearlyBreakdownGatewayResponse[],
          CondonedDebtFilterKafkaPayload
        >(
          this.legacyClient,
          CONDONED_DEBT_MESSAGE_PATTERNS.YEARLY_BREAKDOWN,
          payload,
        ),
      );

      return new ApiResponse(
        'Condoned debt yearly breakdown retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      CondonedDebtGatewayErrorHelper.handle(
        this.logger,
        'getYearlyBreakdown',
        error,
      );
    }
  }

  @Get('aging-buckets')
  @ApiOperation({
    summary: 'GET - Condoned Debt Aging Buckets Distribution (Legacy)',
    description:
      'Returns account and debt stratification across overdue month buckets (1, 2-3, 4-6, 7-12, 13-24, 25+ months) from dbo.Datos_ingreso, excluding trash fees.',
  })
  @ApiOkResponse({
    type: CondonedDebtAgingBucketGatewayResponse,
    isArray: true,
  })
  public async getAgingBuckets(
    @Req() request: Request,
    @Query() query: CondonedDebtFilterQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload = CondonedDebtFilterMapper.toFilterKafkaPayload(
        query ?? {},
        false,
      );

      this.logger.log(
        `Sending ${CONDONED_DEBT_MESSAGE_PATTERNS.AGING_BUCKETS} request: ${JSON.stringify(payload)}`,
      );

      const response = await sendKafkaRequest<
        CondonedDebtAgingBucketGatewayResponse[]
      >(
        this.kafkaProxy.send<
          CondonedDebtAgingBucketGatewayResponse[],
          CondonedDebtFilterKafkaPayload
        >(
          this.legacyClient,
          CONDONED_DEBT_MESSAGE_PATTERNS.AGING_BUCKETS,
          payload,
        ),
      );

      return new ApiResponse(
        'Condoned debt aging buckets retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      CondonedDebtGatewayErrorHelper.handle(
        this.logger,
        'getAgingBuckets',
        error,
      );
    }
  }
}
