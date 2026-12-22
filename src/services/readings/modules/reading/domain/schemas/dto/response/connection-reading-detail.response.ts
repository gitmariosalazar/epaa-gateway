import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ConceptDetailResponse } from './reading-basic.response';

export class ReadingLocationResponse {
  @ApiProperty({
    example: 0.3303998,
    description: 'Latitud de captura de la lectura',
  })
  lat!: number;

  @ApiProperty({
    example: -78.2187507,
    description: 'Longitud de captura de la lectura',
  })
  lng!: number;
}

export class ReadingUserResponse {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Identificador UUID del usuario',
  })
  userId!: string;

  @ApiProperty({
    example: 'jdoe',
    description: 'Nombre de usuario',
  })
  username!: string;

  @ApiProperty({
    example: 'Juan Pérez',
    description: 'Nombre completo del empleado o usuario',
  })
  fullName!: string;
}

export class ReadingUpdaterResponse extends ReadingUserResponse {
  @ApiPropertyOptional({
    example: '2026-06-15T14:32:00.000Z',
    nullable: true,
    type: String,
    description: 'Fecha y hora en que el usuario actualizó la lectura',
  })
  updatedAt!: string | Date | null;
}

export class ReadingPhotoResponse {
  @ApiProperty({
    example: 42,
    description: 'Identificador de la fotografía de la lectura',
  })
  photoId!: number;

  @ApiProperty({
    example: '/images/readings/14-293-2026-06.jpg',
    description: 'URL o ruta de la imagen',
  })
  url!: string;

  @ApiPropertyOptional({
    example: 'Foto del medidor al momento de la lectura',
    nullable: true,
    type: String,
    description: 'Descripción u observación asociada a la fotografía',
  })
  description!: string | null;

  @ApiPropertyOptional({
    example: '2026-06-15T10:15:00.000Z',
    nullable: true,
    type: String,
    description: 'Fecha de registro de la fotografía',
  })
  createdAt!: string | Date | null;
}

export class ReadingObservationResponse {
  @ApiProperty({
    example: 7,
    description: 'Identificador de la observación',
  })
  observationId!: number;

  @ApiProperty({
    example: 'Medidor empañado',
    description: 'Título de la observación',
  })
  title!: string;

  @ApiPropertyOptional({
    example: 'Se dificulta lectura directa del visor por condensación',
    nullable: true,
    type: String,
    description: 'Detalle de la observación',
  })
  description!: string | null;

  @ApiPropertyOptional({
    example: '2026-06-15T10:16:00.000Z',
    nullable: true,
    type: String,
    description: 'Fecha de creación de la observación',
  })
  createdAt!: string | Date | null;
}

export class ReadingConceptDetailResponse implements ConceptDetailResponse {
  @ApiProperty({
    example: 'AGUA',
    description: 'Código del concepto de cobro',
  })
  code!: string;

  @ApiProperty({
    example: 'Servicio de Agua Potable',
    description: 'Nombre del concepto de cobro',
  })
  name!: string;

  @ApiProperty({
    example: 1,
    description: 'Orden de presentación del concepto',
  })
  order!: number;

  @ApiProperty({
    example: 12.5,
    description: 'Valor monetario calculado del concepto',
  })
  amount!: number;

  @ApiProperty({
    example: 'base + (consumo - limite) * adicional',
    description: 'Fórmula aplicada para el cálculo del concepto',
  })
  formula!: string;

  @ApiProperty({
    example: 1,
    description: 'Identificador del concepto de cobro',
  })
  conceptId!: number;

  @ApiProperty({
    example: 'Consumo mensual de agua potable',
    description: 'Descripción del concepto de cobro',
  })
  description!: string;

  @ApiPropertyOptional({
    example: 0,
    nullable: true,
    description: 'Valor por defecto configurado para el concepto',
  })
  defaultValue!: any;

  @ApiProperty({
    example: 'PLIEGO-2026-V1',
    description: 'Versión del pliego tarifario aplicada',
  })
  tariffVersion!: string;

  @ApiProperty({
    example: 12.5,
    description: 'Base de cálculo utilizada para el concepto',
  })
  calculationBase!: number;

  @ApiProperty({
    example: 'TARIFA',
    description: 'Tipo de cálculo del concepto',
  })
  calculationType!: string;

  @ApiProperty({
    example: true,
    description: 'Indica si el concepto corresponde a un servicio de la empresa',
  })
  isCompanyService!: boolean;

  @ApiPropertyOptional({
    example: 0.35,
    nullable: true,
    type: Number,
    description: 'Porcentaje aplicado sobre la base de cálculo',
  })
  percentageApplied!: number | null;
}

export class ConnectionReadingDetailResponse {
  @ApiProperty({ example: 10542, description: 'Identificador de la lectura' })
  readingId!: number;

