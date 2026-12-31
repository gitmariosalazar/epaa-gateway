import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TrabajadorAsignadoResponse {
  @ApiProperty({ description: 'UUID de la asignación' })
  idAsignacion!: string;

  @ApiProperty({ description: 'UUID del trabajador' })
  idTrabajador!: string;

  @ApiPropertyOptional({ nullable: true })
  username?: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreTrabajador!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idRol?: number | null;

  @ApiPropertyOptional({ nullable: true })
  rol!: string | null;

  @ApiProperty()
  esResponsable!: boolean;

  @ApiProperty({ description: 'ISO Timestamp' })
  fechaAsignacion!: string;
}

export class MaterialUtilizadoResponse {
  @ApiProperty()
  idDetalle!: string;

  @ApiProperty()
  idMaterial!: string;

  @ApiPropertyOptional({ nullable: true })
  codigoMaterial?: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreMaterial!: string | null;

  @ApiPropertyOptional({ nullable: true })
  descripcion!: string | null;

  @ApiProperty()
  cantidad!: number;

  @ApiProperty()
  costoUnitario!: number;

  @ApiProperty()
  subtotal!: number;
}

export class AdjuntoEvidenciaResponse {
  @ApiProperty()
  idAdjunto!: string;

  @ApiProperty()
  nombreArchivo!: string;

  @ApiProperty()
  url!: string;

  @ApiProperty()
  tipoAdjunto!: string;

  @ApiPropertyOptional({ nullable: true })
  evidenceStep!: string | null;

  @ApiPropertyOptional({ nullable: true })
  mimeType!: string | null;

  @ApiProperty()
  fechaCarga!: string;
}

export class ObservacionBitacoraResponse {
  @ApiProperty()
  idObservacion!: string;

  @ApiProperty()
  texto!: string;

  @ApiProperty()
  fecha!: string;

  @ApiProperty()
  autorId!: string;

  @ApiPropertyOptional({ nullable: true })
  autorUsername?: string | null;

  @ApiPropertyOptional({ nullable: true })
  autorNombre?: string | null;
}

export class CostoAdicionalResponse {
  @ApiProperty()
  idCosto!: string;

  @ApiProperty()
  concepto!: string;

  @ApiProperty()
  cantidad!: number;

  @ApiProperty()
  costoUnitario!: number;

  @ApiProperty()
  total!: number;
}

export class InspeccionDetalleItemResponse {
  @ApiProperty()
  idDetalle!: string;

  @ApiProperty()
  codigoItem!: string;

  @ApiPropertyOptional({ nullable: true })
  nombreItem!: string | null;

  @ApiProperty()
  cumple!: boolean;

  @ApiPropertyOptional({ nullable: true })
  observacion!: string | null;

  @ApiProperty()
  fecha!: string;
}

export class ControlCalidadDetalleItemResponse {
  @ApiProperty()
  idDetalle!: string;

  @ApiProperty()
  codigoItem!: string;

  @ApiPropertyOptional({ nullable: true })
  nombreItem!: string | null;

  @ApiProperty()
  cumple!: boolean;

  @ApiPropertyOptional({ nullable: true })
  observacion!: string | null;

  @ApiProperty()
  fecha!: string;
}

export class HitoHistorialTimelineResponse {
  @ApiProperty()
  estado!: string;

  @ApiProperty()
  estadoLabel!: string;

  @ApiPropertyOptional({ nullable: true })
  estadoAnterior!: string | null;

  @ApiProperty()
  fecha!: string;

  @ApiPropertyOptional({ nullable: true })
  comentario!: string | null;

  @ApiPropertyOptional()
  usuarioId?: string;

  @ApiPropertyOptional({ nullable: true })
  usuarioUsername?: string | null;

  @ApiPropertyOptional({ nullable: true })
  usuarioNombre?: string | null;
}

export class FotoEvidenciaClienteResponse {
  @ApiPropertyOptional()
  idAdjunto?: string;

  @ApiProperty()
  nombre!: string;

  @ApiProperty()
  url!: string;

  @ApiProperty()
  tipo!: string;

