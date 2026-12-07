import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { MeterLocation } from '../../../enums/installation-report.enums';
import { OptionalNullableNumberTransform } from './dto-transforms';

export class WaterInstallationDetailRequest {
  @ApiProperty({
    description: 'Número de serie del medidor instalado',
    example: 'MED-2026-00145',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  meterNumber!: string;

  @ApiPropertyOptional({
    description: 'Marca del medidor',
    example: 'ELSTER',
    maxLength: 60,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  meterBrand?: string | null;

  @ApiPropertyOptional({
    description: 'Modelo del medidor',
    example: 'V100',
    maxLength: 60,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  meterModel?: string | null;

  @ApiPropertyOptional({
    description: 'Lectura inicial del medidor en m³ (por defecto 0)',
    example: 0,
    minimum: 0,
    default: 0,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  initialReading?: number | null;

  @ApiProperty({
    description: 'Código del sello de seguridad instalado',
    example: 'SEL-998877',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  securitySeal!: string;

  @ApiProperty({
    description: 'Diámetro de la acometida de agua potable',
    example: '1/2"',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  connectionDiameter!: string;

  @ApiPropertyOptional({
    description: 'Presión de la red medida en PSI',
    example: 42.5,
    minimum: 0,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  networkPressurePsi?: number | null;

  @ApiPropertyOptional({
    description: 'Ubicación física del medidor',
    enum: MeterLocation,
    default: MeterLocation.ACERA,
    example: MeterLocation.ACERA,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(MeterLocation)
  meterLocation?: MeterLocation | null;

  @ApiPropertyOptional({
    description: 'Coordenadas del medidor en formato WKT (EPSG:4326)',
    example: 'POINT(-78.1173 0.3517)',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  geomMeter?: string | null;
}
