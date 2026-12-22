import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class GenerateInvoiceFromReadingGatewayRequest {
  @ApiProperty({ example: 2545321, description: 'Reading ID to bill' })
  @IsInt()
  @Min(1)
  readingId: number;

  @ApiPropertyOptional({ example: '001' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{3}$/)
  establishment?: string;

  @ApiPropertyOptional({ example: '001' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{3}$/)
  emissionPoint?: string;

  @ApiPropertyOptional({ example: 2, enum: [1, 2] })
  @IsOptional()
  @IsIn([1, 2])
  sriEnvironment?: 1 | 2;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  dueDays?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  includeZeroAmountLines?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  emitImmediately?: boolean;
}

export class CreateInvoiceLineItemGatewayRequest {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  sortOrder?: number;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  billingConceptId?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  serviceId?: number;

  @ApiProperty({ example: 'DERECHO_CONEXION_AGUA' })
  @IsString()
  @IsNotEmpty()
  mainCode: string;

  @ApiPropertyOptional({ example: 'CON-2026-001' })
  @IsOptional()
  @IsString()
  auxiliaryCode?: string;

  @ApiProperty({ example: 'Potable water connection right' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: 'UNIDAD' })
  @IsOptional()
  @IsString()
  unitOfMeasure?: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @ApiProperty({ example: 120.0 })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  subsidy?: number;

  @ApiProperty({ example: 1, description: 'SRI tax ID from cat_impuesto_sri' })
  @IsInt()
  @Min(1)
  sriTaxId: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isThirdParty?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountingAccount?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  budgetItem?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  workOrderMaterialId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  workOrderCostId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class CreateInvoiceOriginGatewayRequest {
  @ApiProperty({
    example: 'CONTRATO_ACOMETIDA',
    enum: [
      'LECTURA',
      'CONTRATO_ACOMETIDA',
      'SOLICITUD_TRAMITE',
      'SOLICITUD_ACOMETIDA',
      'FACTURA_INSPECCION',
      'ORDEN_TRABAJO',
      'CONVENIO_PAGO',
      'TITULO_DATO',
      'OTRO',
    ],
  })
  @IsString()
  originType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  readingId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  serviceContractId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  requestId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  inspectionInvoiceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  workOrderId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  paymentAgreementId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  creditTitleId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  installmentNumber?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  externalReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;
}

export class CreateInvoiceGatewayRequest {
  @ApiProperty({ example: '1001234567' })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({ example: 'CONTRATO_ACOMETIDA' })
  @IsString()
  @IsNotEmpty()
  invoiceTypeCode: string;

  @ApiPropertyOptional({ example: '01' })
  @IsOptional()
  @IsString()
  sriDocumentCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  originInvoiceId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  modificationReason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  connectionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cadastralKey?: string;

  @ApiPropertyOptional({ example: '2026-12' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{4}-(0[1-9]|1[0-2])$/)
  billingPeriod?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  dueDays?: number;

  @ApiPropertyOptional({ example: '001' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{3}$/)
  establishment?: string;

  @ApiPropertyOptional({ example: '001' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{3}$/)
  emissionPoint?: string;

  @ApiPropertyOptional({ example: 2, enum: [1, 2] })
  @IsOptional()
  @IsIn([1, 2])
  sriEnvironment?: 1 | 2;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  emitImmediately?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipientLegalName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipientAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipientEmail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipientPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  additionalData?: Record<string, unknown>;

  @ApiProperty({ type: [CreateInvoiceLineItemGatewayRequest] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceLineItemGatewayRequest)
  lineItems: CreateInvoiceLineItemGatewayRequest[];

  @ApiPropertyOptional({ type: [CreateInvoiceOriginGatewayRequest] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceOriginGatewayRequest)
  origins?: CreateInvoiceOriginGatewayRequest[];
}

export class AnnulInvoiceGatewayRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  invoiceId: number;

  @ApiProperty({ example: 'Meter reading verified as incorrect in inspection' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  expectedVersion?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  annulLinkedThirdPartyReceipts?: boolean;
}

export class UpdateInvoiceSriStatusGatewayRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  invoiceId: number;

  @ApiProperty({ example: 'AUTORIZADO' })
  @IsString()
  @IsNotEmpty()
  sriStatus: string;

  @ApiProperty({ example: 'AUTORIZACION_SRI' })
  @IsString()
  @IsNotEmpty()
  operation: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sriAccessKey?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sriAuthorizationNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sriAuthorizationDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sriErrorCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sriMessage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  xmlDocumentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  rideDocumentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  responsePayload?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  durationMs?: number;
}
