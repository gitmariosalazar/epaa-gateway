import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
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
  CREW_UNAVAILABILITY_TYPES,
  CrewResourceOperationalStatus,
  CrewResourceType,
  CrewUnavailabilityType,
} from '../../enums/crew.enums';
import {
  CrewSpecialtyGatewayDto,
  CrewZoneGatewayDto,
} from './create-crew.gateway.request';

export class AddCrewMemberGatewayRequest {
  @ApiProperty({ example: 'e3400d18-86e1-4eee-9a8b-3e7eaf812a95' })
  @IsUUID()
  workerId!: string;

  @ApiProperty({ example: 1 })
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

export class RemoveCrewMemberQueryGatewayRequest {
  @ApiPropertyOptional({
    example: 'Cambio de cuadrilla por rotación mensual',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  exitReason?: string | null;
}

export class SyncCrewSpecialtiesGatewayRequest {
  @ApiProperty({ type: () => [CrewSpecialtyGatewayDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrewSpecialtyGatewayDto)
  specialties!: CrewSpecialtyGatewayDto[];
}

export class SyncCrewZonesGatewayRequest {
  @ApiProperty({ type: () => [CrewZoneGatewayDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrewZoneGatewayDto)
  zones!: CrewZoneGatewayDto[];
}

export class AddCrewResourceGatewayRequest {
  @ApiProperty({
    enum: Object.values(CREW_RESOURCE_TYPES),
    example: CREW_RESOURCE_TYPES.HERRAMIENTA,
  })
  @IsIn(Object.values(CREW_RESOURCE_TYPES))
  resourceType!: CrewResourceType;

  @ApiPropertyOptional({ example: 'HER-088', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  assetCode?: string | null;

  @ApiProperty({ example: 'Bomba sumergible 3HP' })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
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

export class CreateCrewUnavailabilityGatewayRequest {
  @ApiProperty({
    enum: Object.values(CREW_UNAVAILABILITY_TYPES),
    example: CREW_UNAVAILABILITY_TYPES.MANTENIMIENTO_VEHICULO,
  })
  @IsIn(Object.values(CREW_UNAVAILABILITY_TYPES))
  unavailabilityType!: CrewUnavailabilityType;

  @ApiProperty({ example: '2026-12-27T08:00:00Z' })
  @IsString()
  startAt!: string;

  @ApiProperty({ example: '2026-12-27T12:00:00Z' })
  @IsString()
  endAt!: string;

  @ApiProperty({ example: 'Mantenimiento preventivo de unidad móvil' })
  @IsString()
  reason!: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  blocksDispatch?: boolean;
}
