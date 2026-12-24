import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export type DashboardUpdatedRecordEntity =
  | 'all'
  | 'acometida'
  | 'ciudadano'
  | 'empresa'
  | 'predio';

export type DashboardFacadeFilter = 'all' | 'yes' | 'no';

export interface AdvanceDashboardStatsPayload {
  date?: string;
  startDate?: string;
  endDate?: string;
  sector?: number;
  zoneId?: number;
}

export interface DashboardUpdatedRecordsPayload {
  date?: string;
  startDate?: string;
  endDate?: string;
  entity?: DashboardUpdatedRecordEntity;
  sector?: number;
  hasFacade?: DashboardFacadeFilter;
  search?: string;
  limit?: number;
  offset?: number;
}

export class AdvanceDashboardStatsQueryDto {
  @ApiPropertyOptional({
    description:
      'Fecha puntual a consultar en formato YYYY-MM-DD (zona horaria America/Guayaquil). Por defecto usa la fecha actual.',
    example: '2026-11-17',
    type: String,
  })
  @IsOptional()
  @IsString()
  @Matches(ISO_DATE_PATTERN, {
    message: 'date must be in YYYY-MM-DD format',
  })
  date?: string;

  @ApiPropertyOptional({
    description:
      'Fecha de inicio de rango en formato YYYY-MM-DD para consultar acumulados y serie diaria por tabla.',
    example: '2026-11-01',
    type: String,
  })
  @IsOptional()
  @IsString()
  @Matches(ISO_DATE_PATTERN, {
    message: 'startDate must be in YYYY-MM-DD format',
  })
  startDate?: string;

  @ApiPropertyOptional({
    description:
      'Fecha de fin de rango en formato YYYY-MM-DD para consultar acumulados y serie diaria por tabla.',
    example: '2026-11-17',
    type: String,
  })
  @IsOptional()
  @IsString()
  @Matches(ISO_DATE_PATTERN, {
    message: 'endDate must be in YYYY-MM-DD format',
  })
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Filtrar estadísticas por número de sector específico.',
    example: 14,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sector?: number;

  @ApiPropertyOptional({
    description: 'Filtrar estadísticas por ID de zona específica.',
    example: 1,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  zoneId?: number;
}

export class DashboardUpdatedRecordsQueryDto {
  @ApiPropertyOptional({
    description: 'Fecha puntual en formato YYYY-MM-DD (America/Guayaquil).',
    example: '2026-11-17',
    type: String,
  })
  @IsOptional()
  @IsString()
  @Matches(ISO_DATE_PATTERN, {
    message: 'date must be in YYYY-MM-DD format',
  })
  date?: string;

  @ApiPropertyOptional({
    description: 'Fecha inicial del rango en formato YYYY-MM-DD.',
    example: '2026-11-01',
    type: String,
  })
  @IsOptional()
  @IsString()
  @Matches(ISO_DATE_PATTERN, {
    message: 'startDate must be in YYYY-MM-DD format',
  })
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Fecha final del rango en formato YYYY-MM-DD.',
    example: '2026-11-17',
    type: String,
  })
  @IsOptional()
  @IsString()
  @Matches(ISO_DATE_PATTERN, {
    message: 'endDate must be in YYYY-MM-DD format',
  })
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Entidad/tabla a listar.',
    enum: ['all', 'acometida', 'ciudadano', 'empresa', 'predio'],
    default: 'all',
  })
  @IsOptional()
  @IsIn(['all', 'acometida', 'ciudadano', 'empresa', 'predio'])
  entity?: DashboardUpdatedRecordEntity;

  @ApiPropertyOptional({
    description: 'Filtrar registros por número de sector.',
    example: 14,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sector?: number;

  @ApiPropertyOptional({
    description:
      'Filtrar acometidas por disponibilidad de fachada (solo aplica a acometida).',
    enum: ['all', 'yes', 'no'],
    default: 'all',
  })
  @IsOptional()
  @IsIn(['all', 'yes', 'no'])
  hasFacade?: DashboardFacadeFilter;

  @ApiPropertyOptional({
    description:
      'Texto de búsqueda por clave catastral, cédula/RUC, nombre, dirección o medidor.',
    example: '14-685',
    type: String,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Cantidad máxima de registros por página (1-200).',
    example: 50,
    default: 50,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Desplazamiento para paginación (>= 0).',
    example: 0,
    default: 0,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}
