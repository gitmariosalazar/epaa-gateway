import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateWorkOrderFromIncidentRequest {
  @ApiProperty({
    example: 'RPT-EPAA-000001',
    description: 'Incident code to generate the work order from',
  })
  @IsString()
  incidentCode!: string;

  @ApiProperty({
    example: '1c099719-74d1-419b-a3d8-5b4fc8be2c9e',
    required: false,
    description:
      'Optional UUID of the supervisor or operational technician to assign immediately',
  })
  @IsOptional()
  @IsString()
  userIdAssignee?: string | null;

  @ApiProperty({
    example: '062908222; 0994013992',
    required: false,
    description: 'Additional contact phone numbers to display on the work order',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  telefonos?: string | null;

  @ApiProperty({
    example: 'ATUNTAQUI',
    required: false,
    description: 'Parish name (Parroquia)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  parroquia?: string | null;

  @ApiProperty({
    example: 'SAN LUIS',
    required: false,
    description: 'Neighborhood / sector name (Barrio)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  barrio?: string | null;

  @ApiProperty({
    example: 'CALLE',
    required: false,
    description: 'Street type (Tipo calle: Calle, Avenida, Pasaje, etc.)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  tipoCalle?: string | null;

  @ApiProperty({
    example: 'BOLÍVAR',
    required: false,
    description: 'Main street (Calle principal)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  callePrincipal?: string | null;

  @ApiProperty({
    example: 'GERMÁN MARTÍNEZ',
    required: false,
    description: 'Secondary / cross street (Calle secundaria)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  calleSecundaria?: string | null;

  @ApiProperty({
    example: 'Frente a la iglesia central, casa de dos pisos color crema',
    required: false,
    description: 'Location reference (Referencia) saved in ubicacion_detalles and metadata',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  referencia?: string | null;

  @ApiProperty({
    example: 'Llevar llave de paso de 1/2 pulgada y confirmar con vecino de la esquina',
    required: false,
    description: 'Initial operational observation printed on the work order and logged in timeline',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacion?: string | null;

  @ApiProperty({
    example: 'Fuga de agua en la calle Cornelio Velasco',
    required: false,
    description: 'Optional refined work description to print on the work order',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcionTrabajo?: string | null;

  @ApiProperty({
    example: 'JOSE LUIS POMASQUI MONTALVO',
    required: false,
    description: 'Optional customer/requester name when no connection is linked',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  nombreCliente?: string | null;

  @ApiProperty({
    example: '1000889152',
    required: false,
    description: 'Optional customer/requester ID card or RUC when no connection is linked',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  cedulaCliente?: string | null;

  @ApiProperty({
    example: '4-17',
    required: false,
    description: 'Optional sector-account reference',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  sectorCuenta?: string | null;
}
