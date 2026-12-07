import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

const BENEFIT_TYPES = ['TERCERA_EDAD', 'DISCAPACIDAD'] as const;
const PERSON_TYPES = ['NATURAL', 'JURIDICA'] as const;
const CHANNELS = [
  'WEB_CLIENTES',
  'VENTANILLA_PRESENCIAL',
  'APP_MOVIL',
  'OFICINA_VIRTUAL',
] as const;
const VALIDATION_DECISIONS = ['APROBADO', 'RECHAZADO'] as const;
const BENEFIT_STATUSES = [
  'DOCS_SUBMITTED',
  'DOCS_REJECTED',
  'DOCS_APPROVED',
  'SUMINISTRO_ACTIVO',
  'ANULADA',
] as const;

export class SubmitBenefitGatewayRequest {
  @ApiProperty({ example: '14-293' })
  @IsString()
  @IsNotEmpty()
  connectionId!: string;

  @ApiProperty({ enum: BENEFIT_TYPES, example: 'TERCERA_EDAD' })
  @IsString()
  @IsIn(BENEFIT_TYPES)
  benefitType!: 'TERCERA_EDAD' | 'DISCAPACIDAD';

  @ApiPropertyOptional({
    description:
      'Cédula del beneficiario (si omite, toma el titular de la acometida)',
  })
  @IsOptional()
  @IsString()
  beneficiaryClientId?: string;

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

  @ApiPropertyOptional({
    description: 'Número de Carnet CONADIS o certificado MSP (obligatorio para DISCAPACIDAD)',
    example: 'CONADIS-10-004512',
  })
  @IsOptional()
  @IsString()
  conadisCard?: string;

  @ApiPropertyOptional({
    description: 'Porcentaje de discapacidad 1-100 (obligatorio para DISCAPACIDAD)',
    example: 45,
  })
  @IsOptional()
  disabilityPercentage?: number | string;

  @ApiPropertyOptional({
    description: 'Fecha de vencimiento del carnet YYYY-MM-DD (opcional)',
    example: '2029-12-31',
  })
  @IsOptional()
  @IsString()
  expirationDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({
    example: 'CEDULA,PLANILLA_AGUA,FORMULARIO_BENEFICIO_TERCERA_EDAD',
  })
  @IsOptional()
  @IsString()
  documentTypeCodes?: string;

  @ApiPropertyOptional({ example: '1,2,26' })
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

export class BenefitDocumentDecisionGatewayItem {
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

export class ValidateBenefitDocumentsGatewayRequest {
  @ApiProperty({ type: [BenefitDocumentDecisionGatewayItem] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BenefitDocumentDecisionGatewayItem)
  decisions!: BenefitDocumentDecisionGatewayItem[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  generalComment?: string;
}

export class ResubmitBenefitDocumentsGatewayRequest {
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

export class AdvanceBenefitStatusGatewayRequest {
  @ApiProperty({ enum: BENEFIT_STATUSES })
  @IsString()
  @IsIn(BENEFIT_STATUSES)
  targetStatus!: (typeof BENEFIT_STATUSES)[number];

  @ApiProperty({ example: 'Derecho validado y beneficio activado en catastro.' })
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
  conadisCard?: string;

  @ApiPropertyOptional()
  @IsOptional()
  disabilityPercentage?: number | string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expirationDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  extraData?: Record<string, unknown>;
}

export class ExecuteDirectBenefitGatewayRequest {
  @ApiProperty({ enum: BENEFIT_TYPES, example: 'TERCERA_EDAD' })
  @IsString()
  @IsIn(BENEFIT_TYPES)
  benefitType!: 'TERCERA_EDAD' | 'DISCAPACIDAD';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  beneficiaryClientId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resolutionNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conadisCard?: string;

  @ApiPropertyOptional()
  @IsOptional()
  disabilityPercentage?: number | string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expirationDate?: string;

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
}

export class RevokeBenefitGatewayRequest {
  @ApiProperty({ example: 'CAMBIO_TITULAR' })
  @IsString()
  @IsNotEmpty()
  terminationReason!: string;
}
