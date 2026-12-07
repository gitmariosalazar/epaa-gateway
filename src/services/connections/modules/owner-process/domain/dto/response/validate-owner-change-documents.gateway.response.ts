import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ValidatedOwnerDocumentItemGatewayResponse {
  @ApiProperty()
  documentId!: string;

  @ApiProperty({ example: 'APROBADO' })
  status!: string;

  @ApiPropertyOptional({ nullable: true })
  rejectionReason!: string | null;

  @ApiProperty()
  validatedBy!: string;

  @ApiProperty()
  validatedAt!: string;
}

export class ValidateOwnerChangeDocumentsGatewayResponse {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty()
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000125' })
  requestNumber!: string;

  @ApiProperty({ example: 'DOCS_SUBMITTED' })
  previousStatus!: string;

  @ApiProperty({ example: 'DOCS_APPROVED' })
  newStatus!: string;

  @ApiProperty({ example: true })
  statusChanged!: boolean;

  @ApiProperty({ example: 5 })
  approvedCount!: number;

  @ApiProperty({ example: 0 })
  rejectedCount!: number;

  @ApiProperty({ example: 0 })
  pendingCount!: number;

  @ApiProperty({ type: [ValidatedOwnerDocumentItemGatewayResponse] })
  validatedDocuments!: ValidatedOwnerDocumentItemGatewayResponse[];
}
