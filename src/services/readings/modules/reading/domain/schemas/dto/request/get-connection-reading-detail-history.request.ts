import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export const YEAR_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export interface ConnectionReadingDetailDateRange {
  readonly fromMonth: string;
  readonly toMonth: string;
}

export interface GetConnectionReadingDetailHistoryPayload {
  readonly cadastralKey: string;
  readonly dateRange: ConnectionReadingDetailDateRange;
}

function trimIfString({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class GetConnectionReadingDetailHistoryQueryDto {
  @ApiProperty({
    description: 'Clave catastral / ID de la acometida (acometida_id)',
    example: '14-293',
    type: String,
    required: true,
  })
  @Transform(trimIfString)
  @IsString({ message: 'cadastralKey must be a string' })
  @IsNotEmpty({ message: 'cadastralKey is required' })
  cadastralKey!: string;

  @ApiProperty({
    description: 'Mes inicial del rango de consulta en formato YYYY-MM',
    example: '2026-01',
    pattern: '^\\d{4}-(0[1-9]|1[0-2])$',
    type: String,
    required: true,
  })
  @Transform(trimIfString)
  @IsString({ message: 'fromMonth must be a string' })
  @IsNotEmpty({ message: 'fromMonth is required' })
  @Matches(YEAR_MONTH_PATTERN, {
    message: 'fromMonth must follow the YYYY-MM format (e.g. 2026-01)',
  })
  fromMonth!: string;

  @ApiProperty({
    description: 'Mes final del rango de consulta en formato YYYY-MM',
    example: '2026-06',
    pattern: '^\\d{4}-(0[1-9]|1[0-2])$',
    type: String,
    required: true,
  })
  @Transform(trimIfString)
  @IsString({ message: 'toMonth must be a string' })
  @IsNotEmpty({ message: 'toMonth is required' })
  @Matches(YEAR_MONTH_PATTERN, {
    message: 'toMonth must follow the YYYY-MM format (e.g. 2026-06)',
  })
  toMonth!: string;
}
