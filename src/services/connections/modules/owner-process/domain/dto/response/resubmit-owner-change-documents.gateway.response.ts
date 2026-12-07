import { ApiProperty } from '@nestjs/swagger';
import { OwnerDocumentGatewayResponse } from './owner-change-request.gateway.response';

export class ResubmitOwnerChangeDocumentsGatewayResponse {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty()
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000125' })
  requestNumber!: string;

  @ApiProperty({ example: 'DOCS_REJECTED' })
  previousStatus!: string;

  @ApiProperty({ example: 'DOCS_SUBMITTED' })
  newStatus!: string;

  @ApiProperty({ example: true })
  transitionedToSubmitted!: boolean;

  @ApiProperty({ example: 1 })
  replacedCount!: number;

  @ApiProperty({ example: 0 })
  addedCount!: number;

  @ApiProperty({ example: 0 })
  remainingRejectedCount!: number;

  @ApiProperty({ type: [OwnerDocumentGatewayResponse] })
  documents!: OwnerDocumentGatewayResponse[];
}
