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
  AnnulThirdPartyReceiptGatewayRequest,
  CreateThirdPartyReceiptGatewayRequest,
  PayThirdPartyReceiptGatewayRequest,
} from '../../domain/schemas/dto/request/third-party-receipt.gateway.request';

@Controller('billing/third-party-receipts')
@ApiTags('Billing - Third-Party Receipts (Non-SRI)')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class ThirdPartyReceiptGatewayController {
  constructor(
    @Inject(BILLING_MESSAGE_BUS_PORT)
    private readonly billingBus: BillingMessageBusPort,
  ) {}

  @Post()
  @ApiOperation({
    summary:
      'Create a standalone third-party receipt (e.g. TASA_BASURA, outside SRI invoice)',
  })
  async create(
    @Body() body: CreateThirdPartyReceiptGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      CreateThirdPartyReceiptGatewayRequest
    >('billing.third-party-receipts.create', body);
    return new ApiResponse(
      'Third-party receipt created successfully',
      response,
      request.url,
      201,
    );
  }

  @Get('pending')
  @ApiOperation({
    summary:
      'List pending third-party receipts by client, connection, or cadastral key',
  })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'cadastralKey', required: false })
  async findPending(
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
    >('billing.third-party-receipts.find-pending', {
      clientId,
      connectionId,
      cadastralKey,
    });
    return new ApiResponse(
      'Pending third-party receipts retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('reading/:readingId')
  @ApiOperation({
    summary: 'Get third-party receipts associated with a reading',
  })
  async findByReadingId(
    @Param('readingId', ParseIntPipe) readingId: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly readingId: number }
    >('billing.third-party-receipts.find-by-reading', { readingId });
    return new ApiResponse(
      'Third-party receipts retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('invoice/:invoiceId')
  @ApiOperation({
    summary: 'Get third-party receipts informatively linked to an invoice',
  })
  async findByInvoiceId(
    @Param('invoiceId', ParseIntPipe) invoiceId: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly invoiceId: number }
    >('billing.third-party-receipts.find-by-invoice', { invoiceId });
    return new ApiResponse(
      'Linked third-party receipts retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('uuid/:uuid')
  @ApiOperation({ summary: 'Get third-party receipt by UUID' })
  async findByUuid(
    @Param('uuid') uuid: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly receiptUuid: string }
    >('billing.third-party-receipts.find-by-uuid', { receiptUuid: uuid });
    return new ApiResponse(
      'Third-party receipt retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get third-party receipt by numeric ID' })
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly thirdPartyReceiptId: number }
    >('billing.third-party-receipts.find-by-id', { thirdPartyReceiptId: id });
    return new ApiResponse(
      'Third-party receipt retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Post('pay')
  @ApiOperation({ summary: 'Register payment on a third-party receipt' })
  async pay(
    @Body() body: PayThirdPartyReceiptGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      PayThirdPartyReceiptGatewayRequest & { readonly collectorUserId?: string }
    >('billing.third-party-receipts.pay', {
      ...body,
      collectorUserId: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Third-party receipt paid successfully',
      response,
      request.url,
      200,
    );
  }

  @Patch('annul')
  @ApiOperation({ summary: 'Annul an unpaid third-party receipt' })
  async annul(
    @Body() body: AnnulThirdPartyReceiptGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      AnnulThirdPartyReceiptGatewayRequest & { readonly annulledBy?: string }
    >('billing.third-party-receipts.annul', {
      ...body,
      annulledBy: extractAuthenticatedUserId(request),
    });
    return new ApiResponse(
      'Third-party receipt annulled successfully',
      response,
      request.url,
      200,
    );
  }
}
