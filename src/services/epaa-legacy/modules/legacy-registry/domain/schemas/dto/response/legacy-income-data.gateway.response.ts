import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LegacyIncomeDataGatewayResponse {
  @ApiProperty({ example: 3095500 })
  codIngreso!: number;

  @ApiProperty({ example: '1002413738' })
  codClienteIngreso!: string;

  @ApiProperty({ example: 'AGP' })
  codTituloDatos!: string;

  @ApiPropertyOptional({ nullable: true })
  numeroTitulo!: number | null;

  @ApiProperty({ example: 4.7 })
  valorTitulo!: number;

  @ApiProperty({ example: '2026-12-01T00:00:00.000Z' })
  fechaIngreso!: string;

  @ApiPropertyOptional({ nullable: true })
  fechaVencimiento!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaVencInteres!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaPago!: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreEsp!: string | null;

  @ApiPropertyOptional({ nullable: true })
  comentario!: string | null;

  @ApiPropertyOptional({ nullable: true })
  direccion!: string | null;

  @ApiProperty({ example: 'andrader' })
  userIngreso!: string;

  @ApiPropertyOptional({ nullable: true })
  userCobro!: string | null;

  @ApiPropertyOptional({ nullable: true })
  claveCatastral!: string | null;

  @ApiPropertyOptional({ nullable: true })
  avaluoComercial!: number | null;

  @ApiPropertyOptional({ nullable: true })
  avaluoCatastral!: number | null;

  @ApiPropertyOptional({ nullable: true })
  baseImponible!: number | null;

  @ApiPropertyOptional({ nullable: true })
  estadoIngreso!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tipoDeIngreso!: string | null;

  @ApiPropertyOptional({ nullable: true })
  descuentos!: number | null;

  @ApiPropertyOptional({ nullable: true })
  recargoOld!: number | null;

  @ApiPropertyOptional({ nullable: true })
  intereses!: number | null;

  @ApiPropertyOptional({ nullable: true })
  numTramite!: string | null;

  @ApiPropertyOptional({ nullable: true })
  codAdoquinado!: string | null;

  @ApiPropertyOptional({ nullable: true })
  cuotaDel!: number | null;

  @ApiPropertyOptional({ nullable: true })
  nombre!: string | null;

  @ApiPropertyOptional({ nullable: true })
  recargoReg!: number | null;

  @ApiPropertyOptional({ nullable: true })
  notificacion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  citacion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  comentario1!: string | null;

  @ApiPropertyOptional({ nullable: true })
  recaudador!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaEmision!: string | null;

  @ApiPropertyOptional({ nullable: true })
  claveCatastralAux!: string | null;

  @ApiPropertyOptional({ nullable: true })
  direccionAux!: string | null;

  @ApiPropertyOptional({ nullable: true })
  comentario2!: string | null;

  @ApiPropertyOptional({ nullable: true })
  indicadorReconexion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  idObraPredio!: number | null;

  @ApiPropertyOptional({ nullable: true })
  formaDePago!: string | null;

  @ApiPropertyOptional({ nullable: true })
  iva!: number | null;

  @ApiPropertyOptional({ nullable: true })
  fechaPagoAux!: string | null;

  @ApiPropertyOptional({ nullable: true })
  estadoImpresion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  fechaImpresion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  numeroImpresion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  secuenciaAcometida!: number | null;

  @ApiPropertyOptional({ nullable: true })
  valorTerceros!: number | null;

  @ApiPropertyOptional({ nullable: true })
  tipoCliente!: number | null;

  @ApiPropertyOptional({ nullable: true })
  numeroFacturaSerie!: string | null;

  @ApiPropertyOptional({ nullable: true })
  numeroSerie!: string | null;

  @ApiPropertyOptional({ nullable: true })
  numeroFactura!: string | null;

  @ApiPropertyOptional({ nullable: true })
  autorizacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  generadoXml!: string | null;

  @ApiPropertyOptional({ nullable: true })
  condonacion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  interesMejoras!: number | null;

  @ApiPropertyOptional({ nullable: true })
  interesMejorasNc!: number | null;

  @ApiPropertyOptional({ nullable: true })
  multasMejoras!: number | null;

  @ApiPropertyOptional({ nullable: true })
  multasMejorasAct!: number | null;

  @ApiPropertyOptional({ nullable: true })
  numeroXml!: string | null;

  @ApiPropertyOptional({ nullable: true })
  condonado!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaFactura!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaFacturaMultas!: string | null;

  @ApiPropertyOptional({ nullable: true })
  convenio!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaCompensacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  codIngresoMejoras!: string | null;

  @ApiPropertyOptional({ nullable: true })
  multaReconexcion!: number | null;

  @ApiPropertyOptional({
    description: 'Columna computada en SQL Server (solo lectura)',
    nullable: true,
  })
  recargo!: number | null;

  @ApiPropertyOptional({ nullable: true })
  tasaBasura!: number | null;

  @ApiPropertyOptional({ nullable: true })
  tasaBasuraAnterior!: number | null;

  @ApiPropertyOptional({ nullable: true })
  descuentoTb!: number | null;

  @ApiPropertyOptional({ nullable: true })
  usuarioUltimaActualizacionTasa!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tasaBasuraAnteriorOficial!: number | null;

  @ApiPropertyOptional({ nullable: true })
  saldoFavorClienteOficial!: number | null;

  @ApiPropertyOptional({ nullable: true })
  saldoFavorEmpresa!: number | null;

  @ApiPropertyOptional({ nullable: true })
  tasaBMarzo!: number | null;

  @ApiPropertyOptional({ nullable: true })
  tasaBasuraDespuesConvenio!: number | null;
}

export class PaginatedLegacyIncomeDataGatewayResponse {
  @ApiProperty({ type: LegacyIncomeDataGatewayResponse, isArray: true })
  items!: LegacyIncomeDataGatewayResponse[];

  @ApiProperty({ example: 150 })
  total!: number;

  @ApiProperty({ example: 50 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;
}