  @ApiPropertyOptional({ nullable: true })
  mimeType?: string | null;

  @ApiPropertyOptional({ nullable: true })
  evidenceStep?: string | null;

  @ApiProperty()
  fechaCarga!: string;
}

export class PhoneGatewayResponse {
  @ApiProperty()
  telefonoId!: number;

  @ApiProperty()
  numero!: string;
}

export class EmailGatewayResponse {
  @ApiProperty()
  correoElectronicoId!: number;

  @ApiProperty()
  correo!: string;
}

export class AcometidaLocationResponse {
  @ApiPropertyOptional({ nullable: true })
  lat!: number | null;

  @ApiPropertyOptional({ nullable: true })
  lng!: number | null;
}

export class AcometidaGatewayResponse {
  @ApiProperty()
  connection_id!: string;

  @ApiPropertyOptional({ nullable: true })
  rate_id!: string | null;

  @ApiPropertyOptional({ nullable: true })
  rate_name!: string | null;

  @ApiPropertyOptional({ nullable: true })
  category_id!: string | null;

  @ApiPropertyOptional({ nullable: true })
  category_name!: string | null;

  @ApiPropertyOptional({ nullable: true })
  address!: string | null;

  @ApiPropertyOptional({ nullable: true })
  meter_number!: string | null;

  @ApiPropertyOptional({ nullable: true })
  sector!: number | null;

  @ApiPropertyOptional({ nullable: true })
  account!: number | null;

  @ApiPropertyOptional({ type: AcometidaLocationResponse, nullable: true })
  location!: AcometidaLocationResponse | null;
}

export class ClientGatewayResponse {
  @ApiProperty()
  address!: string;

  @ApiProperty()
  country!: string;

  @ApiProperty()
  genderId!: number;

  @ApiProperty()
  lastName!: string;

  @ApiProperty()
  parishId!: string;

  @ApiProperty()
  personId!: string;

  @ApiProperty()
  birthDate!: string;

  @ApiProperty()
  firstName!: string;

  @ApiPropertyOptional({ nullable: true })
  isDeceased!: boolean | null | number;

  @ApiProperty()
  professionId!: number;

  @ApiProperty()
  civilStatusId!: number;

  @ApiProperty({ type: [PhoneGatewayResponse] })
  phones!: PhoneGatewayResponse[];

  @ApiProperty({ type: [EmailGatewayResponse] })
  emails!: EmailGatewayResponse[];
}

export class CompanyGatewayResponse {
  @ApiProperty()
  ruc!: string;

  @ApiProperty()
  address!: string;

  @ApiProperty()
  country!: string;

  @ApiProperty()
  clientId!: string;

  @ApiProperty()
  parishId!: string;

  @ApiProperty()
  companyId!: number;

  @ApiProperty()
  businessName!: string;

  @ApiProperty()
  commercialName!: string;

  @ApiProperty({ type: [PhoneGatewayResponse] })
  phones!: PhoneGatewayResponse[];

  @ApiProperty({ type: [EmailGatewayResponse] })
  emails!: EmailGatewayResponse[];
}

export class OrdenTrabajoDetalleResponse {
  @ApiProperty()
  idOrdenTrabajo!: string;

  @ApiProperty()
  codigoOrden!: string;

  @ApiProperty()
  numeroSecuencial!: number;

  @ApiProperty()
  version!: number;

  @ApiProperty()
  estado!: string;

  @ApiProperty()
  estadoLabel!: string;

  @ApiPropertyOptional({ nullable: true })
  estadoDescripcion?: string | null;

  @ApiProperty()
  origen!: string;

  @ApiProperty()
  origenLabel!: string;

  @ApiPropertyOptional({ nullable: true })
  codigoEntidadOrigen!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idEntidadOrigen!: string | null;

  @ApiPropertyOptional()
  idTipoTrabajo?: number;

  @ApiProperty()
  tipoTrabajo!: string;

  @ApiPropertyOptional({ nullable: true })
  tipoTrabajoDescripcion!: string | null;

  @ApiPropertyOptional()
  idDepartamento?: number;

  @ApiProperty()
  departamento!: string;

