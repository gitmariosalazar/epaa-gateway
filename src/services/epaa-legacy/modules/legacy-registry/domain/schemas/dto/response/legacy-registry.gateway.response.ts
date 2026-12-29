import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LegacyCitizenGatewayResponse {
  @ApiProperty({ example: '1001667532' })
  cedula!: string;

  @ApiProperty({ example: 'JACOME VITERI' })
  apellidos!: string;

  @ApiProperty({ example: 'JAIME PATRICIO' })
  nombres!: string;

  @ApiPropertyOptional({ nullable: true })
  canton!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ciudadDomicilio!: string | null;

  @ApiPropertyOptional({ nullable: true })
  direccionDomicilio!: string | null;

  @ApiPropertyOptional({ nullable: true })
  telefono!: string | null;

  @ApiPropertyOptional({ nullable: true })
  celular!: string | null;

  @ApiPropertyOptional({ nullable: true })
  email!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaNacimiento!: string | null;

  @ApiPropertyOptional({ nullable: true })
  estadoCivil!: string | null;

  @ApiPropertyOptional({ nullable: true })
  pais!: string | null;

  @ApiPropertyOptional({ nullable: true })
  vecino!: string | null;

  @ApiPropertyOptional({ nullable: true })
  borrarTipoIdentificacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  borrarUsuario!: string | null;

  @ApiProperty({ example: false })
  bloqueado!: boolean;

  @ApiPropertyOptional({ nullable: true })
  sexo!: string | null;

  @ApiPropertyOptional({ nullable: true })
  conyuge!: string | null;

  @ApiProperty({ example: false })
  fallecido!: boolean;

  @ApiPropertyOptional({ nullable: true })
  numeroCargasFamiliares!: number | null;

  @ApiPropertyOptional({ nullable: true })
  profesion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  celular2!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tipoIdentificacion!: string | null;
}

export class PaginatedLegacyCitizensGatewayResponse {
  @ApiProperty({ type: LegacyCitizenGatewayResponse, isArray: true })
  items!: LegacyCitizenGatewayResponse[];

  @ApiProperty({ example: 120 })
  total!: number;

  @ApiProperty({ example: 50 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;
}

export class LegacyConnectionGatewayResponse {
  @ApiProperty({ example: '1001667532' })
  cedulaCiudadano!: string;

  @ApiProperty({ example: 14 })
  sector!: number;

  @ApiProperty({ example: 293 })
  cuenta!: number;

  @ApiProperty({ example: '14-293' })
  claveCatastral!: string;

  @ApiPropertyOptional({ nullable: true })
  numeroDeMedidor!: string | null;

  @ApiPropertyOptional({ nullable: true })
  direccion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tarifa!: string | null;

  @ApiPropertyOptional({ nullable: true })
  comentario!: string | null;

  @ApiPropertyOptional({ nullable: true })
  secuencia!: number | null;

  @ApiPropertyOptional({ nullable: true })
  numeroDeContrato!: string | null;

  @ApiProperty({ example: true })
  alcantarillado!: boolean;

  @ApiProperty({ example: 1 })
  estado!: number;

  @ApiPropertyOptional({ nullable: true })
  codCatastralPredio!: string | null;

  @ApiProperty({ example: false })
  terceraEdad!: boolean;

  @ApiPropertyOptional({ nullable: true })
  fechaCreacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  cedulaArrendatario!: string | null;

  @ApiPropertyOptional({ nullable: true })
  codBarras!: string | null;

  @ApiPropertyOptional({ nullable: true })
  latitud!: number | null;

  @ApiPropertyOptional({ nullable: true })
  longitud!: number | null;

  @ApiPropertyOptional({ nullable: true })
  numPersonas!: number | null;

  @ApiPropertyOptional({ nullable: true })
  zona!: number | null;

  @ApiPropertyOptional({ nullable: true })
  usuarioCreacion!: string | null;

  @ApiProperty({ example: false })
  discapacidad!: boolean;

  @ApiPropertyOptional({ nullable: true })
  estado2!: number | null;

  @ApiPropertyOptional({ nullable: true })
  comentario3!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fallecido!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  fechaFallecido!: string | null;

  @ApiPropertyOptional({ nullable: true })
  porcTerceraEdad!: number | null;

  @ApiPropertyOptional({ nullable: true })
  porcDiscapacidad!: number | null;

  @ApiPropertyOptional({ nullable: true })
  tipoIdentificacion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  observacionOficina!: string | null;

  @ApiPropertyOptional({ nullable: true })
  celular!: string | null;

  @ApiPropertyOptional({ nullable: true })
  operadora!: string | null;

  @ApiPropertyOptional({ nullable: true })
  detalleAcometida!: string | null;

  @ApiPropertyOptional({ nullable: true })
  usuarioActualizacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  codigoPredioActual!: string | null;
}

export class PaginatedLegacyConnectionsGatewayResponse {
  @ApiProperty({ type: LegacyConnectionGatewayResponse, isArray: true })
  items!: LegacyConnectionGatewayResponse[];

  @ApiProperty({ example: 45 })
  total!: number;

  @ApiProperty({ example: 50 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;
}

export class DeleteLegacyRecordGatewayResponse {
  @ApiProperty({ example: true })
  deleted!: boolean;

  @ApiProperty({ example: '14-293' })
  identifier!: string;
}
