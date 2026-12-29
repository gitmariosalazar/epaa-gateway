import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class FindLegacyIncomeDataQueryDto {
  @ApiPropertyOptional({
    description:
      'Búsqueda libre por cliente, clave catastral, nombre, comentario o número de trámite',
    example: '1002413738',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: '1002413738' })
  @IsOptional()
  @IsString()
  codClienteIngreso?: string;

  @ApiPropertyOptional({ example: 'AGP' })
  @IsOptional()
  @IsString()
  @MaxLength(3)
  codTituloDatos?: string;

  @ApiPropertyOptional({ example: '14-669' })
  @IsOptional()
  @IsString()
  claveCatastral?: string;

  @ApiPropertyOptional({ example: 'P' })
  @IsOptional()
  @IsString()
  @MaxLength(2)
  estadoIngreso?: string;

  @ApiPropertyOptional({ example: 'V' })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  tipoDeIngreso?: string;

  @ApiPropertyOptional({
    description: 'Fecha mínima de Fecha_Ingreso (ISO 8601)',
    example: '2026-11-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsString()
  fechaIngresoFrom?: string;

  @ApiPropertyOptional({
    description: 'Fecha máxima de Fecha_Ingreso (ISO 8601)',
    example: '2026-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsString()
  fechaIngresoTo?: string;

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

export class CreateLegacyIncomeDataGatewayDto {
  @ApiPropertyOptional({
    description:
      'Cod_Ingreso opcional (se autogenera si la columna es IDENTITY o vía MAX+1 si se omite)',
    example: 3095501,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  codIngreso?: number | null;

  @ApiProperty({ example: '1002413738', maxLength: 13 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(13)
  codClienteIngreso!: string;

  @ApiProperty({ example: 'AGP', maxLength: 3 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(3)
  codTituloDatos!: string;

  @ApiPropertyOptional({ example: 21034, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  numeroTitulo?: number | null;

  @ApiProperty({ example: 4.7 })
  @Type(() => Number)
  @IsNumber()
  valorTitulo!: number;

  @ApiPropertyOptional({ example: '2026-12-01T00:00:00.000Z' })
  @IsOptional()
  @IsString()
  fechaIngreso?: string | null;

  @ApiPropertyOptional({ example: '2026-12-31T00:00:00.000Z', nullable: true })
  @IsOptional()
  @IsString()
  fechaVencimiento?: string | null;

  @ApiPropertyOptional({ example: '2026-12-31T00:00:00.000Z', nullable: true })
  @IsOptional()
  @IsString()
  fechaVencInteres?: string | null;

  @ApiPropertyOptional({ example: null, nullable: true })
  @IsOptional()
  @IsString()
  fechaPago?: string | null;

  @ApiPropertyOptional({ maxLength: 20, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  nombreEsp?: string | null;

  @ApiPropertyOptional({ example: 'AGUA POTABLE', maxLength: 255, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  comentario?: string | null;

  @ApiPropertyOptional({
    example: 'VIA A LA PLANTA Y SIN NOMBRE',
    maxLength: 200,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  direccion?: string | null;

  @ApiProperty({ example: 'andrader', maxLength: 25 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(25)
  userIngreso!: string;

  @ApiPropertyOptional({ example: 'DTERAN', maxLength: 25, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(25)
  userCobro?: string | null;

  @ApiPropertyOptional({ example: '14-669', maxLength: 18, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(18)
  claveCatastral?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  avaluoComercial?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  avaluoCatastral?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  baseImponible?: number | null;

  @ApiPropertyOptional({ example: 'P', maxLength: 1, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1)
  estadoIngreso?: string | null;

  @ApiPropertyOptional({ example: 'V', maxLength: 5, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  tipoDeIngreso?: string | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  descuentos?: number | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  recargoOld?: number | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  intereses?: number | null;

  @ApiPropertyOptional({ example: '6507', maxLength: 200, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  numTramite?: string | null;

  @ApiPropertyOptional({ maxLength: 30, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  codAdoquinado?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cuotaDel?: number | null;

  @ApiPropertyOptional({
    example: 'MALES CAMUENDO SEGUNDO',
    maxLength: 50,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  nombre?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  recargoReg?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  notificacion?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  citacion?: number | null;

  @ApiPropertyOptional({ maxLength: 60, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  comentario1?: string | null;

  @ApiPropertyOptional({ maxLength: 15, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  recaudador?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaEmision?: string | null;

  @ApiPropertyOptional({ maxLength: 18, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(18)
  claveCatastralAux?: string | null;

  @ApiPropertyOptional({ maxLength: 60, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  direccionAux?: string | null;

  @ApiPropertyOptional({ maxLength: 70, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(70)
  comentario2?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  indicadorReconexion?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  idObraPredio?: number | null;

  @ApiPropertyOptional({ example: 'Efectivo', maxLength: 18, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(18)
  formaDePago?: string | null;

  @ApiPropertyOptional({ example: 0, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  iva?: number | null;

  @ApiPropertyOptional({ example: '15:38:08', maxLength: 20, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  fechaPagoAux?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  estadoImpresion?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaImpresion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  numeroImpresion?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  secuenciaAcometida?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  valorTerceros?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tipoCliente?: number | null;

  @ApiPropertyOptional({ maxLength: 50, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  numeroFacturaSerie?: string | null;

  @ApiPropertyOptional({ example: '001-026', maxLength: 10, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  numeroSerie?: string | null;

  @ApiPropertyOptional({ maxLength: 10, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  numeroFactura?: string | null;

  @ApiPropertyOptional({ maxLength: 20, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  autorizacion?: string | null;

  @ApiPropertyOptional({ example: 'SI', maxLength: 2, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(2)
  generadoXml?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  condonacion?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  interesMejoras?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  interesMejorasNc?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  multasMejoras?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  multasMejorasAct?: number | null;

  @ApiPropertyOptional({ example: '001250605', maxLength: 10, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  numeroXml?: string | null;

  @ApiPropertyOptional({ maxLength: 1, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1)
  condonado?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaFactura?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaFacturaMultas?: string | null;

  @ApiPropertyOptional({ maxLength: 1, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1)
  convenio?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  fechaCompensacion?: string | null;

  @ApiPropertyOptional({ maxLength: 30, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  codIngresoMejoras?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  multaReconexcion?: number | null;

  @ApiPropertyOptional({ example: 2.64, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  tasaBasura?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  tasaBasuraAnterior?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  descuentoTb?: number | null;

  @ApiPropertyOptional({ maxLength: 100, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  usuarioUltimaActualizacionTasa?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  tasaBasuraAnteriorOficial?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  saldoFavorClienteOficial?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  saldoFavorEmpresa?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  tasaBMarzo?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  tasaBasuraDespuesConvenio?: number | null;
}

export class UpdateLegacyIncomeDataGatewayDto extends PartialType(
  OmitType(CreateLegacyIncomeDataGatewayDto, ['codIngreso'] as const),
) {}
