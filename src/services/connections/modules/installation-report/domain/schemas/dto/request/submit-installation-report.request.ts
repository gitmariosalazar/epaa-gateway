import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { InstallationServiceType } from '../../../enums/installation-report.enums';
import { OptionalNullableNumberTransform } from './dto-transforms';
import { SewerInstallationDetailRequest } from './sewer-installation-detail.request';
import { WaterInstallationDetailRequest } from './water-installation-detail.request';

export class SubmitInstallationReportRequest {
  @ApiProperty({
    description: 'UUID de la orden de trabajo de instalación',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  @IsNotEmpty()
  workOrderId!: string;

  @ApiPropertyOptional({
    description:
      'Tipo de servicio del informe de instalación (si se omite, se infiere del detalle enviado o de la solicitud)',
    enum: InstallationServiceType,
    example: InstallationServiceType.AGUA_POTABLE,
  })
  @IsOptional()
  @IsEnum(InstallationServiceType)
  serviceType?: InstallationServiceType;

  @ApiProperty({
    description: 'Resultado de la instalación (ej: EXITOSO, FALLIDO)',
    example: 'EXITOSO',
  })
  @IsString()
  @IsNotEmpty()
  result!: string;

  @ApiPropertyOptional({
    description:
      'Detalle técnico específico cuando serviceType = AGUA_POTABLE',
    type: () => WaterInstallationDetailRequest,
    nullable: true,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => WaterInstallationDetailRequest)
  waterDetail?: WaterInstallationDetailRequest | null;

  @ApiPropertyOptional({
    description:
      'Detalle técnico específico cuando serviceType = ALCANTARILLADO',
    type: () => SewerInstallationDetailRequest,
    nullable: true,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SewerInstallationDetailRequest)
  sewerDetail?: SewerInstallationDetailRequest | null;

  // Campos planos legacy de agua potable (compatibilidad retroactiva)
  @ApiPropertyOptional({
    description: '[Legacy AGUA_POTABLE] Número de medidor',
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  meterNumber?: string;

  @ApiPropertyOptional({
    description: '[Legacy AGUA_POTABLE] Lectura inicial',
    deprecated: true,
  })
  @IsOptional()
  @OptionalNullableNumberTransform()
  @IsNumber()
  @Min(0)
  initialReading?: number | null;

  @ApiPropertyOptional({
    description: '[Legacy AGUA_POTABLE] Sello de seguridad',
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  securitySeal?: string;

  @ApiPropertyOptional({
    description: '[Legacy AGUA_POTABLE] Diámetro de conexión',
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  connectionDiameter?: string;

  @ApiPropertyOptional({
    description: '[Legacy AGUA_POTABLE] Geometría WKT del medidor',
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  geomMeter?: string;

  @ApiPropertyOptional({
    description: 'Condiciones finales del sitio tras la instalación',
    example: 'Instalación probada sin fugas, predio limpio.',
  })
  @IsOptional()
  @IsString()
  finalConditions?: string;

  @ApiPropertyOptional({
    description: 'Observaciones técnicas del instalador',
    example: 'Cliente conforme con la ubicación.',
  })
  @IsOptional()
  @IsString()
  observations?: string;

  @ApiPropertyOptional({
    description: 'URL de la firma digital del cliente',
    example: 'https://storage.epaa.gob.ec/signatures/sign-123.png',
  })
  @IsOptional()
  @IsString()
  clientSignatureUrl?: string;
}

export interface SubmitInstallationReportKafkaPayload
  extends SubmitInstallationReportRequest {
  readonly userId: string;
}
