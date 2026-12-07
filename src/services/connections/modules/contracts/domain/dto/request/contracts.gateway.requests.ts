import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ContractSignatureStatus } from '../../constants/contracts.gateway.constants';

export class GenerateContractGatewayRequest {
  @ApiProperty({ description: 'UUID de la solicitud de acometida' })
  solicitudId!: string;

  @ApiProperty({ description: 'Número oficial del contrato generado' })
  contractNumber!: string;

  @ApiPropertyOptional({ description: 'ID de categoría tarifaria' })
  tariffId?: number;

  @ApiProperty({ description: 'Costo de materiales' })
  materialCost!: number;

  @ApiProperty({ description: 'Costo de mano de obra' })
  laborCost!: number;

  @ApiProperty({ description: 'Tarifa de conexión' })
  connectionFee!: number;

  @ApiProperty({ description: 'ID del usuario que genera el contrato' })
  generatorId!: string;
}

export class SignContractGatewayRequest {
  @ApiProperty({ description: 'UUID del contrato a firmar' })
  contractId!: string;

  @ApiProperty({
    description: 'Estado de firma del contrato',
    enum: ['FIRMADO_CLIENTE', 'FIRMADO_EPAA', 'COMPLETO'],
  })
  signatureStatus!: ContractSignatureStatus;

  @ApiPropertyOptional({
    description:
      'URL del contrato firmado (opcional si se adjunta el archivo físico en `file`)',
  })
  signedContractUrl?: string;

  @ApiPropertyOptional({
    description: 'UUID del usuario que registra la firma',
  })
  userId?: string;

  @ApiPropertyOptional({
    description:
      'UUID de la solicitud asociada para vincular el documento en documents-service',
  })
  solicitudId?: string;

  @ApiPropertyOptional({
    description:
      'Código en documents.tipo_documento (por defecto CONTRATO_SERVICIO)',
    default: 'CONTRATO_SERVICIO',
  })
  documentTypeCode?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Archivo físico del contrato firmado (PDF, JPG o PNG)',
  })
  file?: unknown;
}