  @ApiPropertyOptional()
  idPrioridad?: number;

  @ApiProperty()
  prioridad!: string;

  @ApiProperty()
  slaHoras!: number;

  @ApiPropertyOptional({ nullable: true })
  direccion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ubicacionDetalles!: string | null;

  @ApiPropertyOptional({ nullable: true })
  claveCatastral!: string | null;

  @ApiPropertyOptional({ type: AcometidaGatewayResponse, nullable: true })
  acometida!: AcometidaGatewayResponse | null;

  @ApiPropertyOptional({ type: CompanyGatewayResponse, nullable: true })
  company!: CompanyGatewayResponse | null;

  @ApiPropertyOptional({ type: ClientGatewayResponse, nullable: true })
  person!: ClientGatewayResponse | null;

  @ApiPropertyOptional({ nullable: true })
  coordenadasPunto!: string | null;

  @ApiPropertyOptional({ nullable: true })
  coordenadasTrazado!: string | null;

  @ApiPropertyOptional({ nullable: true })
  coordenadasArea!: string | null;

  @ApiPropertyOptional({ nullable: true })
  latitud!: number | null;

  @ApiPropertyOptional({ nullable: true })
  longitud!: number | null;

  @ApiPropertyOptional({ nullable: true })
  descripcion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  descripcionFinalizacion?: string | null;

  @ApiPropertyOptional({ nullable: true, type: Object })
  metadata!: Record<string, any> | null;

  @ApiProperty()
  fechaCreacion!: string;

  @ApiPropertyOptional()
  fechaCreacionEs?: string;

  @ApiPropertyOptional({ nullable: true })
  fechaAsignacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaInicioCampo!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaCompletada!: string | null;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;

  @ApiProperty()
  diasEnProceso!: number;

  @ApiProperty()
  horasTotalesProceso!: number;

  @ApiPropertyOptional({ nullable: true })
  horasHastaAsignacion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  horasEjecucionCampo!: number | null;

  @ApiProperty()
  escalaSupervisor!: boolean;

  @ApiPropertyOptional({ nullable: true })
  motivoEscalamiento!: string | null;

  @ApiProperty()
  cumpleSla!: boolean;

  @ApiPropertyOptional()
  slaVencido?: boolean;

  @ApiProperty()
  horasRestantesSla!: number;

  @ApiPropertyOptional({ nullable: true })
  ultimoMovimiento?: string | null;

  @ApiPropertyOptional({ nullable: true })
  ultimoComentario?: string | null;

  @ApiPropertyOptional({ nullable: true })
  ultimoEstadoCodigo?: string | null;

  @ApiProperty({ enum: ['INDIVIDUAL', 'SIN_ASIGNAR'] })
  tipoAsignacion!: 'INDIVIDUAL' | 'SIN_ASIGNAR';

  @ApiPropertyOptional({ nullable: true })
  idUsuarioAsignado?: string | null;

  @ApiPropertyOptional({ nullable: true })
  inspectorUsername!: string | null;

  @ApiPropertyOptional({ nullable: true })
  inspectorNombre!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idUsuarioAsignacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  asignadorUsername?: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreAsignador!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idUsuarioCompletacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  completadorUsername?: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreCompletador!: string | null;

  @ApiProperty()
  idUsuarioCreador!: string;

  @ApiProperty()
  creadorUsername!: string;

  @ApiPropertyOptional({ nullable: true })
  creadorNombre!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idCliente!: string | null;

  @ApiProperty({ type: [TrabajadorAsignadoResponse] })
  personalAsignado!: TrabajadorAsignadoResponse[];

  @ApiProperty({ type: [MaterialUtilizadoResponse] })
  materiales!: MaterialUtilizadoResponse[];

  @ApiProperty({ type: [AdjuntoEvidenciaResponse] })
  adjuntos!: AdjuntoEvidenciaResponse[];

  @ApiProperty({ type: [ObservacionBitacoraResponse] })
  observaciones!: ObservacionBitacoraResponse[];

  @ApiProperty({ type: [CostoAdicionalResponse] })
  costosAdicionales!: CostoAdicionalResponse[];

  @ApiProperty()
  costoTotalMateriales!: number;

