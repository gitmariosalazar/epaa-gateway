import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ContractSignatureStatus } from '../../constants/contracts.gateway.constants';

export class GenerateContractGatewayRequest {
  @ApiProperty({ description: 'UUID de la solicitud de acometida' })
  solicitudId!: string;

  @ApiPropertyOptional({
    description:
      'Número oficial del contrato (opcional; si se omite se genera automáticamente como CTR-EPAA-YYYY-NNNNNN)',
  })
  contractNumber?: string;

  @ApiPropertyOptional({ description: 'ID de categoría tarifaria' })
  tariffId?: number;

  @ApiProperty({ description: 'Costo de materiales' })
  materialCost!: number;

  @ApiProperty({ description: 'Costo de mano de obra' })
  laborCost!: number;

  @ApiProperty({ description: 'Tarifa de conexión' })
  connectionFee!: number;

  @ApiPropertyOptional({ description: 'ID del usuario que genera el contrato' })
  generatorId?: string;
}

export class AttachGeneratedContractDocumentsGatewayRequest {
  @ApiProperty({ description: 'UUID del contrato generado' })
  contractId!: string;

  @ApiPropertyOptional({
    description: 'UUID de la solicitud asociada para vincular los 2 PDFs',
  })
  solicitudId?: string;

  @ApiPropertyOptional({ description: 'UUID del usuario que adjunta los PDFs' })
  userId?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'PDF generado del Contrato de Agua Potable (EPAA-AA-FCO-07)',
  })
  waterFile?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'PDF generado del Contrato de Canalización (EPAA-AA-FCO-08)',
  })
  sewerFile?: unknown;
}

export class SignContractGatewayRequest {
  @ApiProperty({ description: 'UUID del contrato a firmar' })
  contractId!: string;

  @ApiProperty({
    description: 'Estado de firma del contrato',
    enum: ['FIRMADO_USUARIO', 'FIRMADO_EPAA', 'COMPLETO'],
  })
  signatureStatus!: ContractSignatureStatus;

  @ApiPropertyOptional({
    description:
      'URL del contrato firmado (opcional si se adjunta archivo en `file`, `waterFile` o `sewerFile`)',
  })
  signedContractUrl?: string;

  @ApiPropertyOptional({
    description: 'URL del Contrato de Agua Potable firmado',
  })
  waterSignedContractUrl?: string;

  @ApiPropertyOptional({
    description: 'URL del Contrato de Canalización firmado',
  })
  sewerSignedContractUrl?: string;

  @ApiPropertyOptional({
    description: 'UUID del usuario que registra la firma',
  })
  userId?: string;

  @ApiPropertyOptional({
    description:
      'UUID de la solicitud asociada para vincular los documentos en documents-service',
  })
  solicitudId?: string;

  @ApiPropertyOptional({
    description:
      'Código en documents.tipo_documento para subida retrocompatible en `file` (por defecto CONTRATO_SERVICIO)',
    default: 'CONTRATO_SERVICIO',
  })
  documentTypeCode?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Archivo físico único (retrocompatible)',
  })
  file?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Archivo físico firmado del Contrato de Agua Potable (FCO-07)',
  })
  waterFile?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Archivo físico firmado del Contrato de Canalización (FCO-08)',
  })
  sewerFile?: unknown;
}

export class RejectContractSignatureGatewayRequest {
  @ApiProperty({ description: 'UUID del contrato cuya firma se observa' })
  contractId!: string;

  @ApiProperty({
    description:
      'Motivo claro de observación para que el cliente corrija y vuelva a subir los contratos firmados',
  })
  reason!: string;

  @ApiPropertyOptional({
    description: 'UUID del analista/revisor EPAA-AA (opcional, se infiere del JWT)',
  })
  reviewerId?: string;
}
