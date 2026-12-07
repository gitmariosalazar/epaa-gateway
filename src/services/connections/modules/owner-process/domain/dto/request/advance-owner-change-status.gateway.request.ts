import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AdvanceOwnerChangeStatusGatewayRequest {
  @ApiProperty({
    enum: [
      'DOCS_SUBMITTED',
      'DOCS_APPROVED',
      'DOCS_REJECTED',
      'PAGO_PENDIENTE',
      'PAGO_CONFIRMADO',
      'SUMINISTRO_ACTIVO',
      'ANULADA',
    ],
    example: 'DOCS_APPROVED',
    description: 'Estado destino según la máquina de estados del Trámite 3 (CAMBIO_TITULAR)',
  })
  @IsIn([
    'DOCS_SUBMITTED',
    'DOCS_APPROVED',
    'DOCS_REJECTED',
    'PAGO_PENDIENTE',
    'PAGO_CONFIRMADO',
    'SUMINISTRO_ACTIVO',
    'ANULADA',
  ])
  targetStatus!:
    | 'DOCS_SUBMITTED'
    | 'DOCS_APPROVED'
    | 'DOCS_REJECTED'
    | 'PAGO_PENDIENTE'
    | 'PAGO_CONFIRMADO'
    | 'SUMINISTRO_ACTIVO'
    | 'ANULADA';

  @ApiProperty({
    example: 'Escritura pública y requisitos verificados conforme.',
    description: 'Comentario obligatorio de auditoría',
  })
  @IsString()
  @IsNotEmpty()
  comment!: string;

  @ApiPropertyOptional({
    example: 'La escritura cargada no presenta inscripción del Registro de la Propiedad',
    description: 'Obligatorio cuando targetStatus = DOCS_REJECTED',
  })
  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @ApiPropertyOptional({
    example: 148.5,
    description: 'Lectura de corte verificada al momento de aprobar/finalizar',
  })
  @IsOptional()
  cutoffReading?: number;

  @ApiPropertyOptional({
    example: 'Escritura Notaría 2da / Partida 4589',
    description: 'Referencia legal actualizada del respaldo',
  })
  @IsOptional()
  @IsString()
  supportDocument?: string;

  @ApiPropertyOptional({
    example: 'REC-2026-004521',
    description: 'Número de recibo o comprobante de pago de formulario ($3.00 / $5.00)',
  })
  @IsOptional()
  @IsString()
  paymentReference?: string;

  @ApiPropertyOptional({
    example: { verificadoJuridico: true },
    description: 'Metadatos adicionales del cambio de estado',
  })
  @IsOptional()
  extraData?: Record<string, unknown>;
}
