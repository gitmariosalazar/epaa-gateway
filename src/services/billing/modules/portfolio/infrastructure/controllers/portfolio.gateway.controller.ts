import {
  Controller,
  Get,
  Inject,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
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

@Controller('billing/portfolio')
@ApiTags('Billing - Portfolio & Cashier Queue')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class PortfolioGatewayController {
  constructor(
    @Inject(BILLING_MESSAGE_BUS_PORT)
    private readonly billingBus: BillingMessageBusPort,
  ) {}

  @Get('pending')
  @ApiOperation({
    summary: 'Get pending & overdue portfolio with aging buckets',
  })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'cadastralKey', required: false })
  @ApiQuery({ name: 'invoiceTypeCode', required: false })
  @ApiQuery({ name: 'overdueBucket', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async getPendingPortfolio(
    @Req() request: AuthenticatedRequest,
    @Query('clientId') clientId?: string,
    @Query('connectionId') connectionId?: string,
    @Query('cadastralKey') cadastralKey?: string,
    @Query('invoiceTypeCode') invoiceTypeCode?: string,
    @Query('overdueBucket') overdueBucket?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly clientId?: string;
        readonly connectionId?: string;
        readonly cadastralKey?: string;
        readonly invoiceTypeCode?: string;
        readonly overdueBucket?: string;
        readonly limit?: number;
        readonly offset?: number;
      }
    >('billing.portfolio.get-pending', {
      clientId,
      connectionId,
      cadastralKey,
      invoiceTypeCode,
      overdueBucket,
      limit: limit !== undefined ? Number(limit) : undefined,
      offset: offset !== undefined ? Number(offset) : undefined,
    });
    return new ApiResponse(
      'Pending portfolio retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('unified-collection')
  @ApiOperation({
    summary:
      'Get unified collection queue (EPAA invoices + separate third-party receipts) for Ventanilla & Facilito',
  })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'cadastralKey', required: false })
  async getUnifiedCollectionQueue(
    @Req() request: AuthenticatedRequest,
    @Query('clientId') clientId?: string,
    @Query('connectionId') connectionId?: string,
    @Query('cadastralKey') cadastralKey?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly clientId?: string;
        readonly connectionId?: string;
        readonly cadastralKey?: string;
      }
    >('billing.portfolio.get-unified-collection', {
      clientId,
      connectionId,
      cadastralKey,
    });
    return new ApiResponse(
      'Unified collection queue retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('client/:clientId/debt-summary')
  @ApiOperation({
    summary: 'Get aggregated EPAA & third-party debt summary for a client',
  })
  async getClientDebtSummary(
    @Param('clientId') clientId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly clientId: string }
    >('billing.portfolio.get-client-debt-summary', { clientId });
    return new ApiResponse(
      'Client debt summary retrieved successfully',
      response,
      request.url,
      200,
    );
  }
}
