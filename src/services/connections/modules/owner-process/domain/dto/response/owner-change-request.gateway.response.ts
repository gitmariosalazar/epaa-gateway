import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OwnerHistoryEntryGatewayResponse } from './owner-history.gateway.response';

export class OwnerDocumentGatewayResponse {
  @ApiProperty()
  documentId!: string;

  @ApiProperty({ example: 3 })
  documentTypeId!: number;

  @ApiProperty({ example: 'ESCRITURA_PROPIEDAD' })
  documentTypeCode!: string;

  @ApiProperty({ example: 'Escritura Pública de Propiedad' })
  documentTypeName!: string;

  @ApiProperty({ example: 'escritura.pdf' })
  originalName!: string;

  @ApiProperty()
  storagePath!: string;

  @ApiProperty({ example: 'application/pdf' })
  mimeType!: string;

  @ApiProperty({ example: 245760 })
  fileSizeBytes!: number;

  @ApiProperty()
  fileHashSha256!: string;

  @ApiProperty({ example: 'APROBADO' })
  status!: string;

  @ApiPropertyOptional({ nullable: true })
  rejectionReason!: string | null;

  @ApiPropertyOptional({ nullable: true })
  validatedBy!: string | null;

  @ApiPropertyOptional({ nullable: true })
  validatedAt!: string | null;

  @ApiPropertyOptional({ nullable: true })
  replacedDocumentId!: string | null;

  @ApiProperty()
  createdAt!: string;
}

export class SubmitOwnerChangeGatewayResponse {
  @ApiProperty({ example: 'a1b2c3d4-5555-6666-7777-888899990000' })
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000045' })
  requestNumber!: string;

  @ApiProperty({ example: '14-293' })
  connectionId!: string;

  @ApiProperty({ example: '1001234567' })
  previousClientId!: string;

  @ApiProperty({ example: '1102548963' })
  newClientId!: string;

  @ApiProperty({ example: 'DOCS_SUBMITTED' })
  status!: string;

  @ApiProperty({ example: '9d131562-c443-43c1-af24-2a20356c44a4', nullable: true })
  analystId!: string | null;

  @ApiProperty({ example: 5 })
  linkedDocumentsCount!: number;
}

export class AdvanceOwnerChangeStatusGatewayResponse {
  @ApiProperty({ example: 'a1b2c3d4-5555-6666-7777-888899990000' })
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000045' })
  requestNumber!: string;

  @ApiProperty({ example: '14-293', nullable: true })
  connectionId!: string | null;

  @ApiProperty({ example: 'PAGO_CONFIRMADO' })
  previousStatus!: string;

  @ApiProperty({ example: 'SUMINISTRO_ACTIVO' })
  newStatus!: string;

  @ApiProperty({ example: true })
  ownershipTransferred!: boolean;

  @ApiProperty({ type: OwnerHistoryEntryGatewayResponse, nullable: true })
  newOwnerRecord!: OwnerHistoryEntryGatewayResponse | null;
}

export class OwnerChangeRequestGatewayResponse {
  @ApiProperty({ example: 'a1b2c3d4-5555-6666-7777-888899990000' })
  requestId!: string;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000045' })
  requestNumber!: string;

  @ApiProperty({ example: 3 })
  requestTypeId!: number;

  @ApiProperty({ example: '14-293', nullable: true })
  connectionId!: string | null;

  @ApiProperty({ example: '1102548963' })
  newClientId!: string;

  @ApiProperty({ example: 'JUAN CARLOS PEREZ', nullable: true })
  newClientName!: string | null;

  @ApiProperty({ example: '1001234567', nullable: true })
  previousClientId!: string | null;

  @ApiProperty({ example: 'MARIA ELENA GOMEZ', nullable: true })
  previousClientName!: string | null;

  @ApiProperty({ example: 'NATURAL' })
  personType!: string;

  @ApiProperty({ example: 'Av. Principal y 10 de Agosto' })
  address!: string;

  @ApiProperty({ example: '14-293', nullable: true })
  cadastralKey!: string | null;

  @ApiProperty({ example: 'DOCS_SUBMITTED' })
  status!: string;

  @ApiProperty({ example: '9d131562-c443-43c1-af24-2a20356c44a4', nullable: true })
  analystId!: string | null;

  @ApiProperty({ example: 'WEB_CLIENTES', nullable: true })
  channelCode!: string | null;

  @ApiProperty({ example: null, nullable: true })
  rejectionReason!: string | null;

  @ApiProperty({ example: {} })
  additionalData!: Record<string, unknown>;

  @ApiProperty({ example: '2026-12-03T01:40:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-03T01:40:00.000Z' })
  updatedAt!: string;

  @ApiProperty({ type: [OwnerDocumentGatewayResponse] })
  documents!: OwnerDocumentGatewayResponse[];

  @ApiProperty({ isArray: true })
  statusHistory!: Array<Record<string, unknown>>;

  @ApiProperty({ isArray: true })
  stepper!: Array<Record<string, unknown>>;
}

export class PaginatedOwnerChangeRequestsGatewayResponse {
  @ApiProperty({ type: [OwnerChangeRequestGatewayResponse] })
  items!: OwnerChangeRequestGatewayResponse[];

  @ApiProperty({ example: 10 })
  total!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;
}
