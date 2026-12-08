import { ApiProperty } from '@nestjs/swagger';

export class TankMonthlySummaryGatewayResponse {
  @ApiProperty({ example: 'ENERO' })
  public readonly consumptionMonth!: string;

  @ApiProperty({ example: 420 })
  public readonly connectionsRead!: number;

  @ApiProperty({ example: 8950 })
  public readonly totalConsumptionM3!: number;

  @ApiProperty({ example: 21.31 })
  public readonly averageConsumptionM3!: number;

  @ApiProperty({ example: 185 })
  public readonly maxConsumptionM3!: number;

  @ApiProperty({ example: 14 })
  public readonly zeroConsumptionReadings!: number;

  @ApiProperty({ example: 4520.5 })
  public readonly totalBilledWater!: number;

  @ApiProperty({ example: 310.25 })
  public readonly totalBilledThirdParties!: number;

  @ApiProperty({ example: 45.1 })
  public readonly surchargesGenerated!: number;

  @ApiProperty({ example: 12.8 })
  public readonly totalBilledInterest!: number;

  @ApiProperty({ example: 4888.65 })
  public readonly totalBilledMonth!: number;

  @ApiProperty({ example: 4100.0 })
  public readonly collectedAmountMonth!: number;

  @ApiProperty({ example: 365 })
  public readonly paidBills!: number;

  @ApiProperty({ example: 55 })
  public readonly overduePendingBills!: number;

  @ApiProperty({ example: 788.65 })
  public readonly overdueBalanceMonth!: number;
}