  @ApiProperty({
    example: '14-293',
    description: 'Clave catastral / identificador de la acometida',
  })
  connectionId!: string;

  @ApiPropertyOptional({
    example: 'Av. Principal y Calle 2',
    nullable: true,
    type: String,
    description: 'Dirección de la acometida',
  })
  address!: string | null;

  @ApiPropertyOptional({
    example: 'LEC-202606-14293',
    nullable: true,
    type: String,
    description: 'Código de la lectura',
  })
  readingCode!: string | null;

  @ApiPropertyOptional({
    example: '1002345678',
    nullable: true,
    type: String,
    description: 'Cédula o RUC del cliente',
  })
  cardId!: string | null;

  @ApiPropertyOptional({
    example: 'MARÍA GÓMEZ',
    nullable: true,
    type: String,
    description: 'Nombre completo o razón social del cliente',
  })
  clientName!: string | null;

  @ApiPropertyOptional({
    example: 'MED-998877',
    nullable: true,
    type: String,
    description: 'Número de medidor de la acometida',
  })
  meterNumber!: string | null;

  @ApiProperty({ example: 2026, description: 'Año de la lectura' })
  readingYear!: number;

  @ApiProperty({ example: 'JUNIO', description: 'Nombre del mes de lectura' })
  readingMonthName!: string;

  @ApiProperty({
    example: '2026-06',
    description: 'Mes de lectura en formato YYYY-MM',
  })
  readingMonth!: string;

  @ApiProperty({
    example: '2026-06-15T00:00:00.000Z',
    type: String,
    description: 'Fecha de toma de la lectura',
  })
  readingDate!: string | Date;

  @ApiPropertyOptional({
    example: '10:15:30',
    nullable: true,
    type: String,
    description: 'Hora de toma de la lectura',
  })
  readingTime!: string | null;

  @ApiProperty({ example: 120, description: 'Lectura anterior (m3)' })
  previousReading!: number;

  @ApiProperty({ example: 138, description: 'Lectura actual (m3)' })
  currentReading!: number;

  @ApiProperty({ example: 18, description: 'Consumo calculado (m3)' })
  consumption!: number;

  @ApiPropertyOptional({
    example: 'NORMAL',
    nullable: true,
    type: String,
    description: 'Novedad registrada en la lectura',
  })
  observation!: string | null;

  @ApiProperty({ example: 14.75, description: 'Valor económico de la lectura' })
  readingValue!: number;

  @ApiPropertyOptional({
    type: ReadingLocationResponse,
    nullable: true,
    description: 'Coordenadas geográficas donde se capturó la lectura',
  })
  locationReading!: ReadingLocationResponse | null;

  @ApiPropertyOptional({
    type: ReadingUserResponse,
    nullable: true,
    description: 'Usuario que creó la lectura',
  })
  createdBy!: ReadingUserResponse | null;

  @ApiProperty({
    type: [ReadingUpdaterResponse],
    description: 'Usuarios que realizaron actualizaciones sobre la lectura',
  })
  updatedBy!: ReadingUpdaterResponse[];

  @ApiProperty({
    type: [ReadingPhotoResponse],
    description: 'Fotografías asociadas a la lectura',
  })
  photos!: ReadingPhotoResponse[];

  @ApiProperty({
    type: [ReadingObservationResponse],
    description: 'Observaciones detalladas vinculadas a la lectura',
  })
  observations!: ReadingObservationResponse[];

  @ApiPropertyOptional({
    type: [ReadingConceptDetailResponse],
    nullable: true,
    description: 'Detalles de los conceptos asociados a la lectura',
  })
  conceptDetails!: ReadingConceptDetailResponse[] | null;
}

export class ConnectionReadingDetailHistoryApiResponse {
  @ApiProperty({ example: 200, description: 'HTTP status code' })
  status_code!: number;

  @ApiProperty({
    example: '2026-06-15T15:00:00.000Z',
    description: 'Timestamp de la respuesta',
  })
  time!: Date;

  @ApiProperty({
    example: [
      'Connection reading detail history for cadastral key 14-293 (2026-01 to 2026-06) retrieved successfully!',
    ],
    type: [String],
    description: 'Mensajes descriptivos de la operación',
  })
  message!: string[];

  @ApiProperty({
    example:
      '/Readings/get-connection-reading-detail-history?cadastralKey=14-293&fromMonth=2026-01&toMonth=2026-06',
    description: 'URL de la solicitud',
  })
  url!: string;

  @ApiProperty({
    example: 6,
    description: 'Total de lecturas retornadas en el rango',
  })
  totalCount!: number;

  @ApiProperty({
    type: [ConnectionReadingDetailResponse],
    description: 'Listado detallado del historial de lecturas de la acometida',
  })
  data!: ConnectionReadingDetailResponse[];
}
