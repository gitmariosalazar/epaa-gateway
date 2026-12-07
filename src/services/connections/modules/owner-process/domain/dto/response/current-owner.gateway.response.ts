import { ApiProperty } from '@nestjs/swagger';

export class CurrentOwnerGatewayResponse {
  @ApiProperty({ example: '14-293' })
  connectionId!: string;

  @ApiProperty({ example: '14-293' })
  cadastralKey!: string;

  @ApiProperty({ example: '10020105012000', nullable: true })
  propertyCadastralKey!: string | null;

  @ApiProperty({ example: 14 })
  sector!: number;

  @ApiProperty({ example: 293 })
  account!: number;

  @ApiProperty({ example: 'MED-99281', nullable: true })
  meterNumber!: string | null;

  @ApiProperty({ example: '1102548963' })
  currentClientId!: string;

  @ApiProperty({ example: 'JUAN CARLOS PEREZ' })
  currentClientName!: string;

  @ApiProperty({ example: 'CED_VALID', nullable: true })
  clientIdentificationStatus!: string | null;

  @ApiProperty({ example: 'd5e6f7a8-1234-5678-9abc-def012345678', nullable: true })
  ownerRecordId!: string | null;

  @ApiProperty({ example: '2026-12-03T01:40:00.000Z', nullable: true })
  ownershipStartDate!: string | null;

  @ApiProperty({ example: 145.2, nullable: true })
  cutoffReading!: number | null;

  @ApiProperty({ example: 'SOL-EPAA-2026-0000045', nullable: true })
  procedureNumber!: string | null;

  @ApiProperty({ example: 'Escritura Notaría 2da', nullable: true })
  supportDocument!: string | null;

  @ApiProperty({ example: 'Traspaso por compraventa', nullable: true })
  observation!: string | null;

  @ApiProperty({ example: 'd5e6f7a8-1234-5678-9abc-def012345678', nullable: true })
  documentId!: string | null;

  @ApiProperty({ example: 'a1b2c3d4-5555-6666-7777-888899990000', nullable: true })
  requestId!: string | null;
}
