import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/**
 * DTO para subsanación / reenvío de documentos rechazados en Trámite 3 (CAMBIO_TITULAR).
 * Soporta multipart/form-data (`files` + `replacedDocumentIds` + `documentTypeCodes`)
 * y/o JSON con referencias a documentos ya subidos en `documents.documento` (`replacementsJson`).
 */
export class ResubmitOwnerChangeDocumentsGatewayRequest {
  @ApiPropertyOptional({
    example: 'c4d5e6f7-0a1b-4c2d-b3e4-5f6a7b8c9d0e',
    description:
      'UUIDs de los documentos RECHAZADOS que se están reemplazando, separados por comas en el mismo orden que `files`. Usar vacío o "NONE" si el archivo se agrega como requisito faltante.',
  })
  @IsOptional()
  @IsString()
  replacedDocumentIds?: string;

  @ApiPropertyOptional({
    example: 'ESCRITURA_PROPIEDAD',
    description:
      'Códigos o IDs de `documents.tipo_documento` separados por comas en el mismo orden que `files`.',
  })
  @IsOptional()
  @IsString()
  documentTypeCodes?: string;

  @ApiPropertyOptional({
    example: '3',
    description:
      'Alias alternativo: IDs numéricos de `documents.tipo_documento` separados por comas.',
  })
  @IsOptional()
  @IsString()
  documentTypeIds?: string;

  @ApiPropertyOptional({
    example:
      '[{"replacedDocumentId":"c4d5e6f7-0a1b-4c2d-b3e4-5f6a7b8c9d0e","newDocumentId":"f9e8d7c6-1234-5678-9abc-def012345678"}]',
    description:
      'Arreglo JSON opcional de reemplazos usando UUIDs de documentos ya cargados en `documents.documento`.',
  })
  @IsOptional()
  replacements?:
    | string
    | Array<{ replacedDocumentId?: string | null; newDocumentId: string }>;

  @ApiPropertyOptional({
    example: 'Se adjunta escritura pública legible e inscrita en el Registro de la Propiedad.',
    description: 'Observación o nota del ciudadano al reenviar la documentación corregida.',
  })
  @IsOptional()
  @IsString()
  observation?: string;
}
