import { Controller, Get, Inject, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { AuthenticatedRequest } from '../../../../shared/authenticated-request.interface';
import {
  BILLING_MESSAGE_BUS_PORT,
  BillingMessageBusPort,
} from '../../../../shared/ports/billing-message-bus.port';

@Controller('billing/reconciliation')
@ApiTags('Billing - Cash Reconciliation & Third-Party Settlement')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class ReconciliationGatewayController {
  constructor(
    @Inject(BILLING_MESSAGE_BUS_PORT)
    private readonly billingBus: BillingMessageBusPort,
  ) {}

  @Get('daily')
  @ApiOperation({
    summary:
      'Daily cash reconciliation separating FACTURA_EPAA vs COMPROBANTE_TERCERO',
  })
  @ApiQuery({ name: 'dateFrom', required: true, example: '2026-12-01' })
  @ApiQuery({ name: 'dateTo', required: true, example: '2026-12-31' })
  @ApiQuery({ name: 'collectionOrigin', required: false })
  @ApiQuery({ name: 'channelCode', required: false })
  @ApiQuery({ name: 'collectorUserId', required: false })
  @ApiQuery({ name: 'cashRegisterNumber', required: false })
  async getDailyReconciliation(
    @Req() request: AuthenticatedRequest,
    @Query('dateFrom') dateFrom: string,
    @Query('dateTo') dateTo: string,
    @Query('collectionOrigin') collectionOrigin?: string,
    @Query('channelCode') channelCode?: string,
    @Query('collectorUserId') collectorUserId?: string,
    @Query('cashRegisterNumber') cashRegisterNumber?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly dateFrom: string;
        readonly dateTo: string;
        readonly collectionOrigin?: string;
        readonly channelCode?: string;
        readonly collectorUserId?: string;
        readonly cashRegisterNumber?: string;
      }
    >('billing.reconciliation.get-daily', {
      dateFrom,
      dateTo,
      collectionOrigin,
      channelCode,
      collectorUserId,
      cashRegisterNumber,
    });
    return new ApiResponse(
      'Daily reconciliation retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('third-party-settlement')
  @ApiOperation({
    summary:
      'Third-party settlement summary (e.g. TASA_BASURA collected for municipal transfer)',
  })
  @ApiQuery({ name: 'dateFrom', required: true, example: '2026-12-01' })
  @ApiQuery({ name: 'dateTo', required: true, example: '2026-12-31' })
  @ApiQuery({ name: 'conceptCode', required: false })
  @ApiQuery({ name: 'channelCode', required: false })
  async getThirdPartySettlement(
    @Req() request: AuthenticatedRequest,
    @Query('dateFrom') dateFrom: string,
    @Query('dateTo') dateTo: string,
    @Query('conceptCode') conceptCode?: string,
    @Query('channelCode') channelCode?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly dateFrom: string;
        readonly dateTo: string;
        readonly conceptCode?: string;
        readonly channelCode?: string;
      }
    >('billing.reconciliation.get-third-party-settlement', {
      dateFrom,
      dateTo,
      conceptCode,
      channelCode,
    });
    return new ApiResponse(
      'Third-party settlement retrieved successfully',
      response,
      request.url,
      200,
    );
  }
}
