import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export const VALVE_CATEGORIES = ['regulating', 'control'] as const;
export type ValveCategory = (typeof VALVE_CATEGORIES)[number];

export const HYDRAULIC_MAP_LAYERS = [
  'zoning',
  'regulating_valves',
  'control_valves',
] as const;
export type HydraulicMapLayer = (typeof HYDRAULIC_MAP_LAYERS)[number];

export const ZONING_GEOMETRY_MODES = ['polygon', 'line'] as const;
export type ZoningGeometryMode = (typeof ZONING_GEOMETRY_MODES)[number];

export const REGULATING_VALVE_GEOMETRY_MODES = ['point', 'symbol'] as const;
export type RegulatingValveGeometryMode =
  (typeof REGULATING_VALVE_GEOMETRY_MODES)[number];

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return undefined;
}

function parseOptionalLayers(value: unknown): HydraulicMapLayer[] | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const rawItems: string[] = Array.isArray(value)
    ? value.flatMap((entry) =>
        typeof entry === 'string' ? entry.split(',') : [],
      )
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const validSet = new Set<string>(HYDRAULIC_MAP_LAYERS);
  const normalized = rawItems
    .map((item) => item.trim())
    .filter((item): item is HydraulicMapLayer => validSet.has(item));

  return normalized.length > 0 ? Array.from(new Set(normalized)) : undefined;
}

function parseValveCodes(value: unknown): string[] {
  if (value === undefined || value === null || value === '') {
    return [];
  }

  const rawItems: string[] = Array.isArray(value)
    ? value.flatMap((entry) =>
        typeof entry === 'string' ? entry.split(',') : [],
      )
    : typeof value === 'string'
      ? value.split(',')
      : [];

  return Array.from(
    new Set(
      rawItems
        .map((item) => item.trim().toUpperCase())
        .filter((item) => item.length > 0),
    ),
  );
}

export class ValveAffectedConnectionsQueryDto {
  @ApiProperty({
    description:
      'Códigos de válvulas cerradas separados por coma o repetidos (ej. VREG-40MM-01,VCTRL-020)',
    example: 'VREG-40MM-01,VCTRL-020',
    isArray: true,
    type: String,
  })
  @Transform(({ value }) => parseValveCodes(value))
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  valveCodes!: string[];

  @ApiPropertyOptional({
    description: 'Incluir únicamente acometidas activas (estado=true y ACTIVA)',
    default: true,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyActive?: boolean;
}

export class SingleValveAffectedConnectionsQueryDto {
  @ApiPropertyOptional({
    description: 'Incluir únicamente acometidas activas (estado=true y ACTIVA)',
    default: true,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyActive?: boolean;
}

export class HydraulicMapQueryDto {
  @ApiPropertyOptional({
    description:
      'Capas a incluir separadas por coma o repetidas (zoning, regulating_valves, control_valves)',
    example: 'zoning,regulating_valves,control_valves',
    enum: HYDRAULIC_MAP_LAYERS,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalLayers(value))
  @IsArray()
  @IsIn(HYDRAULIC_MAP_LAYERS, { each: true })
  layers?: HydraulicMapLayer[];

  @ApiPropertyOptional({
    description: 'Filtrar por nombre exacto del sector',
    example: 'Sector San Roque',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Filtrar válvulas reguladoras por diámetro en milímetros',
    example: 40,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  diameterMm?: number;

  @ApiPropertyOptional({
    description:
      'Incluir solo polígonos cerrados/válidos de zonificación (excluye las 3 líneas auxiliares)',
    default: true,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyPolygons?: boolean;
}

export class ZoningQueryDto {
  @ApiPropertyOptional({
    description: 'Filtrar por sector',
    example: 'Sector Atuntaqui',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Si es true devuelve únicamente polígonos válidos',
    default: true,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyPolygons?: boolean;

  @ApiPropertyOptional({
    description: 'Incluir polígonos autocerrados a partir de polilíneas CAD',
    default: true,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  includeAutoClosed?: boolean;

  @ApiPropertyOptional({
    description: 'Modo geométrico de respuesta (polygon o line)',
    enum: ZONING_GEOMETRY_MODES,
    default: 'polygon',
  })
  @IsOptional()
  @IsIn(ZONING_GEOMETRY_MODES)
  geometryMode?: ZoningGeometryMode;
}

export class RegulatingValvesQueryDto {
  @ApiPropertyOptional({
    description: 'Filtrar por sector',
    example: 'Sector San Roque',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por ID de zona (ogc_fid de hidraulica.zonificacion)',
    example: 42,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  zoneId?: number;

  @ApiPropertyOptional({
    description: 'Filtrar por diámetro en mm (32, 40, 50, 90, ...)',
    example: 40,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  diameterMm?: number;

  @ApiPropertyOptional({
    description: 'Geometría a devolver: point (centroide) o symbol (círculo CAD)',
    enum: REGULATING_VALVE_GEOMETRY_MODES,
    default: 'point',
  })
  @IsOptional()
  @IsIn(REGULATING_VALVE_GEOMETRY_MODES)
  geometryMode?: RegulatingValveGeometryMode;
}

export class ControlValvesQueryDto {
  @ApiPropertyOptional({
    description: 'Filtrar por sector',
    example: 'Sector Andrade Marin',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por ID de zona (ogc_fid de hidraulica.zonificacion)',
    example: 28,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  zoneId?: number;

  @ApiPropertyOptional({
    description: 'Si es true retorna solo válvulas ubicadas en el borde de zona',
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyOnBoundary?: boolean;
}

export class UnifiedValvesQueryDto {
  @ApiPropertyOptional({
    description: 'Filtrar por sector',
    example: 'Sector San Roque',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por ID de zona',
    example: 42,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  zoneId?: number;

  @ApiPropertyOptional({
    description: 'Filtrar por categoría de válvula (regulating o control)',
    enum: VALVE_CATEGORIES,
  })
  @IsOptional()
  @IsIn(VALVE_CATEGORIES)
  valveType?: ValveCategory;

  @ApiPropertyOptional({
    description: 'Filtrar por diámetro en mm (aplica a válvulas reguladoras)',
    example: 50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  diameterMm?: number;
}

export class NearbyValvesQueryDto {
  @ApiProperty({
    description: 'Latitud WGS84 del punto de búsqueda',
    example: 0.29945,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({
    description: 'Longitud WGS84 del punto de búsqueda',
    example: -78.241793,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiPropertyOptional({
    description: 'Radio de búsqueda en metros (10 a 25000)',
    default: 500,
    example: 500,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(10)
  @Max(25000)
  radiusMeters?: number;

  @ApiPropertyOptional({
    description: 'Número máximo de resultados (1 a 200)',
    default: 20,
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Filtrar por categoría de válvula (regulating o control)',
    enum: VALVE_CATEGORIES,
  })
  @IsOptional()
  @IsIn(VALVE_CATEGORIES)
  valveType?: ValveCategory;
}
