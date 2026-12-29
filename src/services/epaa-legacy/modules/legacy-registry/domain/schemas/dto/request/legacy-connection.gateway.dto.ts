import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class FindLegacyConnectionsQueryDto {
  @ApiPropertyOptional({
    description: 'Búsqueda libre por clave catastral, cédula, medidor o dirección',
    example: '14-293',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: '1001667532' })
  @IsOptional()
  @IsString()
  cedulaCiudadano?: string;

  @ApiPropertyOptional({ example: 14 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sector?: number;

  @ApiPropertyOptional({ example: 293 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cuenta?: number;

  @ApiPropertyOptional({ example: 'RESIDENCIAL' })
  @IsOptional()
  @IsString()
  tarifa?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  estado?: number;

  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class CreateLegacyConnectionGatewayDto {
  @ApiProperty({ example: '1001667532', maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  cedulaCiudadano!: string;

  @ApiProperty({ example: 14 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sector!: number;

  @ApiProperty({ example: 293 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cuenta!: number;

  @ApiPropertyOptional({
    example: '14-293',
    description: 'Si se omite, se genera automáticamente como `${sector}-${cuenta}`.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  claveCatastral?: string | null;

  @ApiPropertyOptional({ example: '4064', nullable: true })
  @IsOptional()
  @IsString()
  numeroDeMedidor?: string | null;

  @ApiPropertyOptional({ example: 'MARCO MANTILLA - ATUNTAQUI', nullable: true })
  @IsOptional()
  @IsString()
  direccion?: string | null;

  @ApiPropertyOptional({ example: 'RESIDENCIAL', nullable: true })
  @IsOptional()
  @IsString()
  tarifa?: string | null;

  @ApiPropertyOptional({ example: '-', nullable: true })
  @IsOptional()
  @IsString()
  comentario?: string | null;

  @ApiPropertyOptional({ example: 307, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  secuencia?: number | null;

  @ApiPropertyOptional({ example: '11622', nullable: true })
  @IsOptional()
  @IsString()
  numeroDeContrato?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  alcantarillado?: boolean;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  estado?: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  codCatastralPredio?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  terceraEdad?: boolean;

  @ApiPropertyOptional({ example: '2010-01-01T00:00:00.000Z', nullable: true })
  @IsOptional()
  @IsString()
  fechaCreacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  cedulaArrendatario?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  codBarras?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitud?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitud?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  numPersonas?: number | null;

  @ApiPropertyOptional({ example: 2, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  zona?: number | null;

  @ApiPropertyOptional({ example: 'sd', nullable: true })
  @IsOptional()
  @IsString()
  usuarioCreacion?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  discapacidad?: boolean;

  @ApiPropertyOptional({ example: 1, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  estado2?: number | null;

  @ApiPropertyOptional({ example: 'NORMAL', nullable: true })
  @IsOptional()
  @IsString()
  comentario3?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsBoolean()
  fallecido?: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaFallecido?: string | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  porcTerceraEdad?: number | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  porcDiscapacidad?: number | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tipoIdentificacion?: number | null;

  @ApiPropertyOptional({ example: '-', nullable: true })
  @IsOptional()
  @IsString()
  observacionOficina?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  celular?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  operadora?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  detalleAcometida?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  usuarioActualizacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  codigoPredioActual?: string | null;
}

export class UpdateLegacyConnectionGatewayDto {
  @ApiPropertyOptional({ example: '1001667532' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  cedulaCiudadano?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  numeroDeMedidor?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  direccion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  tarifa?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  comentario?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  secuencia?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  numeroDeContrato?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  alcantarillado?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  estado?: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  codCatastralPredio?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  terceraEdad?: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaCreacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  cedulaArrendatario?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  codBarras?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitud?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitud?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  numPersonas?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  zona?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  usuarioCreacion?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  discapacidad?: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  estado2?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  comentario3?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsBoolean()
  fallecido?: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaFallecido?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  porcTerceraEdad?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  porcDiscapacidad?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tipoIdentificacion?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  observacionOficina?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  celular?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  operadora?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  detalleAcometida?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  usuarioActualizacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  codigoPredioActual?: string | null;
}
