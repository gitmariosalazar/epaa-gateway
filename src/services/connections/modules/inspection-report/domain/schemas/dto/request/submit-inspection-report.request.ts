import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  InspectionServiceType,
  RoadSurfaceType,
} from '../../../enums/inspection-report.enums';
import {
  OptionalNullableBooleanTransform,
  OptionalNullableNumberTransform,
} from './dto-transforms';
import { SewerInspectionDetailRequest } from './sewer-inspection-detail.request';
import { WaterInspectionDetailRequest } from './water-inspection-detail.request';

export class SubmitInspectionReportRequest {
  @ApiProperty({
    description: 'UUID de la orden de trabajo de inspección',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  @IsNotEmpty()
  workOrderId!: string;

  @ApiPropertyOptional({
    description:
      'UUID de la solicitud asociada (opcional si la OT ya está vinculada en solicitud_orden_trabajo)',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsOptional()
  @IsUUID()
  solicitudId?: string;

  @ApiPropertyOptional({
    description:
      'Tipo de servicio del informe de inspección (si se omite, se infiere del detalle enviado o de la solicitud)',
    enum: InspectionServiceType,
    example: InspectionServiceType.AGUA_POTABLE,
  })
  @IsOptional()
  @IsEnum(InspectionServiceType)
  serviceType?: InspectionServiceType;

  @ApiPropertyOptional({
    description: 'Tipo de calzada en el frente del predio',
    enum: RoadSurfaceType,
    default: RoadSurfaceType.TIERRA,
    example: RoadSurfaceType.ADOQUIN,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(RoadSurfaceType)
  roadSurfaceType?: RoadSurfaceType | null;

  @ApiPropertyOptional({
    description: 'Indica si la acometida requiere cruce de calle',
    default: false,
    example: false,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  requiresStreetCrossing?: boolean | null;

  @ApiProperty({
    description: 'Resultado de la inspección técnica (ej: FACTIBLE, NO_FACTIBLE)',
    example: 'FACTIBLE',
  })
  @IsString()
  @IsNotEmpty()
  result!: string;

  @ApiPropertyOptional({
    description: 'Distancia estimada a la red matriz en metros',
    example: 8.5,
    minimum: 0,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  networkDistanceM?: number | null;

  @ApiPropertyOptional({
    description: 'Detalle técnico cuando serviceType = AGUA_POTABLE',
    type: () => WaterInspectionDetailRequest,
    nullable: true,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => WaterInspectionDetailRequest)
  waterDetail?: WaterInspectionDetailRequest | null;

  @ApiPropertyOptional({
    description: 'Detalle técnico cuando serviceType = ALCANTARILLADO',
    type: () => SewerInspectionDetailRequest,
    nullable: true,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SewerInspectionDetailRequest)
  sewerDetail?: SewerInspectionDetailRequest | null;

  // Campo plano legacy de agua potable (compatibilidad retroactiva)
  @ApiPropertyOptional({
    description: '[Legacy AGUA_POTABLE] Diámetro de conexión',
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  connectionDiameter?: string | null;

  @ApiPropertyOptional({
    description: 'Condiciones del terreno observadas en sitio',
    example: 'Terreno firme sin obstáculos subterráneos visibles.',
  })
  @IsOptional()
  @IsString()
  terrainConditions?: string | null;

  @ApiPropertyOptional({
    description: 'Observaciones técnicas de la inspección',
    example: 'Factible conexión directa.',
  })
  @IsOptional()
  @IsString()
  observations?: string | null;

  @ApiPropertyOptional({
    description: 'Longitud geográfica del punto de acometida (WGS84)',
    example: -78.1173,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  longitude?: number | null;

  @ApiPropertyOptional({
    description: 'Latitud geográfica del punto de acometida (WGS84)',
    example: 0.3517,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  latitude?: number | null;

  @ApiPropertyOptional({
    description:
      'Geometría alternativa del punto en formato WKT (EPSG:4326), ej: POINT(-78.1173 0.3517)',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  geomAcometida?: string | null;

  @ApiPropertyOptional({
    description: 'Costo estimado de materiales (USD)',
    example: 85.5,
    minimum: 0,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  materialCost?: number | null;

  @ApiPropertyOptional({
    description: 'Costo estimado de mano de obra (USD)',
    example: 45.0,
    minimum: 0,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  laborCost?: number | null;

  @ApiProperty({
    description: 'UUID del técnico inspector',
    example: '550e8400-e29b-41d4-a716-446655440002',
  })
  @IsString()
  @IsNotEmpty()
  technicianId!: string;

  @ApiPropertyOptional({
    description: 'Estado de cierre de la orden de trabajo (ej: COMPLETADA)',
    example: 'COMPLETADA',
  })
  @IsOptional()
  @IsString()
  completedStatus?: string | null;

  @ApiPropertyOptional({
    description: '[Legacy] Identificador o código de estado de cierre de la OT',
    deprecated: true,
  })
  @IsOptional()
  completedStatusId?: string | number | null;
}