  @ApiProperty()
  costoTotalAdicionales!: number;

  @ApiProperty()
  costoTotalOrden!: number;

  @ApiPropertyOptional({ nullable: true })
  idInspeccion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  checklistAprobado!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  observacionesChecklist!: string | null;

  @ApiPropertyOptional()
  rechazosChecklist?: number;

  @ApiPropertyOptional({ type: [InspeccionDetalleItemResponse] })
  inspeccionDetalles?: InspeccionDetalleItemResponse[];

  @ApiPropertyOptional({ nullable: true })
  idControl!: string | null;

  @ApiPropertyOptional({ nullable: true })
  calidadAprobada!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  comentariosCalidad!: string | null;

  @ApiPropertyOptional()
  rechazosCalidad?: number;

  @ApiPropertyOptional({ type: [ControlCalidadDetalleItemResponse] })
  calidadDetalles?: ControlCalidadDetalleItemResponse[];

  @ApiPropertyOptional({ nullable: true })
  idEncuesta!: string | null;

  @ApiPropertyOptional({ nullable: true })
  calificacionSatisfaccion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  comentariosSatisfaccion!: string | null;

  @ApiPropertyOptional()
  encuestaCompletada?: boolean;

  @ApiPropertyOptional({ nullable: true })
  idCorte!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tipoCorte!: string | null;

  @ApiPropertyOptional({ nullable: true })
  sectorAfectado!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFechaInicio!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFechaFinEstimada!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFechaRestablecido!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteNotificado!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  idOrdenPadre!: string | null;

  @ApiPropertyOptional({ nullable: true })
  codigoOrdenPadre!: string | null;

  @ApiPropertyOptional({ type: [HitoHistorialTimelineResponse] })
  historial?: HitoHistorialTimelineResponse[];
}

export class OrdenTrabajoTrackingResponse {
  @ApiProperty()
  idOrdenTrabajo!: string;

  @ApiProperty()
  codigoOrden!: string;

  @ApiProperty()
  numeroSecuencial!: number;

  @ApiPropertyOptional()
  version?: number;

  @ApiProperty()
  origen!: string;

  @ApiPropertyOptional()
  origenLabel?: string;

  @ApiPropertyOptional({ nullable: true })
  idEntidadOrigen!: string | null;

  @ApiPropertyOptional({ nullable: true })
  codigoEntidadOrigen?: string | null;

  @ApiPropertyOptional()
  idTipoTrabajo?: number;

  @ApiProperty()
  tipoTrabajo!: string;

  @ApiPropertyOptional({ nullable: true })
  tipoTrabajoDescripcion?: string | null;

  @ApiPropertyOptional()
  idDepartamento?: number;

  @ApiProperty()
  departamento!: string;

  @ApiPropertyOptional()
  idPrioridad?: number;

  @ApiProperty()
  prioridad!: string;

  @ApiProperty()
  slaHoras!: number;

  @ApiPropertyOptional({ nullable: true })
  direccion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ubicacionDetalles?: string | null;

  @ApiPropertyOptional({ nullable: true })
  claveCatastral!: string | null;

  @ApiPropertyOptional({ nullable: true })
  latitud?: number | null;

  @ApiPropertyOptional({ nullable: true })
  longitud?: number | null;

  @ApiPropertyOptional({ nullable: true })
  descripcion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  descripcionFinalizacion?: string | null;

  @ApiPropertyOptional({ nullable: true, type: Object })
  metadata?: Record<string, any> | null;

  @ApiProperty()
  fechaCreacionEs!: string;

  @ApiProperty()
  estadoCodigo!: string;

  @ApiProperty()
  estadoActualLabel!: string;

  @ApiPropertyOptional({ nullable: true })
  estadoDescripcion?: string | null;

  @ApiProperty()
  escalaSupervisor!: boolean;

  @ApiPropertyOptional({ nullable: true })
  motivoEscalamiento!: string | null;

  @ApiProperty()
  diasEnProceso!: number;

  @ApiProperty()
  horasTotalesProceso!: number;

