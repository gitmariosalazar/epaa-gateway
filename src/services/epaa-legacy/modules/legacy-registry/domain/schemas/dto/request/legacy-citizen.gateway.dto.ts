import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class FindLegacyCitizensQueryDto {
  @ApiPropertyOptional({
    description: 'Búsqueda libre por cédula, apellidos, nombres o email',
    example: '1001667532',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'ANTONIO ANTE' })
  @IsOptional()
  @IsString()
  canton?: string;

  @ApiPropertyOptional({ example: 'ATUNTAQUI' })
  @IsOptional()
  @IsString()
  ciudad?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  bloqueado?: boolean | string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  fallecido?: boolean | string;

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

export class CreateLegacyCitizenGatewayDto {
  @ApiProperty({ example: '1001667532', maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  cedula!: string;

  @ApiProperty({ example: 'JACOME VITERI' })
  @IsString()
  @IsNotEmpty()
  apellidos!: string;

  @ApiProperty({ example: 'JAIME PATRICIO' })
  @IsString()
  @IsNotEmpty()
  nombres!: string;

  @ApiPropertyOptional({ example: 'ANTONIO ANTE', nullable: true })
  @IsOptional()
  @IsString()
  canton?: string | null;

  @ApiPropertyOptional({ example: 'ATUNTAQUI', nullable: true })
  @IsOptional()
  @IsString()
  ciudadDomicilio?: string | null;

  @ApiPropertyOptional({ example: 'BOLIVAR', nullable: true })
  @IsOptional()
  @IsString()
  direccionDomicilio?: string | null;

  @ApiPropertyOptional({ example: '062906823', nullable: true })
  @IsOptional()
  @IsString()
  telefono?: string | null;

  @ApiPropertyOptional({ example: '0960222211', nullable: true })
  @IsOptional()
  @IsString()
  celular?: string | null;

  @ApiPropertyOptional({ example: 'patojv1973@gmail.com', nullable: true })
  @IsOptional()
  @IsString()
  email?: string | null;

  @ApiPropertyOptional({ example: '1973-06-21T00:00:00.000Z', nullable: true })
  @IsOptional()
  @IsString()
  fechaNacimiento?: string | null;

  @ApiPropertyOptional({ example: 'CASADO', nullable: true })
  @IsOptional()
  @IsString()
  estadoCivil?: string | null;

  @ApiPropertyOptional({ example: 'ECUADOR', nullable: true })
  @IsOptional()
  @IsString()
  pais?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  vecino?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  borrarTipoIdentificacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  borrarUsuario?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  bloqueado?: boolean;

  @ApiPropertyOptional({ example: 'MASCULINO', nullable: true })
  @IsOptional()
  @IsString()
  sexo?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  conyuge?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  fallecido?: boolean;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  numeroCargasFamiliares?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  profesion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  celular2?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  tipoIdentificacion?: string | null;
}

export class UpdateLegacyCitizenGatewayDto {
  @ApiPropertyOptional({ example: 'JACOME VITERI' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  apellidos?: string;

  @ApiPropertyOptional({ example: 'JAIME PATRICIO' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nombres?: string;

  @ApiPropertyOptional({ example: 'ANTONIO ANTE', nullable: true })
  @IsOptional()
  @IsString()
  canton?: string | null;

  @ApiPropertyOptional({ example: 'ATUNTAQUI', nullable: true })
  @IsOptional()
  @IsString()
  ciudadDomicilio?: string | null;

  @ApiPropertyOptional({ example: 'BOLIVAR', nullable: true })
  @IsOptional()
  @IsString()
  direccionDomicilio?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  telefono?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  celular?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  email?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaNacimiento?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  estadoCivil?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  pais?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  vecino?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  borrarTipoIdentificacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  borrarUsuario?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bloqueado?: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  sexo?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  conyuge?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  fallecido?: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  numeroCargasFamiliares?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  profesion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  celular2?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  tipoIdentificacion?: string | null;
}
