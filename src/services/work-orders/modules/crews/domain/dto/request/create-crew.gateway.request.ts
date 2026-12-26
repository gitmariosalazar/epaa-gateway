import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  CREW_RESOURCE_OPERATIONAL_STATUSES,
  CREW_RESOURCE_TYPES,
  CREW_SHIFT_CODES,
  CREW_STATUS_CODES,
  CREW_TYPE_CODES,
  CrewResourceOperationalStatus,
  CrewResourceType,
  CrewShiftCode,
  CrewStatusCode,
  CrewTypeCode,
} from '../../enums/crew.enums';

export class CrewInitialMemberGatewayDto {
  @ApiProperty({
    example: 'e3400d18-86e1-4eee-9a8b-3e7eaf812a95',
    description: 'Worker UUID',
  })
  @IsUUID()
  workerId!: string;

  @ApiProperty({ example: 1, description: 'Worker role ID in the crew' })
  @IsInt()
  @Min(1)
  roleId!: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isLeader?: boolean;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isTitular?: boolean;
}

export class CrewSpecialtyGatewayDto {
  @ApiProperty({ example: 2, description: 'Work type ID' })
  @IsInt()
  @Min(1)
  workTypeId!: number;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  priorityLevel?: number;
}

export class CrewZoneGatewayDto {
  @ApiPropertyOptional({ example: 1, nullable: true })
  @IsOptional()
  @IsInt()
  zoneId?: number | null;

  @ApiPropertyOptional({ example: 4, nullable: true })
  @IsOptional()
  @IsInt()
  hydrometricSectorId?: number | null;

  @ApiPropertyOptional({ example: true, default: false })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class CrewResourceGatewayDto {
  @ApiProperty({
    enum: Object.values(CREW_RESOURCE_TYPES),
    example: CREW_RESOURCE_TYPES.VEHICULO,
  })
  @IsIn(Object.values(CREW_RESOURCE_TYPES))
  resourceType!: CrewResourceType;

  @ApiPropertyOptional({ example: 'VEH-014', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  assetCode?: string | null;

  @ApiProperty({ example: 'Camioneta Toyota Hilux 4x4' })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ example: 'Doble cabina equipada', nullable: true })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @ApiPropertyOptional({
    enum: Object.values(CREW_RESOURCE_OPERATIONAL_STATUSES),
    default: CREW_RESOURCE_OPERATIONAL_STATUSES.OPERATIVO,
  })
  @IsOptional()
  @IsIn(Object.values(CREW_RESOURCE_OPERATIONAL_STATUSES))
  operationalStatus?: CrewResourceOperationalStatus;
}

export class CreateCrewGatewayRequest {
  @ApiPropertyOptional({ example: 'CUAD-EM-01', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  code?: string | null;

  @ApiProperty({ example: 'Cuadrilla Emergencias Norte 01' })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({
    example: 'Atención rápida de fugas y roturas principales',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiProperty({
    enum: Object.values(CREW_TYPE_CODES),
    example: CREW_TYPE_CODES.EMERGENCIA,
  })
  @IsIn(Object.values(CREW_TYPE_CODES))
  crewTypeCode!: CrewTypeCode;

  @ApiProperty({ example: 1, description: 'Department ID' })
  @IsInt()
  @Min(1)
  departmentId!: number;

  @ApiPropertyOptional({
    enum: Object.values(CREW_STATUS_CODES),
    default: CREW_STATUS_CODES.DISPONIBLE,
  })
  @IsOptional()
  @IsIn(Object.values(CREW_STATUS_CODES))
  statusCode?: CrewStatusCode;

  @ApiPropertyOptional({
    enum: Object.values(CREW_SHIFT_CODES),
    default: CREW_SHIFT_CODES.DIURNO,
  })
  @IsOptional()
  @IsIn(Object.values(CREW_SHIFT_CODES))
  shiftCode?: CrewShiftCode;

  @ApiPropertyOptional({
    example: 'e3400d18-86e1-4eee-9a8b-3e7eaf812a95',
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  supervisorId?: string | null;

  @ApiPropertyOptional({ example: 4, default: 3 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxWorkOrdersCapacity?: number;

  @ApiPropertyOptional({ example: 2, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minMembers?: number;

  @ApiPropertyOptional({ example: 6, default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxMembers?: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isTemporary?: boolean;

  @ApiPropertyOptional({ example: '2026-01-01', nullable: true })
  @IsOptional()
  @IsString()
  validFrom?: string | null;

  @ApiPropertyOptional({ example: '2026-12-31', nullable: true })
  @IsOptional()
  @IsString()
  validUntil?: string | null;

  @ApiPropertyOptional({ example: 'IAA-4821', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  vehiclePlate?: string | null;

  @ApiPropertyOptional({ example: 'Camioneta Hilux Blanca', nullable: true })
  @IsOptional()
  @IsString()
  vehicleDescription?: string | null;

  @ApiPropertyOptional({ example: 'CH-04 156.400 MHz', nullable: true })
  @IsOptional()
  @IsString()
  radioFrequency?: string | null;

  @ApiPropertyOptional({ example: '0991234567', nullable: true })
  @IsOptional()
  @IsString()
  contactPhone?: string | null;

  @ApiPropertyOptional({ example: '#2563EB', nullable: true })
  @IsOptional()
  @IsString()
  colorHex?: string | null;

  @ApiPropertyOptional({ example: 0.3517, nullable: true })
  @IsOptional()
  @IsNumber()
  latitude?: number | null;

  @ApiPropertyOptional({ example: -78.1223, nullable: true })
  @IsOptional()
  @IsNumber()
  longitude?: number | null;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({ type: () => [CrewInitialMemberGatewayDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrewInitialMemberGatewayDto)
  members?: CrewInitialMemberGatewayDto[];

  @ApiPropertyOptional({ type: () => [CrewSpecialtyGatewayDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrewSpecialtyGatewayDto)
  specialties?: CrewSpecialtyGatewayDto[];

  @ApiPropertyOptional({ type: () => [CrewZoneGatewayDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrewZoneGatewayDto)
  zones?: CrewZoneGatewayDto[];

  @ApiPropertyOptional({ type: () => [CrewResourceGatewayDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrewResourceGatewayDto)
  resources?: CrewResourceGatewayDto[];
}
