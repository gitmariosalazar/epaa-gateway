import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class CondonedDebtFilterQueryDto {
  @ApiPropertyOptional({
    type: String,
    example: '2013-01-05',
    description:
      'Inclusive emission start date (YYYY-MM-DD or YYYYMMDD). Defaults to 2013-01-05.',
  })
  @IsOptional()
  public startDate?: string;

  @ApiPropertyOptional({
    type: String,
    example: '2018-03-30',
    description:
      'Exclusive emission end date (YYYY-MM-DD or YYYYMMDD). Defaults to 2018-03-30.',
  })
  @IsOptional()
  public endDate?: string;

  @ApiPropertyOptional({
    type: String,
    example: '17-0142',
    description: 'Exact cadastral key filter (ClaveCatastral).',
  })
  @IsOptional()
  public cadastralKey?: string;

  @ApiPropertyOptional({
    type: String,
    example: '1002345678',
    description: 'Exact client ID / national ID filter (CodCliente_Ingreso).',
  })
  @IsOptional()
  public clientId?: string;

  @ApiPropertyOptional({
    type: String,
    example: '17-01',
    description:
      'Unified prefix search across both ClaveCatastral and CodCliente_Ingreso.',
  })
  @IsOptional()
  public search?: string;

  @ApiPropertyOptional({
    type: Number,
    example: 1,
    description: 'Optional minimum overdue months filter (>= 1).',
  })
  @IsOptional()
  public minMonths?: number | string;

  @ApiPropertyOptional({
    type: Number,
    example: 60,
    description: 'Optional maximum overdue months filter (>= 1).',
  })
  @IsOptional()
  public maxMonths?: number | string;
}

export class CondonedDebtAccountsQueryDto extends CondonedDebtFilterQueryDto {
  @ApiPropertyOptional({
    type: Number,
    example: 50,
    description: 'Page size (1 to 500). Defaults to 50.',
  })
  @IsOptional()
  public limit?: number | string;

  @ApiPropertyOptional({
    type: Number,
    example: 0,
    description: 'Row offset (>= 0). Takes precedence over page when provided.',
  })
  @IsOptional()
  public offset?: number | string;

  @ApiPropertyOptional({
    type: Number,
    example: 1,
    description: '1-based page number (>= 1). Defaults to 1.',
  })
  @IsOptional()
  public page?: number | string;

  @ApiPropertyOptional({
    type: String,
    enum: [
      'monthsPastDue',
      'totalDebtAmount',
      'oldestEmissionDate',
      'cadastralKey',
      'clientId',
    ],
    example: 'monthsPastDue',
    description: 'Sort column. Defaults to monthsPastDue.',
  })
  @IsOptional()
  public sortBy?: string;

  @ApiPropertyOptional({
    type: String,
    enum: ['ASC', 'DESC'],
    example: 'DESC',
    description: 'Sort direction. Defaults to DESC.',
  })
  @IsOptional()
  public sortOrder?: string;
}

export interface CondonedDebtFilterKafkaPayload {
  readonly startDate: string;
  readonly endDate: string;
  readonly cadastralKey?: string;
  readonly clientId?: string;
  readonly search?: string;
  readonly minMonths?: number;
  readonly maxMonths?: number;
}

export interface CondonedDebtAccountsKafkaPayload extends CondonedDebtFilterKafkaPayload {
  readonly limit: number;
  readonly offset: number;
  readonly page: number;
  readonly sortBy:
    | 'monthsPastDue'
    | 'totalDebtAmount'
    | 'oldestEmissionDate'
    | 'cadastralKey'
    | 'clientId';
  readonly sortOrder: 'ASC' | 'DESC';
}
