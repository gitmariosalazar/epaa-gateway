import { ApiProperty } from '@nestjs/swagger';

export class OwnerHistoryEntryGatewayResponse {
  @ApiProperty({ example: 'd5e6f7a8-1234-5678-9abc-def012345678' })
  ownerRecordId!: string;

  @ApiProperty({ example: '14-293' })
  connectionId!: string;

  @ApiProperty({ example: '1001234567', nullable: true })
  previousClientId!: string | null;

  @ApiProperty({ example: 'MARIA ELENA GOMEZ', nullable: true })
  previousClientName!: string | null;

  @ApiProperty({ example: '1102548963' })
  currentClientId!: string;

  @ApiProperty({ example: 'JUAN CARLOS PEREZ' })
  currentClientName!: string;

  @ApiProperty({ example: '2026-12-03T01:40:00.000Z' })
  startDate!: string;

  @ApiProperty({ example: null, nullable: true })
  endDate!: string | null;

  @ApiProperty({ enum: ['VIGENTE', 'HISTORICO'], example: 'VIGENTE' })
  validityStatus!: 'VIGENTE' | 'HISTORICO';

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: 'MED-99281', nullable: true })
  meterNumber!: string | null;

  @ApiProperty({ example: 145.2, nullable: true })
  cutoffReading!: number | null;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000045', nullable: true })
  procedureNumber!: string | null;

  @ApiProperty({ example: 'Escritura Notaría 2da', nullable: true })
  supportDocument!: string | null;

  @ApiProperty({ example: '10020105012000', nullable: true })
  propertyCadastralKey!: string | null;

  @ApiProperty({ example: '9d131562-c443-43c1-af24-2a20356c44a4', nullable: true })
  userId!: string | null;

  @ApiProperty({ example: 'Traspaso de titularidad aprobado', nullable: true })
  observation!: string | null;

  @ApiProperty({ example: 'd5e6f7a8-1234-5678-9abc-def012345678', nullable: true })
  documentId!: string | null;

  @ApiProperty({ example: 'a1b2c3d4-5555-6666-7777-888899990000', nullable: true })
  requestId!: string | null;

  @ApiProperty({ example: 'Escritura_Notaria_2da.pdf', nullable: true })
  documentOriginalName!: string | null;

  @ApiProperty({ example: 'solicitudes/2026/SOL-EPAA-2026-0000045/escritura.pdf', nullable: true })
  documentStoragePath!: string | null;

  @ApiProperty({ example: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', nullable: true })
  documentHashSha256!: string | null;

  @ApiProperty({ example: '2026-12-03T01:40:00.000Z' })
  createdAt!: string;
}

export class PaginatedOwnerHistoryGatewayResponse {
  @ApiProperty({ type: [OwnerHistoryEntryGatewayResponse] })
  items!: OwnerHistoryEntryGatewayResponse[];

  @ApiProperty({ example: 2 })
  total!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;
}
