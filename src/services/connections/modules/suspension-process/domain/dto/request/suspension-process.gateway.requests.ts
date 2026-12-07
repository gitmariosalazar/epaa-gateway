import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

const SUSPENSION_TYPES = ['TEMPORAL', 'DEFINITIVA'] as const;
const PERSON_TYPES = ['NATURAL', 'JURIDICA'] as const;
const CHANNELS = [
  'WEB_CLIENTES',
  'VENTANILLA_PRESENCIAL',
  'APP_MOVIL',
  'OFICINA_VIRTUAL',
] as const;
const VALIDATION_DECISIONS = ['APROBADO', 'RECHAZADO'] as const;
const SUSPENSION_STATUSES = [
  'DOCS_SUBMITTED',
  'DOCS_REJECTED',
  'DOCS_APPROVED',
  'PAGO_PENDIENTE',
  'PAGO_CONFIRMADO',
  'OT_INSTALACION_EMITIDA',
  'INSTALACION_EN_PROCESO',
  'INSTALACION_COMPLETADA',
  'SUMINISTRO_ACTIVO',
  'ANULADA',
] as const;

export class SubmitSuspensionGatewayRequest {
  @ApiProperty({ example: '14-293' })
  @IsString()
  @IsNotEmpty()
  connectionId!: string;

  @ApiProperty({ enum: SUSPENSION_TYPES, example: 'TEMPORAL' })
  @IsString()
  @IsIn(SUSPENSION_TYPES)
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';

  @ApiProperty({ example: 'Viaje prolongado al exterior y predio desocupado' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ enum: PERSON_TYPES, default: 'NATURAL' })
  @IsOptional()
  @IsIn(PERSON_TYPES)
  personType?: 'NATURAL' | 'JURIDICA';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cadastralKey?: string;

  @ApiPropertyOptional({ enum: CHANNELS, default: 'WEB_CLIENTES' })
  @IsOptional()
  @IsIn(CHANNELS)
  channelCode?: (typeof CHANNELS)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({
    example: 'FORMULARIO_SUSPENSION_SERVICIO,CEDULA,PLANILLA_AGUA',
  })
  @IsOptional()
  @IsString()
  documentTypeCodes?: string;

  @ApiPropertyOptional({ example: '24,1,2' })
  @IsOptional()
  @IsString()
  documentTypeIds?: string;

  @ApiPropertyOptional()
  @IsOptional()
  existingDocumentIds?: string | string[];

  @ApiPropertyOptional()
  @IsOptional()
  additionalData?: string | Record<string, unknown>;
}

export class SuspensionDocumentDecisionGatewayItem {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  documentId!: string;

  @ApiProperty({ enum: VALIDATION_DECISIONS })
  @IsString()
  @IsIn(VALIDATION_DECISIONS)
  validationStatus!: 'APROBADO' | 'RECHAZADO';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;
}

export class ValidateSuspensionDocumentsGatewayRequest {
  @ApiProperty({ type: [SuspensionDocumentDecisionGatewayItem] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SuspensionDocumentDecisionGatewayItem)
  decisions!: SuspensionDocumentDecisionGatewayItem[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  generalComment?: string;
}

export class ResubmitSuspensionDocumentsGatewayRequest {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  replacedDocumentIds?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentTypeCodes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentTypeIds?: string;

  @ApiPropertyOptional()
  @IsOptional()
  replacements?:
    | string
    | Array<{ replacedDocumentId?: string | null; newDocumentId: string }>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;
}

export class UploadSuspensionPaymentReceiptGatewayRequest {
  @ApiPropertyOptional({ example: 'TASA-SUSP-2026-00145' })
  @IsOptional()
  @IsString()
  paymentReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentId?: string;
}

export class ValidateSuspensionPaymentReceiptGatewayRequest {
  @ApiProperty({ enum: VALIDATION_DECISIONS, example: 'APROBADO' })
  @IsString()
  @IsNotEmpty()
  @IsIn(VALIDATION_DECISIONS)
  decision!: 'APROBADO' | 'RECHAZADO';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentId?: string;
}

export class IssueSuspensionCutOrderGatewayRequest {
  @ApiPropertyOptional({
    description: 'UUID del técnico / cuadrilla responsable asignado',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  technicianId?: string | null;

  @ApiPropertyOptional({
    description: 'ID de prioridad (1=Emergencia .. 5=Baja). Default 4 (Media)',
    example: 4,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  priorityId?: number;

  @ApiPropertyOptional({
    description: 'Fecha programada para ejecución de corte o retiro (YYYY-MM-DD)',
    example: '2026-12-05',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  scheduledDate?: string | null;

  @ApiPropertyOptional({
    description: 'Instrucciones técnicas adicionales para la cuadrilla',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UploadSuspensionFieldEvidenceGatewayRequest {
  @ApiPropertyOptional({ example: 'SELLO-EPAA-8812' })
  @IsOptional()
  @IsString()
  sealNumber?: string;

  @ApiPropertyOptional({ example: 1420.5 })
  @IsOptional()
  cutoffReading?: number | string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  markFieldCompleted?: boolean | string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentId?: string;
}

export class AdvanceSuspensionStatusGatewayRequest {
  @ApiProperty({ enum: SUSPENSION_STATUSES })
  @IsString()
  @IsIn(SUSPENSION_STATUSES)
  targetStatus!: (typeof SUSPENSION_STATUSES)[number];

  @ApiProperty({ example: 'Orden de corte emitida a cuadrilla sector norte.' })
  @IsString()
  @IsNotEmpty()
  comment!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sealNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  cutoffReading?: number | string;

  @ApiPropertyOptional()
  @IsOptional()
  extraData?: Record<string, unknown>;
}

export class ExecuteDirectSuspensionGatewayRequest {
  @ApiProperty({ enum: SUSPENSION_TYPES, example: 'TEMPORAL' })
  @IsString()
  @IsIn(SUSPENSION_TYPES)
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';

  @ApiProperty({ example: 'Suspensión voluntaria aprobada por Gerencia General' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  procedureNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requestId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documentTypeCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  effectiveDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  forceFlag?: boolean;
}
