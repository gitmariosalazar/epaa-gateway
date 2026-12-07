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
  SewerCollectorMaterial,
  SewerSystemType,
} from '../../../enums/inspection-report.enums';
import {
  OptionalNullableBooleanTransform,
  OptionalNullableNumberTransform,
} from './dto-transforms';

export class SewerInspectionDetailRequest {
  @ApiProperty({
    description: 'Tipo de sistema de alcantarillado',
    enum: SewerSystemType,
    example: SewerSystemType.SANITARIO,
  })
  @IsEnum(SewerSystemType)
  systemType!: SewerSystemType;

  @ApiProperty({
    description: 'Diámetro recomendado de tubería',
    example: '160mm (6")',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  pipeDiameter!: string;

  @ApiProperty({
    description: 'Profundidad estimada del colector en metros (mayor a 0)',
    example: 2.1,
    minimum: 0.01,
  })
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0.01)
  collectorDepthMeters!: number;

  @ApiPropertyOptional({
    description: 'Indica si la acometida descarga por gravedad',
    default: true,
    example: true,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  gravityDischarge?: boolean | null;

  @ApiPropertyOptional({
    description: 'Indica si requiere construcción de caja de revisión',
    default: true,
    example: true,
    nullable: true,
  })
  @IsOptional()
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  requiresInspectionBox?: boolean | null;

  @ApiPropertyOptional({
    description: 'Material del colector matriz existente',
    enum: SewerCollectorMaterial,
    example: SewerCollectorMaterial.HORMIGON,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(SewerCollectorMaterial)
  collectorMainMaterial?: SewerCollectorMaterial | null;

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
