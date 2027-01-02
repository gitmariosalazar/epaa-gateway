import { ApiProperty } from '@nestjs/swagger';

export class CondonedDebtKpiSummaryGatewayResponse {
  @ApiProperty({ example: 120 })
  public totalClients!: number;

  @ApiProperty({ example: 135 })
  public totalCadastralKeys!: number;

  @ApiProperty({ example: 140 })
  public totalAccounts!: number;

  @ApiProperty({ example: 820 })
  public totalOverdueBills!: number;

  @ApiProperty({ example: 14500.75 })
  public totalEpaaValue!: number;

  @ApiProperty({ example: 1250.5 })
  public totalThirdPartyValue!: number;

  @ApiProperty({ example: 310.25 })
  public totalOldImprovementsInterest!: number;

  @ApiProperty({ example: 480.1 })
  public totalSurcharge!: number;

  @ApiProperty({ example: 90.0 })
  public totalOldSurcharge!: number;

  @ApiProperty({ example: 15291.1 })
  public totalDebtAmount!: number;

  @ApiProperty({ example: 5.86 })
  public averageMonthsPastDue!: number;

  @ApiProperty({ example: 1 })
  public minMonthsPastDue!: number;

  @ApiProperty({ example: 48 })
  public maxMonthsPastDue!: number;

  @ApiProperty({ example: 109.22 })
  public averageDebtPerAccount!: number;

  @ApiProperty({ example: 1850.0 })
  public maxDebtPerAccount!: number;

  @ApiProperty({ example: 28 })
  public accountsWithSingleMonth!: number;

  @ApiProperty({ example: 45 })
  public accountsOver6Months!: number;

  @ApiProperty({ example: 22 })
  public accountsOver12Months!: number;

  @ApiProperty({ example: 8 })
  public accountsOver24Months!: number;

  @ApiProperty({ example: '2013-01-10T00:00:00.000Z', nullable: true })
  public oldestEmissionDate!: string | null;

  @ApiProperty({ example: '2018-03-20T00:00:00.000Z', nullable: true })
  public newestEmissionDate!: string | null;

  @ApiProperty({ example: '2013-02-10T00:00:00.000Z', nullable: true })
  public oldestDueDate!: string | null;

  @ApiProperty({ example: '2018-04-20T00:00:00.000Z', nullable: true })
  public newestDueDate!: string | null;

  @ApiProperty({ example: 5000 })
  public maxDaysSinceDue!: number;

  @ApiProperty({ example: 5030 })
  public maxDaysSinceEmission!: number;
}

export class CondonedDebtAccountGatewayResponse {
  @ApiProperty({ example: '17-0142' })
  public cadastralKey!: string;

  @ApiProperty({ example: '1002345678' })
  public clientId!: string;

  @ApiProperty({ example: 'PEREZ JUAN', nullable: true })
  public name!: string | null;

  @ApiProperty({ example: 12 })
  public monthsPastDue!: number;

  @ApiProperty({ example: 210.5 })
  public totalEpaaValue!: number;

  @ApiProperty({ example: 18.0 })
  public totalThirdPartyValue!: number;

  @ApiProperty({ example: 0 })
  public totalOldImprovementsInterest!: number;

  @ApiProperty({ example: 12.25 })
  public totalSurcharge!: number;

  @ApiProperty({ example: 0 })
  public totalOldSurcharge!: number;

  @ApiProperty({ example: 222.75 })
  public totalDebtAmount!: number;

  @ApiProperty({ example: '2015-01-10T00:00:00.000Z', nullable: true })
  public oldestEmissionDate!: string | null;

  @ApiProperty({ example: '2016-12-10T00:00:00.000Z', nullable: true })
  public newestEmissionDate!: string | null;

  @ApiProperty({ example: '2015-02-10T00:00:00.000Z', nullable: true })
  public oldestDueDate!: string | null;

  @ApiProperty({ example: '2017-01-10T00:00:00.000Z', nullable: true })
  public newestDueDate!: string | null;

  @ApiProperty({ example: 4300 })
  public daysSinceDue!: number;

  @ApiProperty({ example: 4331 })
  public daysSinceEmission!: number;
}

export class PaginatedCondonedDebtAccountsGatewayResponse {
  @ApiProperty({ type: CondonedDebtAccountGatewayResponse, isArray: true })
  public items!: CondonedDebtAccountGatewayResponse[];

