import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { OptionalNullableBooleanTransform } from './dto-transforms';

export class ApproveInspectionReportRequest {
  @ApiProperty({
    description: 'UUID del informe de inspección a dictaminar',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  @IsNotEmpty()
  reportId!: string;

  @ApiProperty({
    description: 'Dictamen: true para aprobar, false para rechazar',
    example: true,
  })
  @OptionalNullableBooleanTransform()
  @IsBoolean()
  approved!: boolean;

  @ApiPropertyOptional({
    description: 'Motivo de rechazo (requerido cuando approved = false)',
    example: 'No existe cobertura de colector en el sector.',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  rejectionReason?: string | null;

  @ApiProperty({
    description: 'UUID del aprobador técnico',
    example: '550e8400-e29b-41d4-a716-446655440009',
  })
  @IsString()
  @IsNotEmpty()
  approverId!: string;
}
