import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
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
} from 'class-validator';
import {
  CREW_SHIFT_CODES,
  CREW_STATUS_CODES,
  CREW_TYPE_CODES,
  CrewShiftCode,
  CrewStatusCode,
  CrewTypeCode,
} from '../../enums/crew.enums';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') return true;
  if (normalized === 'false' || normalized === '0') return false;
  return undefined;
}

export class UpdateCrewGatewayRequest {
  @ApiPropertyOptional({ example: 'Cuadrilla Emergencias Norte 01' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ enum: Object.values(CREW_TYPE_CODES) })
  @IsOptional()
  @IsIn(Object.values(CREW_TYPE_CODES))
  crewTypeCode?: CrewTypeCode;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  departmentId?: number;

  @ApiPropertyOptional({ enum: Object.values(CREW_SHIFT_CODES) })
  @IsOptional()
  @IsIn(Object.values(CREW_SHIFT_CODES))
  shiftCode?: CrewShiftCode;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  supervisorId?: string | null;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxWorkOrdersCapacity?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minMembers?: number;

  @ApiPropertyOptional({ example: 6 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxMembers?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isTemporary?: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  validFrom?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  validUntil?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  vehiclePlate?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  vehicleDescription?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  radioFrequency?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  contactPhone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  colorHex?: string | null;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  expectedVersion?: number;
}

export class UpdateCrewStatusGatewayRequest {
  @ApiProperty({
    enum: Object.values(CREW_STATUS_CODES),
    example: CREW_STATUS_CODES.EN_CAMPO,
  })
  @IsIn(Object.values(CREW_STATUS_CODES))
  statusCode!: CrewStatusCode;

  @ApiPropertyOptional({
    example: 'Salida a emergencia de fuga principal',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  reason?: string | null;
}

export class UpdateCrewLocationGatewayRequest {
  @ApiProperty({ example: 0.3517 })
  @IsNumber()
  latitude!: number;

  @ApiProperty({ example: -78.1223 })
  @IsNumber()
  longitude!: number;
}

export class FindCrewsQueryGatewayRequest {
  @ApiPropertyOptional({ description: 'Search by code, name, or vehicle plate' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  departmentId?: number;

  @ApiPropertyOptional({ enum: Object.values(CREW_TYPE_CODES) })
  @IsOptional()
  @IsIn(Object.values(CREW_TYPE_CODES))
  crewTypeCode?: CrewTypeCode;

  @ApiPropertyOptional({ enum: Object.values(CREW_STATUS_CODES) })
  @IsOptional()
  @IsIn(Object.values(CREW_STATUS_CODES))
  statusCode?: CrewStatusCode;

  @ApiPropertyOptional({ enum: Object.values(CREW_SHIFT_CODES) })
  @IsOptional()
  @IsIn(Object.values(CREW_SHIFT_CODES))
  shiftCode?: CrewShiftCode;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyAvailable?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  onlyActive?: boolean;

  @ApiPropertyOptional({ type: Number, default: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({ type: Number, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;
}
