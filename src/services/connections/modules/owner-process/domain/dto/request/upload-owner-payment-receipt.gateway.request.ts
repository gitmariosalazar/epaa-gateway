import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/**
 * DTO para subir o reemplazar el comprobante de pago (COMPROBANTE_PAGO)
 * cuando la solicitud de Cambio de Propietario está en estado PAGO_PENDIENTE.
 * Soporta multipart/form-data (`file`) o UUID de documento ya cargado (`documentId`).
 */
export class UploadOwnerPaymentReceiptGatewayRequest {
  @ApiPropertyOptional({
    example: 'COMP-2026-009845',
    description:
      'Número de depósito, transferencia o comprobante bancario/caja (opcional).',
  })
  @IsOptional()
  @IsString()
  paymentReference?: string;

  @ApiPropertyOptional({
    example: 'Depósito Banco Pichincha #009845 por formulario de cambio de titular.',
    description: 'Observación o nota opcional del cliente o empleado.',
  })
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({
    example: 'c4d5e6f7-0a1b-4c2d-b3e4-5f6a7b8c9d0e',
    description:
      'UUID opcional de un documento COMPROBANTE_PAGO ya cargado en documents.documento (alternativa a adjuntar `file`).',
  })
  @IsOptional()
  @IsString()
  documentId?: string;
}
