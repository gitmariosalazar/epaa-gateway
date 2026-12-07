import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

const PAYMENT_RECEIPT_DECISIONS = ['APROBADO', 'RECHAZADO'] as const;

export class ValidateOwnerPaymentReceiptGatewayRequest {
  @ApiProperty({
    enum: PAYMENT_RECEIPT_DECISIONS,
    example: 'APROBADO',
    description:
      'Decisión del empleado de recaudación/ventanilla: APROBADO (avanza a PAGO_CONFIRMADO) o RECHAZADO (mantiene PAGO_PENDIENTE y notifica al cliente).',
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(PAYMENT_RECEIPT_DECISIONS)
  decision!: 'APROBADO' | 'RECHAZADO';

  @ApiPropertyOptional({
    example: 'Comprobante verificado en caja / El comprobante está ilegible, favor subir copia clara.',
    description:
      'Observación de auditoría. Obligatoria cuando `decision` es RECHAZADO.',
  })
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({
    example: 'REC-2026-009845',
    description: 'Número de recibo o referencia verificada en recaudación.',
  })
  @IsOptional()
  @IsString()
  paymentReference?: string;

  @ApiPropertyOptional({
    example: 'c4d5e6f7-0a1b-4c2d-b3e4-5f6a7b8c9d0e',
    description:
      'UUID opcional del documento COMPROBANTE_PAGO a validar (si se omite se valida el comprobante activo).',
  })
  @IsOptional()
  @IsString()
  documentId?: string;
}
