import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  CREW_ASSIGNMENT_STATUS_CODES,
  REASSIGNMENT_REASON_CODES,
  CrewAssignmentStatusCode,
  ReassignmentReasonCode,
} from '../../enums/crew.enums';

export class AssignCrewToOrderGatewayRequest {
  @ApiProperty({ example: '7f2c1f1c-1f4f-4e17-8e2d-fc21f4d4e123' })
  @IsUUID()
  workOrderId!: string;

  @ApiProperty({ example: 'f5a6b7c8-d9e0-4b1c-2d3e-4f5a6b7c8d9e' })
  @IsUUID()
  crewId!: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isPrimaryCrew?: boolean;

  @ApiPropertyOptional({ example: '2026-12-27T09:00:00Z', nullable: true })
  @IsOptional()
  @IsString()
  scheduledStartAt?: string | null;

  @ApiPropertyOptional({ example: '2026-12-27T11:00:00Z', nullable: true })
  @IsOptional()
  @IsString()
  scheduledEndAt?: string | null;

  @ApiPropertyOptional({
    enum: Object.values(REASSIGNMENT_REASON_CODES),
    nullable: true,
  })
  @IsOptional()
  @IsIn(Object.values(REASSIGNMENT_REASON_CODES))
  reassignmentReasonCode?: ReassignmentReasonCode | null;

  @ApiPropertyOptional({
    example: 'Despacho prioritario por rotura de matriz',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  observations?: string | null;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  enforceScheduleConflictCheck?: boolean;
}

export class UnassignCrewFromOrderGatewayRequest {
  @ApiProperty({ example: '7f2c1f1c-1f4f-4e17-8e2d-fc21f4d4e123' })
  @IsUUID()
  workOrderId!: string;

  @ApiProperty({ example: 'f5a6b7c8-d9e0-4b1c-2d3e-4f5a6b7c8d9e' })
  @IsUUID()
  crewId!: string;

  @ApiPropertyOptional({
    enum: Object.values(REASSIGNMENT_REASON_CODES),
    nullable: true,
  })
  @IsOptional()
  @IsIn(Object.values(REASSIGNMENT_REASON_CODES))
  reassignmentReasonCode?: ReassignmentReasonCode | null;

  @ApiPropertyOptional({
    example: 'Reasignación por emergencia en otro sector',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  observations?: string | null;
}

export class UpdateCrewAssignmentStatusGatewayRequest {
  @ApiProperty({
    enum: Object.values(CREW_ASSIGNMENT_STATUS_CODES),
    example: CREW_ASSIGNMENT_STATUS_CODES.EN_CAMINO,
  })
  @IsIn(Object.values(CREW_ASSIGNMENT_STATUS_CODES))
  statusCode!: CrewAssignmentStatusCode;

  @ApiPropertyOptional({
    example: 'Cuadrilla saliendo desde bodega central',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  observations?: string | null;
}

export class CheckCrewScheduleConflictGatewayRequest {
  @ApiProperty({ example: '2026-12-27T09:00:00Z' })
  @IsString()
  startAt!: string;

  @ApiProperty({ example: '2026-12-27T11:00:00Z' })
  @IsString()
  endAt!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  excludeWorkOrderId?: string | null;
}
