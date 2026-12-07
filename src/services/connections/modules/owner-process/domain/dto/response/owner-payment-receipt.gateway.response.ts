import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OwnerDocumentGatewayResponse } from './owner-change-request.gateway.response';

export class UploadOwnerPaymentReceiptGatewayResponse {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty()
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000125' })
  requestNumber!: string;

  @ApiProperty({ example: 'PAGO_PENDIENTE' })
  status!: string;

  @ApiPropertyOptional({ nullable: true, example: 'COMP-2026-009845' })
  paymentReference!: string | null;

  @ApiProperty({ example: false })
  replacedPreviousReceipt!: boolean;

  @ApiProperty({ type: OwnerDocumentGatewayResponse })
  receiptDocument!: OwnerDocumentGatewayResponse;

  @ApiProperty({ type: [OwnerDocumentGatewayResponse] })
  documents!: OwnerDocumentGatewayResponse[];
}

export class ValidateOwnerPaymentReceiptGatewayResponse {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty()
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000125' })
  requestNumber!: string;

  @ApiProperty({ example: 'PAGO_PENDIENTE' })
  previousStatus!: string;

  @ApiProperty({ example: 'PAGO_CONFIRMADO' })
  newStatus!: string;

  @ApiProperty({ example: true })
  paymentConfirmed!: boolean;

  @ApiProperty({ enum: ['APROBADO', 'RECHAZADO'], example: 'APROBADO' })
  decision!: 'APROBADO' | 'RECHAZADO';

  @ApiPropertyOptional({ nullable: true, example: 'COMP-2026-009845' })
  paymentReference!: string | null;

  @ApiPropertyOptional({ nullable: true })
  rejectionReason!: string | null;

  @ApiProperty({ type: OwnerDocumentGatewayResponse })
  receiptDocument!: OwnerDocumentGatewayResponse;

  @ApiProperty({ type: [OwnerDocumentGatewayResponse] })
  documents!: OwnerDocumentGatewayResponse[];
}