  @ApiProperty({ example: 140 })
  public total!: number;

  @ApiProperty({ example: 50 })
  public limit!: number;

  @ApiProperty({ example: 0 })
  public offset!: number;

  @ApiProperty({ example: 1 })
  public page!: number;

  @ApiProperty({ example: 3 })
  public totalPages!: number;
}

export class CondonedDebtInvoiceGatewayResponse {
  @ApiProperty({ example: 987654 })
  public incomeCode!: number;

  @ApiProperty({ example: '17-0142' })
  public cadastralKey!: string;

  @ApiProperty({ example: '1002345678' })
  public clientId!: string;

  @ApiProperty({ example: 'PEREZ JUAN', nullable: true })
  public name!: string | null;

  @ApiProperty({ example: 'AV. PRINCIPAL 123', nullable: true })
  public address!: string | null;

  @ApiProperty({ example: 'AGP', nullable: true })
  public titleCode!: string | null;

  @ApiProperty({ example: '2016-05-01T00:00:00.000Z', nullable: true })
  public emissionDate!: string | null;

  @ApiProperty({ example: '2016-06-01T00:00:00.000Z', nullable: true })
  public dueDate!: string | null;

  @ApiProperty({ example: 'ADMIN', nullable: true })
  public emissionUser!: string | null;

  @ApiProperty({ example: '1', nullable: true })
  public condonedFlag!: string | null;

  @ApiProperty({ example: 18.5 })
  public epaaValue!: number;

  @ApiProperty({ example: 2.0 })
  public thirdPartyValue!: number;

  @ApiProperty({ example: 0 })
  public oldImprovementsInterest!: number;

  @ApiProperty({ example: 1.5 })
  public surcharge!: number;

  @ApiProperty({ example: 0 })
  public oldSurcharge!: number;

  @ApiProperty({ example: 20.0 })
  public totalDebtAmount!: number;

  @ApiProperty({ example: 3866 })
  public daysSinceDue!: number;

  @ApiProperty({ example: 3897 })
  public daysSinceEmission!: number;
}

export class CondonedDebtYearlyBreakdownGatewayResponse {
  @ApiProperty({ example: 2016 })
  public year!: number;

  @ApiProperty({ example: 30 })
  public totalClients!: number;

  @ApiProperty({ example: 32 })
  public totalCadastralKeys!: number;

  @ApiProperty({ example: 180 })
  public totalOverdueBills!: number;

  @ApiProperty({ example: 3200.0 })
  public totalEpaaValue!: number;

  @ApiProperty({ example: 240.0 })
  public totalThirdPartyValue!: number;

  @ApiProperty({ example: 50.0 })
  public totalOldImprovementsInterest!: number;

  @ApiProperty({ example: 100.0 })
  public totalSurcharge!: number;

  @ApiProperty({ example: 10.0 })
  public totalOldSurcharge!: number;

  @ApiProperty({ example: 3350.0 })
  public totalDebtAmount!: number;

  @ApiProperty({ example: '2016-01-05T00:00:00.000Z', nullable: true })
  public oldestEmissionDate!: string | null;

  @ApiProperty({ example: '2016-12-20T00:00:00.000Z', nullable: true })
  public newestEmissionDate!: string | null;
}

export class CondonedDebtAgingBucketGatewayResponse {
  @ApiProperty({ example: 1 })
  public bucketOrder!: number;

  @ApiProperty({ example: '1_MONTH' })
  public bucketCode!: string;

  @ApiProperty({ example: '1 month' })
  public bucketLabel!: string;

  @ApiProperty({ example: 28 })
  public accountsCount!: number;

  @ApiProperty({ example: 26 })
  public clientsCount!: number;

  @ApiProperty({ example: 28 })
  public totalOverdueBills!: number;

  @ApiProperty({ example: 500.0 })
  public totalEpaaValue!: number;

  @ApiProperty({ example: 40.0 })
  public totalThirdPartyValue!: number;

  @ApiProperty({ example: 5.0 })
  public totalOldImprovementsInterest!: number;

  @ApiProperty({ example: 20.0 })
  public totalSurcharge!: number;

  @ApiProperty({ example: 525.0 })
  public totalDebtAmount!: number;

  @ApiProperty({ example: 18.75 })
  public averageDebtPerAccount!: number;
}
