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
import { WaterMainMaterial } from '../../../enums/inspection-report.enums';
import {
  OptionalNullableBooleanTransform,
  OptionalNullableNumberTransform,
} from './dto-transforms';

export class WaterInspectionDetailRequest {
  @ApiProperty({
    description: 'Diámetro recomendado de la acometida de agua potable',
    example: '1/2"',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  connectionDiameter!: string;

  @ApiPropertyOptional({
    description: 'Material de la red matriz de agua potable',
    enum: WaterMainMaterial,
    example: WaterMainMaterial.PVC,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(WaterMainMaterial)
  waterMainMaterial?: WaterMainMaterial | null;

  @ApiPropertyOptional({
    description: 'Presión estimada en la red (PSI)',
    example: 40.5,
    minimum: 0,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  estimatedPressurePsi?: number | null;

  @ApiPropertyOptional({
    description:
      '[Compatibilidad] Indica si requiere cruce de calle (se recomienda enviarlo en el nivel raíz)',
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  requiresStreetCrossing?: boolean | null;
}