  @ApiPropertyOptional({ nullable: true })
  horasHastaAsignacion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  horasEjecucionCampo?: number | null;

  @ApiPropertyOptional()
  horasRestantesSla?: number;

  @ApiPropertyOptional()
  cumpleSla?: boolean;

  @ApiProperty()
  slaVencido!: boolean;

  @ApiProperty()
  fechaCreacion!: string;

  @ApiPropertyOptional({ nullable: true })
  fechaAsignacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaInicioCampo!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaCompletada!: string | null;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;

  @ApiPropertyOptional({ nullable: true })
  ultimoMovimiento!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ultimoComentario!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ultimoEstadoCodigo!: string | null;

  @ApiProperty()
  adjuntosTotal!: number;

  @ApiProperty()
  materialesTotal!: number;

  @ApiProperty()
  costoTotalMateriales!: number;

  @ApiPropertyOptional()
  costosAdicionalesTotal?: number;

  @ApiProperty()
  costoTotalAdicionales!: number;

  @ApiPropertyOptional()
  costoTotalOrden?: number;

  @ApiProperty()
  observacionesTotal!: number;

  @ApiProperty()
  rechazosCalidad!: number;

  @ApiProperty()
  rechazosChecklist!: number;

  @ApiProperty({ enum: ['INDIVIDUAL', 'SIN_ASIGNAR'] })
  tipoAsignacion!: 'INDIVIDUAL' | 'SIN_ASIGNAR';

  @ApiPropertyOptional({ nullable: true })
  idUsuarioAsignado?: string | null;

  @ApiPropertyOptional({ nullable: true })
  asignadoUsername!: string | null;

  @ApiPropertyOptional({ nullable: true })
  asignadoNombre!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idUsuarioAsignacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreAsignador?: string | null;

  @ApiPropertyOptional({ nullable: true })
  idUsuarioCompletacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  completadorUsername?: string | null;

  @ApiPropertyOptional({ nullable: true })
  nombreCompletador?: string | null;

  @ApiPropertyOptional()
  idUsuarioCreador?: string;

  @ApiPropertyOptional({ nullable: true })
  creadorUsername?: string | null;

  @ApiPropertyOptional({ nullable: true })
  creadorNombre?: string | null;

  @ApiPropertyOptional()
  personalAsignadoTotal?: number;

  @ApiPropertyOptional({ type: [TrabajadorAsignadoResponse] })
  personalAsignado?: TrabajadorAsignadoResponse[];

  @ApiPropertyOptional({ nullable: true })
  idInspeccion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  checklistAprobado?: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  observacionesChecklist?: string | null;

  @ApiPropertyOptional({ nullable: true })
  idControl?: string | null;

  @ApiPropertyOptional({ nullable: true })
  calidadAprobada?: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  comentariosCalidad?: string | null;

  @ApiPropertyOptional({ nullable: true })
  idEncuesta?: string | null;

  @ApiPropertyOptional({ nullable: true })
  calificacionSatisfaccion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  comentariosSatisfaccion?: string | null;

  @ApiPropertyOptional()
  encuestaCompletada?: boolean;

  @ApiPropertyOptional({ nullable: true })
  idCorte?: string | null;

  @ApiPropertyOptional({ nullable: true })
  tipoCorte?: string | null;

  @ApiPropertyOptional({ nullable: true })
  sectorAfectado?: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFechaInicio?: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFechaFinEstimada?: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFechaRestablecido?: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteNotificado?: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  idOrdenPadre?: string | null;

  @ApiPropertyOptional({ nullable: true })
  codigoOrdenPadre?: string | null;

  @ApiPropertyOptional({ nullable: true })
  idCliente!: string | null;

  @ApiPropertyOptional({
    type: [HitoHistorialTimelineResponse],
    nullable: true,
  })
  historial!: HitoHistorialTimelineResponse[] | null;
}

export class OrdenTrabajoVistaClienteResponse {
  @ApiProperty()
  idOrdenTrabajo!: string;

  @ApiProperty()
  tipoOrden!: string;

  @ApiProperty()
  codigoOrden!: string;

  @ApiProperty()
  numeroSecuencial!: number;

