import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type SolicitudPersonType = 'NATURAL' | 'JURIDICA';

export type SolicitudConnectionType =
  | 'AGUA_POTABLE'
  | 'ALCANTARILLADO'
  | 'AMBAS';

export type SolicitudPropertyUse = 'RESIDENCIAL' | 'COMERCIAL' | 'INDUSTRIAL';

/**
 * Espejo 1-a-1 de `SolicitudAdditionalInfoDto` en el frontend (`solicitud-request.dto.ts`)
 * y en el microservicio `connection`. Cero `any`.
 */
export interface SolicitudAdditionalInfoDto {
  readonly nombres?: string;
  readonly apellidos?: string;
  readonly email?: string;
  readonly telefono?: string;
  readonly referencia?: string;
  readonly diametro_solicitado?: string;
  readonly observaciones?: string;
  readonly [key: string]: unknown;
}

/**
 * DTO del gateway para la operación atómica `multipart/form-data`
 * (`POST /requests/submit-with-documents`).
 * Espejo 1-a-1 de `SubmitSolicitudWithDocumentsRequestDto` en el frontend.
 */
export class SubmitSolicitudWithDocumentsRequestDto {
  @ApiProperty({
    example: '1003938477',
    description:
      'Cédula/RUC del cliente (id_cliente en tramites.solicitud — varchar 13)',
    type: String,
  })
  clientId!: string;

  @ApiPropertyOptional({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description:
      'Ignorado: el userId se toma del JWT autenticado (request.user.sub), nunca del body.',
    type: String,
    format: 'uuid',
  })
  userId?: string;

  @ApiProperty({
    example: 'NATURAL',
    enum: ['NATURAL', 'JURIDICA'],
    description: 'Tipo de persona (natural o jurídica)',
  })
  personType!: SolicitudPersonType;

  @ApiProperty({
    example: 'AGUA_POTABLE',
    enum: ['AGUA_POTABLE', 'ALCANTARILLADO', 'AMBAS'],
    description: 'Tipo de acometida solicitada',
  })
  connectionType!: SolicitudConnectionType;

  @ApiProperty({
    example: 'RESIDENCIAL',
    enum: ['RESIDENCIAL', 'COMERCIAL', 'INDUSTRIAL'],
    description: 'Uso previsto del predio',
  })
  propertyUse!: SolicitudPropertyUse;

  @ApiProperty({
    example: 'Av. Amazonas N23-45 y Patria',
    description: 'Dirección del predio',
    type: String,
  })
  address!: string;

  @ApiPropertyOptional({
    example: '1701-01-001-000-000123-0000',
    description: 'Clave catastral del predio (opcional/nullable)',
    type: String,
    nullable: true,
  })
  cadastralKey?: string | null;

  @ApiPropertyOptional({
    example: -78.4678,
    description: 'Longitud geográfica (WGS84). Opcional.',
    nullable: true,
    type: Number,
  })
  longitude?: number | null;

  @ApiPropertyOptional({
    example: -0.1807,
    description: 'Latitud geográfica (WGS84). Opcional.',
    nullable: true,
    type: Number,
  })
  latitude?: number | null;

  @ApiPropertyOptional({
    example:
      '{"nombres":"Juan","apellidos":"Pérez","email":"juan@epaa.gob.ec","telefono":"0999999999","referencia":"Junto al parque","diametro_solicitado":"1/2","observaciones":""}',
    description:
      'JSON serializado de `SolicitudAdditionalInfoDto` (nombres, apellidos, email, telefono, referencia, diametro_solicitado, observaciones).',
    type: String,
  })
  additionalInfo?: string | SolicitudAdditionalInfoDto;

  @ApiProperty({
    example: '1,1,2',
    description:
      'IDs de tipos de documento separados por coma — mismo orden que los archivos',
    type: String,
  })
  documentTypeIds!: string;

  @ApiPropertyOptional({
    example:
      '["Cédula de Identidad - Titular","Cédula de Identidad - Cónyuge","Escritura Pública"]',
    description:
      'Descripciones adicionales por documento (JSON array en el mismo orden que `files` y `documentTypeIds`, p.ej. titular, cónyuge, copropietario). Si se omite o queda vacío para un archivo, el backend usa automáticamente el nombre del tipo de documento.',
    type: String,
  })
  documentDescriptions?: string | string[];

  @ApiPropertyOptional({
    example: 1,
    description:
      'ID del tipo de trámite en tramites.tipo_solicitud (1: NUEVA_ACOMETIDA, 2: CAMBIO_MEDIDOR, 3: CAMBIO_TITULAR, etc.)',
    type: Number,
  })
  requestTypeId?: number;

  @ApiPropertyOptional({
    example: '1001-01',
    description:
      'ID de acometida vinculada para trámites existentes (cambio de titular, suspensión, cambio de medidor)',
    type: String,
  })
  acometidaId?: string | null;

  @ApiProperty({
    description:
      'Archivos a adjuntar (uno o más). Mismo orden que documentTypeIds.',
    type: 'array',
    items: { type: 'string', format: 'binary' },
  })
  files!: Express.Multer.File[];
}

/** Alias retrocompatible para controladores y Swagger existentes. */
export type SubmitWithDocumentsRequest = SubmitSolicitudWithDocumentsRequestDto;
export const SubmitWithDocumentsRequest =
  SubmitSolicitudWithDocumentsRequestDto;
