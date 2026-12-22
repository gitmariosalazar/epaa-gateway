import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class RegisterInvoicePaymentGatewayRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  invoiceId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  paymentMethodId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  collectionChannelId: number;

  @ApiProperty({ example: 10.03 })
  @IsNumber()
  @Min(0)
  principalAmount: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  interestAmount?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  lateFeeAmount?: number;

  @ApiPropertyOptional({ example: '2026-12-16' })
  @IsOptional()
  @IsString()
  accountingDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transactionReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  financialInstitution?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reconciliationBatch?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  receiptDocumentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  collectionTransactionUuid?: string;

  @ApiPropertyOptional({ example: 'CAJA-01' })
  @IsOptional()
  @IsString()
  cashRegisterNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class CombinedInvoiceAllocationGatewayDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  invoiceId: number;

  @ApiProperty({ example: 10.03 })
  @IsNumber()
  @Min(0)
  principalAmount: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  interestAmount?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  lateFeeAmount?: number;
}

export class CombinedThirdPartyAllocationGatewayDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  thirdPartyReceiptId: number;

  @ApiProperty({ example: 6.25 })
  @IsNumber()
  @Min(0.01)
  amount: number;
}

export class RegisterCombinedCollectionGatewayRequest {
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transactionReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  financialInstitution?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reconciliationBatch?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  receiptDocumentId?: string;

  @ApiPropertyOptional({ example: 'CAJA-01' })
  @IsOptional()
  @IsString()
  cashRegisterNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiProperty({ type: [CombinedInvoiceAllocationGatewayDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CombinedInvoiceAllocationGatewayDto)
  invoices: CombinedInvoiceAllocationGatewayDto[];

  @ApiPropertyOptional({ type: [CombinedThirdPartyAllocationGatewayDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CombinedThirdPartyAllocationGatewayDto)
  thirdPartyReceipts?: CombinedThirdPartyAllocationGatewayDto[];
}

export class ReverseInvoicePaymentGatewayRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  invoicePaymentId: number;

  @ApiProperty({ example: 'Duplicate payment entry at cashier' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
