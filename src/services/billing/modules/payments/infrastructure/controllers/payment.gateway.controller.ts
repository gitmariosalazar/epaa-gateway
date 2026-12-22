import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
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
import {
  AuthenticatedRequest,
  extractAuthenticatedUserId,
} from '../../../../shared/authenticated-request.interface';
import {
  BILLING_MESSAGE_BUS_PORT,
  BillingMessageBusPort,
} from '../../../../shared/ports/billing-message-bus.port';
import {
  RegisterCombinedCollectionGatewayRequest,
  RegisterInvoicePaymentGatewayRequest,
  ReverseInvoicePaymentGatewayRequest,
} from '../../domain/schemas/dto/request/payment.gateway.request';

@Controller('billing/payments')
@ApiTags('Billing - Payments & Combined Collection')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class PaymentGatewayController {
  constructor(
    @Inject(BILLING_MESSAGE_BUS_PORT)
    private readonly billingBus: BillingMessageBusPort,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Register a full, partial, or mixed payment for an invoice',
  })
  async registerInvoicePayment(
    @Body() body: RegisterInvoicePaymentGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      RegisterInvoicePaymentGatewayRequest & {
        readonly collectorUserId?: string;
      }
    >('billing.payments.register-invoice-payment', {
      ...body,
      collectorUserId: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Invoice payment registered successfully',
      response,
      request.url,
      201,
    );
  }

  @Post('combined-collection')
  @ApiOperation({
    summary:
      'Atomically collect SRI invoices and third-party receipts (e.g. TASA_BASURA) in one cashier/Facilito transaction',
  })
  async registerCombinedCollection(
    @Body() body: RegisterCombinedCollectionGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      RegisterCombinedCollectionGatewayRequest & {
        readonly collectorUserId?: string;
      }
    >('billing.payments.register-combined-collection', {
      ...body,
      collectorUserId: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Combined collection registered successfully',
      response,
      request.url,
      201,
    );
  }

  @Patch('reverse')
  @ApiOperation({
    summary: 'Reverse a confirmed invoice payment with audit reason',
  })
  async reversePayment(
    @Body() body: ReverseInvoicePaymentGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      ReverseInvoicePaymentGatewayRequest & { readonly reversedBy?: string }
    >('billing.payments.reverse', {
      ...body,
      reversedBy: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Invoice payment reversed successfully',
      response,
      request.url,
      200,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Search invoice payments by filter' })
  @ApiQuery({ name: 'invoiceId', required: false, type: Number })
  @ApiQuery({ name: 'collectionTransactionUuid', required: false })
  @ApiQuery({ name: 'accountingDateFrom', required: false })
  @ApiQuery({ name: 'accountingDateTo', required: false })
  @ApiQuery({ name: 'collectionChannelId', required: false, type: Number })
  @ApiQuery({ name: 'collectorUserId', required: false })
  async findByFilter(
    @Req() request: AuthenticatedRequest,
    @Query('invoiceId') invoiceId?: string,
    @Query('collectionTransactionUuid') collectionTransactionUuid?: string,
    @Query('accountingDateFrom') accountingDateFrom?: string,
    @Query('accountingDateTo') accountingDateTo?: string,
    @Query('collectionChannelId') collectionChannelId?: string,
    @Query('collectorUserId') collectorUserId?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly invoiceId?: number;
        readonly collectionTransactionUuid?: string;
        readonly accountingDateFrom?: string;
        readonly accountingDateTo?: string;
        readonly collectionChannelId?: number;
        readonly collectorUserId?: string;
      }
    >('billing.payments.find-by-filter', {
      invoiceId: invoiceId !== undefined ? Number(invoiceId) : undefined,
      collectionTransactionUuid,
      accountingDateFrom,
      accountingDateTo,
      collectionChannelId:
        collectionChannelId !== undefined
          ? Number(collectionChannelId)
          : undefined,
      collectorUserId,
    });
    return new ApiResponse(
      'Payments retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('invoice/:invoiceId')
  @ApiOperation({ summary: 'Get all payments for a specific invoice' })
  async findByInvoiceId(
    @Param('invoiceId', ParseIntPipe) invoiceId: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoiceId: number }
    >('billing.payments.find-by-invoice', { invoiceId });
    return new ApiResponse(
      'Invoice payments retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment details by ID' })
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoicePaymentId: number }
    >('billing.payments.find-by-id', { invoicePaymentId: id });
    return new ApiResponse(
      'Payment retrieved successfully',
      response,
      request.url,
      200,
    );
  }
}
