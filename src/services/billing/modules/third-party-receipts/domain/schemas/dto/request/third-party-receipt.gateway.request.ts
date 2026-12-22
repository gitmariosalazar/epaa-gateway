import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Min,
} from 'class-validator';

export class CreateThirdPartyReceiptGatewayRequest {
  @ApiProperty({ example: '1001234567' })
  @IsString()
  @IsNotEmpty()
  clientId: string;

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

  @ApiProperty({ example: 3, description: 'Concept ID with incluir_en_factura = false (e.g. TASA_BASURA)' })
  @IsInt()
  @Min(1)
  billingConceptId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  readingId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  readingConceptDetailId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  relatedInvoiceId?: number;

  @ApiProperty({ example: 'Tasa de Recolección de Basura - Periodo 2026-12' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: 'EMELNORTE-2025-09' })
  @IsOptional()
  @IsString()
  tariffVersion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  calculationBase?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  formula?: string;

  @ApiProperty({ example: 6.25 })
  @IsNumber()
  @Min(0.01)
  grossAmount: number;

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

  @ApiPropertyOptional({ example: '2027-01-15' })
  @IsOptional()
  @IsString()
  dueDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class PayThirdPartyReceiptGatewayRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  thirdPartyReceiptId: number;

  @ApiProperty({ example: 6.25 })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  paymentMethodId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  collectionChannelId: number;

  @ApiPropertyOptional({ example: '2026-12-16' })
  @IsOptional()
  @IsString()
  accountingDate?: string;

  @ApiPropertyOptional({ example: 'CAJA-01' })
  @IsOptional()
  @IsString()
  cashRegisterNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transactionReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reconciliationBatch?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  collectionTransactionUuid?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  receiptDocumentId?: string;
}

export class AnnulThirdPartyReceiptGatewayRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  thirdPartyReceiptId: number;

  @ApiProperty({ example: 'Annulled due to reading recalculation' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
