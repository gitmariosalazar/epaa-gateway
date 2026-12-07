import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  BoxCoverMaterial,
  IntervenedSurfaceType,
  JunctionType,
  PipeMaterial,
  SewerSystemType,
} from '../../../enums/installation-report.enums';
import {
  OptionalNullableBooleanTransform,
  OptionalNullableNumberTransform,
} from './dto-transforms';

export class SewerInstallationDetailRequest {
  @ApiProperty({
    description: 'Tipo de sistema de alcantarillado',
    enum: SewerSystemType,
    example: SewerSystemType.SANITARIO,
  })
  @IsEnum(SewerSystemType)
  systemType!: SewerSystemType;

  @ApiProperty({
    description: 'Diámetro de la tubería instalada',
    example: '160mm (6")',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  pipeDiameter!: string;

  @ApiProperty({
    description: 'Material de la tubería instalada',
    enum: PipeMaterial,
    example: PipeMaterial.PVC,
  })
  @IsEnum(PipeMaterial)
  pipeMaterial!: PipeMaterial;

  @ApiProperty({
    description: 'Longitud total de la acometida en metros (mayor a 0)',
    example: 12.5,
    minimum: 0.01,
  })
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0.01)
  connectionLengthMeters!: number;

  @ApiPropertyOptional({
    description: 'Profundidad del empalme en metros (mayor a 0)',
    example: 1.85,
    minimum: 0.01,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0.01)
  junctionDepthMeters?: number | null;

  @ApiPropertyOptional({
    description: 'Tipo de empalme realizado a la red',
    enum: JunctionType,
    default: JunctionType.SILLETA,
    example: JunctionType.SILLETA,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(JunctionType)
  junctionType?: JunctionType | null;

  @ApiPropertyOptional({
    description: 'Indica si cuenta con caja de revisión',
    default: true,
    example: true,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  hasInspectionBox?: boolean | null;

  @ApiPropertyOptional({
    description: 'Dimensiones de la caja de revisión',
    example: '0.60x0.60m',
    maxLength: 30,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  inspectionBoxDimension?: string | null;

  @ApiPropertyOptional({
    description: 'Material de la tapa de la caja de revisión',
    enum: BoxCoverMaterial,
    example: BoxCoverMaterial.HORMIGON,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(BoxCoverMaterial)
  boxCoverMaterial?: BoxCoverMaterial | null;

  @ApiPropertyOptional({
    description: 'Tipo de calzada intervenida durante la instalación',
    enum: IntervenedSurfaceType,
    default: IntervenedSurfaceType.TIERRA,
    example: IntervenedSurfaceType.ADOQUIN,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(IntervenedSurfaceType)
  intervenedSurfaceType?: IntervenedSurfaceType | null;

  @ApiPropertyOptional({
    description: 'Indica si la calzada requiere reposición posterior',
    default: false,
    example: true,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  requiresSurfaceRestoration?: boolean | null;

  @ApiPropertyOptional({
    description:
      'Coordenadas de la caja de revisión en formato WKT (EPSG:4326)',
    example: 'POINT(-78.1173 0.3517)',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  geomInspectionBox?: string | null;

  @ApiPropertyOptional({
    description: 'Coordenadas del punto de empalme en formato WKT (EPSG:4326)',
    example: 'POINT(-78.1175 0.3519)',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  geomJunctionPoint?: string | null;
}