  @ApiPropertyOptional()
  origen?: string;

  @ApiPropertyOptional()
  origenLabel?: string;

  @ApiPropertyOptional({ nullable: true })
  idEntidadOrigen?: string | null;

  @ApiPropertyOptional({ nullable: true })
  codigoEntidadOrigen?: string | null;

  @ApiPropertyOptional({ nullable: true })
  claveCatastral?: string | null;

  @ApiProperty()
  tipoTrabajo!: string;

  @ApiProperty()
  departamentoEjecutor!: string;

  @ApiProperty()
  descripcion!: string;

  @ApiPropertyOptional({ nullable: true })
  descripcionFinalizacion?: string | null;

  @ApiPropertyOptional({ nullable: true, type: Object })
  metadata?: Record<string, any> | null;

  @ApiProperty()
  estadoCodigo!: string;

  @ApiProperty()
  estadoLabel!: string;

  @ApiPropertyOptional({ nullable: true })
  estadoDescripcion!: string | null;

  @ApiProperty()
  progresoPct!: number;

  @ApiProperty()
  prioridad!: string;

  @ApiProperty()
  slaHoras!: number;

  @ApiPropertyOptional()
  escalaSupervisor?: boolean;

  @ApiPropertyOptional({ nullable: true })
  motivoEscalamiento?: string | null;

  @ApiProperty()
  cumpleSla!: boolean;

  @ApiPropertyOptional()
  slaVencido?: boolean;

  @ApiPropertyOptional()
  horasTotalesProceso?: number;

  @ApiPropertyOptional()
  horasRestantesSla?: number;

  @ApiProperty()
  fechaCreacion!: string;

  @ApiPropertyOptional({ nullable: true })
  fechaAsignacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaInicioCampo!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaCompletada!: string | null;

  @ApiPropertyOptional()
  createdAt?: string;

  @ApiPropertyOptional()
  updatedAt?: string;

  @ApiProperty()
  diasEnProceso!: number;

  @ApiProperty()
  fechaCreacionEs!: string;

  @ApiPropertyOptional({ nullable: true })
  direccionTrabajo!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ubicacionDetalles!: string | null;

  @ApiPropertyOptional({ nullable: true })
  latitud!: number | null;

  @ApiPropertyOptional({ nullable: true })
  longitud!: number | null;

  @ApiProperty({ enum: ['TECNICO_INDIVIDUAL', 'PENDIENTE_ASIGNACION'] })
  tipoAsignacion!: 'TECNICO_INDIVIDUAL' | 'PENDIENTE_ASIGNACION';

  @ApiPropertyOptional({ nullable: true })
  idUsuarioAsignado?: string | null;

  @ApiPropertyOptional({ nullable: true })
  tecnicoUsername!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tecnicoNombre!: string | null;

  @ApiPropertyOptional({ nullable: true })
  idUsuarioCompletacion?: string | null;

  @ApiPropertyOptional({ nullable: true })
  completadorNombre?: string | null;

  @ApiPropertyOptional({ type: [TrabajadorAsignadoResponse] })
  personalAsignado?: TrabajadorAsignadoResponse[];

  @ApiPropertyOptional({ nullable: true })
  ultimaActualizacion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  ultimoComentarioTecnico!: string | null;

  @ApiProperty()
  totalFotosEvidencia!: number;

  @ApiProperty({ type: [FotoEvidenciaClienteResponse] })
  fotosEvidencia!: FotoEvidenciaClienteResponse[];

  @ApiPropertyOptional()
  observacionesTotal?: number;

  @ApiPropertyOptional()
  materialesTotal?: number;

  @ApiPropertyOptional()
  costoTotalMateriales?: number;

  @ApiPropertyOptional()
  costoTotalAdicionales?: number;

  @ApiPropertyOptional()
  costoTotalOrden?: number;

  @ApiPropertyOptional({ nullable: true })
  checklistAprobado!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  observacionesChecklist?: string | null;

  @ApiPropertyOptional()
  rechazosChecklist?: number;

  @ApiPropertyOptional({ nullable: true })
  trabajoAprobadoCalidad!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  comentariosCalidad!: string | null;

