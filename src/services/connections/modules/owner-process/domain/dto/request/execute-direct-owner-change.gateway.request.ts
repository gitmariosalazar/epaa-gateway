import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ExecuteDirectOwnerChangeGatewayRequest {
  @ApiProperty({
    example: '1102548963',
    description: 'Cédula o RUC del nuevo propietario (cliente_id en public.cliente)',
  })
  @IsString()
  @IsNotEmpty()
  newClientId!: string;

  @ApiPropertyOptional({
    example: 'TR-2026-0089',
    description: 'Número de trámite o expediente administrativo',
  })
  @IsOptional()
  @IsString()
  procedureNumber?: string;

  @ApiPropertyOptional({
    example: 'Escritura Notaría 1ra / Partida 4589',
    description: 'Descripción del documento legal de respaldo',
  })
  @IsOptional()
  @IsString()
  supportDocument?: string;

  @ApiPropertyOptional({
    example: 145.2,
    description: 'Lectura de corte del medidor al instante del traspaso',
  })
  @IsOptional()
  cutoffReading?: number | string;

  @ApiPropertyOptional({
    example: 'Traspaso de titular aprobado en ventanilla EPAA',
    description: 'Observación administrativa',
  })
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({
    example: 'ESCRITURA_PROPIEDAD',
    description: 'Código de documents.tipo_documento cuando se adjunta archivo en `file`',
  })
  @IsOptional()
  @IsString()
  documentTypeCode?: string;

  @ApiPropertyOptional({
    example: 'd5e6f7a8-1234-5678-9abc-def012345678',
    description: 'UUID de documento ya cargado previamente en documents.documento',
  })
  @IsOptional()
  @IsString()
  documentId?: string;

  @ApiPropertyOptional({
    example: 'a1b2c3d4-5555-6666-7777-888899990000',
    description: 'UUID de la solicitud asociada en tramites.solicitud (opcional)',
  })
  @IsOptional()
  @IsString()
  requestId?: string;
}
