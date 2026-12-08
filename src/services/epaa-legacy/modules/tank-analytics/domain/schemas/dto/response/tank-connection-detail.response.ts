import { ApiProperty } from '@nestjs/swagger';

export class TankConnectionDetailGatewayResponse {
  @ApiProperty({ type: String, nullable: true, example: 'H-001' })
  public readonly handle!: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'EL RANCHO' })
  public readonly sectorName!: string | null;

  @ApiProperty({ example: '17-0142' })
  public readonly connectionId!: string;

  @ApiProperty({ type: String, nullable: true, example: '1002345678' })
  public readonly ownerIdCard!: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'PEREZ JUAN' })
  public readonly ownerName!: string | null;

  @ApiProperty({ type: Number, nullable: true, example: 1200 })
  public readonly lastPreviousReading!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: 1225 })
  public readonly lastCurrentReading!: number | null;

  @ApiProperty({ example: 25 })
  public readonly lastConsumptionM3!: number;

  @ApiProperty({ type: String, nullable: true, example: 'NORMAL' })
  public readonly lastNovelty!: string | null;

  @ApiProperty({ example: 20.5 })
  public readonly monthlyAverageM3!: number;

  @ApiProperty({ example: 4.5 })
  public readonly deviationVsAverageM3!: number;

  @ApiProperty({ example: 225 })
  public readonly accumulatedConsumptionM3!: number;

  @ApiProperty({ example: 11 })
  public readonly monthsRead!: number;

  @ApiProperty({ example: 1 })
  public readonly noveltiesCount!: number;

  @ApiProperty({ example: 2 })
  public readonly overdueBillsCount!: number;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '2026-09-01T00:00:00.000Z',
  })
  public readonly oldestOverdueInvoiceDate!: string | null;

  @ApiProperty({ example: 32.4 })
  public readonly overdueWaterCapitalDebt!: number;

  @ApiProperty({ example: 3.6 })
  public readonly overdueSurchargesAndInterestDebt!: number;

  @ApiProperty({ example: 36.0 })
  public readonly totalOverdueDebt!: number;
}
