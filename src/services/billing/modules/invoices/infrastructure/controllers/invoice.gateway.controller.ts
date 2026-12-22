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
  AnnulInvoiceGatewayRequest,
  CreateInvoiceGatewayRequest,
  GenerateInvoiceFromReadingGatewayRequest,
  UpdateInvoiceSriStatusGatewayRequest,
} from '../../domain/schemas/dto/request/invoice.gateway.request';

@Controller('billing/invoices')
@ApiTags('Billing - Invoices')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class InvoiceGatewayController {
  constructor(
    @Inject(BILLING_MESSAGE_BUS_PORT)
    private readonly billingBus: BillingMessageBusPort,
  ) {}

  @Post('from-reading')
  @ApiOperation({
    summary:
      'Generate AGUA_POTABLE invoice and separate third-party receipts from a reading',
  })
  async generateFromReading(
    @Body() body: GenerateInvoiceFromReadingGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      GenerateInvoiceFromReadingGatewayRequest & { readonly issuedBy?: string }
    >('billing.invoices.generate-from-reading', {
      ...body,
      issuedBy: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Invoice generated from reading successfully',
      response,
      request.url,
      201,
    );
  }

  @Post()
  @ApiOperation({
    summary:
      'Create a multi-purpose invoice (contracts, work orders, sewerage, other services, NC/ND)',
  })
  async create(
    @Body() body: CreateInvoiceGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      CreateInvoiceGatewayRequest & { readonly issuedBy?: string }
    >('billing.invoices.create', {
      ...body,
      issuedBy: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Invoice created successfully',
      response,
      request.url,
      201,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Search invoices with pagination and filters' })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'billingPeriod', required: false })
  @ApiQuery({ name: 'invoiceTypeCode', required: false })
  @ApiQuery({ name: 'invoiceStatus', required: false })
  @ApiQuery({ name: 'paymentStatusCode', required: false })
  @ApiQuery({ name: 'sriStatus', required: false })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async findPaginated(
    @Req() request: AuthenticatedRequest,
    @Query('clientId') clientId?: string,
    @Query('connectionId') connectionId?: string,
    @Query('billingPeriod') billingPeriod?: string,
    @Query('invoiceTypeCode') invoiceTypeCode?: string,
    @Query('invoiceStatus') invoiceStatus?: string,
    @Query('paymentStatusCode') paymentStatusCode?: string,
    @Query('sriStatus') sriStatus?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly clientId?: string;
        readonly connectionId?: string;
        readonly billingPeriod?: string;
        readonly invoiceTypeCode?: string;
        readonly invoiceStatus?: string;
        readonly paymentStatusCode?: string;
        readonly sriStatus?: string;
        readonly dateFrom?: string;
        readonly dateTo?: string;
        readonly limit?: number;
        readonly offset?: number;
      }
    >('billing.invoices.find-paginated', {
      clientId,
      connectionId,
      billingPeriod,
      invoiceTypeCode,
      invoiceStatus,
      paymentStatusCode,
      sriStatus,
      dateFrom,
      dateTo,
      limit: limit !== undefined ? Number(limit) : undefined,
      offset: offset !== undefined ? Number(offset) : undefined,
    });
    return new ApiResponse(
      'Invoices retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('uuid/:uuid')
  @ApiOperation({ summary: 'Get invoice details by UUID' })
  async findByUuid(
    @Param('uuid') uuid: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoiceUuid: string }
    >('billing.invoices.find-by-uuid', { invoiceUuid: uuid });
    return new ApiResponse(
      'Invoice retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('number/:invoiceNumber')
  @ApiOperation({ summary: 'Get invoice details by SRI invoice number' })
  async findByNumber(
    @Param('invoiceNumber') invoiceNumber: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoiceNumber: string }
    >('billing.invoices.find-by-number', { invoiceNumber });
    return new ApiResponse(
      'Invoice retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice details by numeric ID' })
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoiceId: number }
    >('billing.invoices.find-by-id', { invoiceId: id });
    return new ApiResponse(
      'Invoice retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Patch('annul')
  @ApiOperation({ summary: 'Logically annul an unpaid invoice' })
  async annul(
    @Body() body: AnnulInvoiceGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      AnnulInvoiceGatewayRequest & { readonly annulledBy?: string }
    >('billing.invoices.annul', {
      ...body,
      annulledBy: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Invoice annulled successfully',
      response,
      request.url,
      200,
    );
  }

  @Patch('sri-status')
  @ApiOperation({
    summary: 'Update SRI electronic authorization status and record log entry',
  })
  async updateSriStatus(
    @Body() body: UpdateInvoiceSriStatusGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      UpdateInvoiceSriStatusGatewayRequest
    >('billing.invoices.update-sri-status', body);
    return new ApiResponse(
      'Invoice SRI status updated successfully',
      response,
      request.url,
      200,
    );
  }

  @Get(':id/sri-logs')
  @ApiOperation({
    summary: 'Get SRI transmission and authorization logs for an invoice',
  })
  async getSriLogs(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoiceId: number }
    >('billing.invoices.get-sri-logs', { invoiceId: id });
    return new ApiResponse(
      'Invoice SRI logs retrieved successfully',
      response,
      request.url,
      200,
    );
  }
}
