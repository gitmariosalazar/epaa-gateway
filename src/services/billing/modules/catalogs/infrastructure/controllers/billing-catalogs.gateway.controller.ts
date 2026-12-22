import {
  Body,
  Controller,
  Get,
  Inject,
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
import { AuthenticatedRequest } from '../../../../shared/authenticated-request.interface';
import {
  BILLING_MESSAGE_BUS_PORT,
  BillingMessageBusPort,
} from '../../../../shared/ports/billing-message-bus.port';
import { GetNextSriSequentialGatewayRequest } from '../../domain/schemas/dto/request/billing-catalogs.gateway.request';

@Controller('billing/catalogs')
@ApiTags('Billing - Catalogs')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class BillingCatalogsGatewayController {
  constructor(
    @Inject(BILLING_MESSAGE_BUS_PORT)
    private readonly billingBus: BillingMessageBusPort,
  ) {}

  @Get('all')
  @ApiOperation({ summary: 'Retrieve all billing & SRI catalogs in one call' })
  @ApiQuery({ name: 'activeOnly', required: false, type: Boolean })
  async getAllCatalogs(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-all', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'Billing catalogs retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('invoice-types')
  @ApiOperation({ summary: 'List billing invoice types' })
  async getInvoiceTypes(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-invoice-types', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'Invoice types retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('sri-document-types')
  @ApiOperation({ summary: 'List SRI document types (01, 03, 04, 05, 00)' })
  async getSriDocumentTypes(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-sri-document-types', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'SRI document types retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('sri-taxes')
  @ApiOperation({
    summary: 'List SRI tax rates (IVA 0%, 15%, Non-Taxable, Exempt)',
  })
  async getSriTaxes(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-sri-taxes', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'SRI taxes retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('collection-channels')
  @ApiOperation({
    summary: 'List collection channels (Ventanilla, Facilito, Bank, Web)',
  })
  async getCollectionChannels(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-collection-channels', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'Collection channels retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('payment-methods')
  @ApiOperation({ summary: 'List SRI-mapped payment methods' })
  async getPaymentMethods(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-payment-methods', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'Payment methods retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('payment-statuses')
  @ApiOperation({ summary: 'List payment statuses' })
  async getPaymentStatuses(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-payment-statuses', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'Payment statuses retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('billing-concepts')
  @ApiOperation({
    summary: 'List billing concepts filtered by includeInInvoice or category',
  })
  @ApiQuery({ name: 'includeInInvoice', required: false, type: Boolean })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'activeOnly', required: false, type: Boolean })
  async getBillingConcepts(
    @Req() request: AuthenticatedRequest,
    @Query('includeInInvoice') includeInInvoice?: string,
    @Query('category') category?: string,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      {
        readonly includeInInvoice?: boolean;
        readonly category?: string;
        readonly activeOnly: boolean;
      }
    >('billing.catalogs.get-billing-concepts', {
      includeInInvoice:
        includeInInvoice !== undefined
          ? includeInInvoice === 'true'
          : undefined,
      category,
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'Billing concepts retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Get('sri-emission-points')
  @ApiOperation({
    summary: 'List SRI emission points and current sequentials',
  })
  async getSriEmissionPoints(
    @Req() request: AuthenticatedRequest,
    @Query('activeOnly') activeOnly?: string,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-sri-emission-points', {
      activeOnly: activeOnly !== undefined ? activeOnly === 'true' : true,
    });
    return new ApiResponse(
      'SRI emission points retrieved successfully',
      response,
      request.url,
      200,
    );
  }

  @Post('sri-emission-points/next-sequential')
  @ApiOperation({ summary: 'Reserve next atomic SRI sequential number' })
  async getNextSriSequential(
    @Body() body: GetNextSriSequentialGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const response = await this.billingBus.send<
      unknown,
      GetNextSriSequentialGatewayRequest
    >('billing.catalogs.get-next-sri-sequential', body);
    return new ApiResponse(
      'Next SRI sequential generated successfully',
      response,
      request.url,
      201,
    );
  }
}
