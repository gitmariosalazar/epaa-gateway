import { ApiProperty } from '@nestjs/swagger';

export class OwnerRequirementGatewayResponse {
  @ApiProperty({ example: 'ct-03' })
  requirementId!: string;

  @ApiProperty({ example: 3 })
  requestTypeId!: number;

  @ApiProperty({ example: 3 })
  documentTypeId!: number;

  @ApiProperty({ example: 'ESCRITURA_PROPIEDAD' })
  documentTypeCode!: string;

  @ApiProperty({ example: 'Escritura Pública de Propiedad' })
  documentTypeName!: string;

  @ApiProperty({ example: 'Escrituras públicas inscritas en el Registro de la Propiedad' })
  description!: string;

  @ApiProperty({ example: 'documento' })
  requirementType!: string;

  @ApiProperty({ example: true })
  isMandatory!: boolean;

  @ApiProperty({ example: 0 })
  cost!: number;

  @ApiProperty({ example: 'Copia notariada o simple según el caso', nullable: true })
  note!: string | null;

  @ApiProperty({ example: 3 })
  order!: number;

  @ApiProperty({ example: ['pdf'], type: [String] })
  allowedExtensions!: string[];

  @ApiProperty({ example: 20 })
  maxSizeMb!: number;
}
