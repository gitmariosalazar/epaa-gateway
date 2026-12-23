import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { SIGNED_INSPECTION_REPORT_DOCUMENT_TYPE_CODE } from '../../../constants/inspection-report.gateway.constants';

export class UploadSignedInspectionReportGatewayRequest {
  @ApiProperty({
    description: 'UUID del informe técnico de inspección',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  @IsNotEmpty()
  reportId!: string;

  @ApiPropertyOptional({
    description:
      'UUID de la solicitud asociada (para vincular el documento en documents-service)',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsOptional()
  @IsUUID()
  solicitudId?: string;

  @ApiPropertyOptional({
    description: 'UUID del usuario que carga el documento firmado',
    example: '550e8400-e29b-41d4-a716-446655440009',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    description:
      'Código en documents.tipo_documento (por defecto INFORME_INSPECCION_FIRMADO)',
    default: SIGNED_INSPECTION_REPORT_DOCUMENT_TYPE_CODE,
  })
  @IsOptional()
  @IsString()
  documentTypeCode?: string;

  @ApiPropertyOptional({
    description:
      'URL ya almacenada del documento firmado (alternativa retrocompatible cuando no se envía archivo en `file`)',
  })
  @IsOptional()
  @IsString()
  signedReportUrl?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Archivo físico PDF/imagen del informe firmado',
  })
  file?: unknown;
}
