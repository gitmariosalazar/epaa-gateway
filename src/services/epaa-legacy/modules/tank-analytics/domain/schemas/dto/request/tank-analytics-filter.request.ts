import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class TankAnalyticsFilterQueryDto {
  @ApiPropertyOptional({
    type: Number,
    example: 2026,
    description: 'Año de consulta sobre AP_LECTURAS (alias: anio).',
  })
  @IsOptional()
  public year?: number | string;

  @ApiPropertyOptional({
    type: Number,
    example: 2026,
    description: 'Alias en español del parámetro year.',
  })
  @IsOptional()
  public anio?: number | string;

  @ApiPropertyOptional({
    type: String,
    example: 'EL_RANCHO',
    description:
      'Código del tanque en dbo.acometidas_tanque_atuntaqui (alias: codigoTanque).',
  })
  @IsOptional()
  public tankCode?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'EL_RANCHO',
    description: 'Alias en español del parámetro tankCode.',
  })
  @IsOptional()
  public codigoTanque?: string;

  @ApiPropertyOptional({
    type: Boolean,
    example: true,
    description:
      'Excluir el mes de DICIEMBRE en el resumen mensual (por defecto true).',
  })
  @IsOptional()
  public excludeDecember?: boolean | string;
}

export interface TankAnalyticsKafkaPayload {
  readonly year: number;
  readonly tankCode: string;
  readonly excludeDecember?: boolean;
}