  @ApiPropertyOptional()
  rechazosCalidad?: number;

  @ApiPropertyOptional({ nullable: true })
  calificacionSatisfaccion!: number | null;

  @ApiPropertyOptional({ nullable: true })
  comentariosEncuesta!: string | null;

  @ApiProperty()
  encuestaCompletada!: boolean;

  @ApiPropertyOptional({ nullable: true })
  tipoCorte!: string | null;

  @ApiPropertyOptional({ nullable: true })
  sectorAfectado!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteInicio!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteFinEstimado!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fechaRestablecido!: string | null;

  @ApiPropertyOptional({ nullable: true })
  corteNotificado!: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  idOrdenPadre?: string | null;

  @ApiPropertyOptional({ nullable: true })
  codigoOrdenPadre?: string | null;

  @ApiPropertyOptional({ nullable: true })
  idCliente!: string | null;

  @ApiPropertyOptional({
    type: [HitoHistorialTimelineResponse],
    nullable: true,
  })
  historialEstados!: HitoHistorialTimelineResponse[] | null;
}

export class WorkOrderListItemResponse {
  @ApiProperty()
  workOrderId!: string;

  @ApiProperty()
  orderCode!: string;

  @ApiPropertyOptional()
  sequentialNumber?: number;

  @ApiPropertyOptional()
  version?: number;

  @ApiProperty()
  origin!: string;

  @ApiPropertyOptional()
  originLabel?: string;

  @ApiPropertyOptional({ nullable: true })
  originEntityId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  originEntityCode?: string | null;

  @ApiProperty()
  workTypeId!: number;

  @ApiProperty()
  workTypeName!: string;

  @ApiProperty()
  priorityId!: number;

  @ApiPropertyOptional({ nullable: true })
  clientId!: string | null;

  @ApiProperty()
  clientName!: string;

  @ApiProperty()
  personType!: string;

  @ApiProperty()
  status!: string;

  @ApiPropertyOptional()
  statusLabel?: string;

  @ApiProperty()
  creationDate!: string;

  @ApiPropertyOptional({ nullable: true })
  assignationDate!: string | null;

  @ApiPropertyOptional({ nullable: true })
  fieldStartDate?: string | null;

  @ApiPropertyOptional({ nullable: true })
  completionDate!: string | null;

  @ApiPropertyOptional()
  createdAt?: string;

  @ApiPropertyOptional()
  updatedAt?: string;

  @ApiPropertyOptional({ nullable: true })
  description!: string | null;

  @ApiPropertyOptional({ nullable: true })
  finalizationDescription?: string | null;

  @ApiProperty()
  location!: string;

  @ApiPropertyOptional({ nullable: true })
  locationDetails?: string | null;

  @ApiPropertyOptional({ nullable: true })
  cadastralKey!: string | null;

  @ApiPropertyOptional({ nullable: true })
  coordinates!: string | null;

  @ApiPropertyOptional()
  escalatedToSupervisor?: boolean;

  @ApiPropertyOptional({ nullable: true })
  escalationReason?: string | null;

  @ApiPropertyOptional()
  slaHours?: number;

  @ApiPropertyOptional()
  slaRemainingHours?: number;

  @ApiPropertyOptional()
  slaExpired?: boolean;

  @ApiPropertyOptional({ nullable: true })
  parentOrderId?: string | null;

  @ApiProperty()
  createdUserId!: string;

  @ApiPropertyOptional({ nullable: true })
  assignedUserId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  assignedUsername!: string | null;

  @ApiPropertyOptional({ nullable: true })
  assignedNames!: string | null;

  @ApiPropertyOptional({ nullable: true })
  completedUserId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  completedUsername!: string | null;

  @ApiPropertyOptional({ nullable: true })
  completedNames!: string | null;

  @ApiPropertyOptional({ nullable: true, type: Object })
  metadata!: Record<string, any> | null;

  @ApiProperty()
  isDeleted!: boolean;

  @ApiPropertyOptional()
  departmentId?: number;

  @ApiPropertyOptional()
  departmentName?: string;

  @ApiPropertyOptional()
  priorityLevel?: string;
}
