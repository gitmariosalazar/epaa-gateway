import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SubmitOwnerChangeGatewayRequest {
  @ApiProperty({
    example: '14-293',
    description: 'Código único de la acometida (acometida_id o clave catastral)',
  })
  @IsString()
  @IsNotEmpty()
  connectionId!: string;

  @ApiProperty({
    example: '1102548963',
    description: 'Cédula o RUC del nuevo titular (cliente_id en public.cliente)',
  })
  @IsString()
  @IsNotEmpty()
  newClientId!: string;

  @ApiProperty({
    enum: ['NATURAL', 'JURIDICA'],
    example: 'NATURAL',
    description: 'Tipo de persona del nuevo titular (NATURAL | JURIDICA)',
  })
  @IsIn(['NATURAL', 'JURIDICA'])
  personType!: 'NATURAL' | 'JURIDICA';

  @ApiPropertyOptional({
    example: 'Av. Principal y Calle 10 de Agosto',
    description: 'Dirección del predio (opcional, se toma de la acometida si se omite)',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    example: '14-293',
    description: 'Clave catastral del predio (opcional)',
  })
  @IsOptional()
  @IsString()
  cadastralKey?: string;

  @ApiPropertyOptional({
    enum: [
      'WEB_CLIENTES',
      'VENTANILLA_PRESENCIAL',
      'APP_MOVIL',
      'OFICINA_VIRTUAL',
    ],
    example: 'WEB_CLIENTES',
    description: 'Canal de atención por el que ingresa la solicitud',
  })
  @IsOptional()
  @IsIn([
    'WEB_CLIENTES',
    'VENTANILLA_PRESENCIAL',
    'APP_MOVIL',
    'OFICINA_VIRTUAL',
  ])
  channelCode?:
    | 'WEB_CLIENTES'
    | 'VENTANILLA_PRESENCIAL'
    | 'APP_MOVIL'
    | 'OFICINA_VIRTUAL';

  @ApiPropertyOptional({
    example: 'Escritura Notaría 2da / Partida 4589',
    description: 'Referencia legal del documento de respaldo',
  })
  @IsOptional()
  @IsString()
  supportDocument?: string;

  @ApiPropertyOptional({
    example: 145.2,
    description: 'Lectura de corte del medidor al momento del trámite (opcional)',
  })
  @IsOptional()
  cutoffReading?: number | string;

  @ApiPropertyOptional({
    example: 'Solicitud de traspaso por compraventa de inmueble',
    description: 'Observaciones adicionales del ciudadano o ventanilla',
  })
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({
    example: 'CEDULA,PLANILLA_AGUA,ESCRITURA_PROPIEDAD,PAGO_PREDIAL,FORMULARIO_CAMBIO_TITULAR_PN',
    description:
      'Códigos o IDs de `documents.tipo_documento` separados por comas en el mismo orden que los archivos `files`',
  })
  @IsOptional()
  @IsString()
  documentTypeCodes?: string;

  @ApiPropertyOptional({
    example: '1,2,3,16,22',
    description:
      'Alias alternativo: IDs numéricos de `documents.tipo_documento` separados por comas',
  })
  @IsOptional()
  @IsString()
  documentTypeIds?: string;

  @ApiPropertyOptional({
    example: 'd5e6f7a8-1234-5678-9abc-def012345678',
    description:
      'UUIDs de documentos ya cargados previamente en documents.documento (separados por comas o arreglo)',
  })
  @IsOptional()
  existingDocumentIds?: string | string[];

  @ApiPropertyOptional({
    example: '{"notaria":"Notaria 2da"}',
    description: 'JSON adicional opcional del trámite',
  })
  @IsOptional()
  additionalData?: string | Record<string, unknown>;
}
