import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BenefitRequirementGatewayResponse {
  @ApiProperty() requirementId!: string;
  @ApiProperty() requestTypeId!: number;
  @ApiProperty({ enum: ['TERCERA_EDAD', 'DISCAPACIDAD'] })
  benefitType!: 'TERCERA_EDAD' | 'DISCAPACIDAD';
  @ApiProperty() documentTypeId!: number;
  @ApiProperty() documentTypeCode!: string;
  @ApiProperty() documentTypeName!: string;
  @ApiProperty() description!: string;
  @ApiProperty() requirementType!: string;
  @ApiProperty() isMandatory!: boolean;
  @ApiProperty() cost!: number;
  @ApiPropertyOptional({ nullable: true }) note!: string | null;
  @ApiProperty() order!: number;
  @ApiProperty({ type: [String] }) allowedExtensions!: string[];
  @ApiProperty() maxSizeMb!: number;
}

export class BenefitDocumentGatewayResponse {
  @ApiProperty() documentId!: string;
  @ApiProperty() documentTypeId!: number;
  @ApiProperty() documentTypeCode!: string;
  @ApiProperty() documentTypeName!: string;
  @ApiProperty() originalName!: string;
  @ApiProperty() storagePath!: string;
  @ApiProperty() mimeType!: string;
  @ApiProperty() fileSizeBytes!: number;
  @ApiProperty() fileHashSha256!: string;
  @ApiProperty() status!: string;
  @ApiPropertyOptional({ nullable: true }) rejectionReason!: string | null;
  @ApiPropertyOptional({ nullable: true }) validatedBy!: string | null;
  @ApiPropertyOptional({ nullable: true }) validatedAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) replacedDocumentId!: string | null;
  @ApiProperty() createdAt!: string;
}

export class BenefitRecordGatewayResponse {
  @ApiProperty() benefitId!: string;
  @ApiProperty() connectionId!: string;
  @ApiProperty() clientId!: string;
  @ApiProperty() clientName!: string;
  @ApiProperty() benefitTypeId!: number;
  @ApiProperty({ enum: ['TERCERA_EDAD', 'DISCAPACIDAD'] })
  benefitTypeCode!: 'TERCERA_EDAD' | 'DISCAPACIDAD';
  @ApiProperty() benefitTypeName!: string;
  @ApiProperty() chargeConceptId!: number;
  @ApiProperty() benefitGroup!: string;
  @ApiProperty() isAccumulable!: boolean;
  @ApiPropertyOptional({ nullable: true }) resolutionNumber!: string | null;
  @ApiPropertyOptional({ nullable: true }) conadisCard!: string | null;
  @ApiPropertyOptional({ nullable: true }) disabilityPercentage!: number | null;
  @ApiProperty() startDate!: string;
  @ApiPropertyOptional({ nullable: true }) expirationDate!: string | null;
  @ApiPropertyOptional({ nullable: true }) endDate!: string | null;
  @ApiPropertyOptional({ nullable: true }) terminationReason!: string | null;
  @ApiProperty() status!: string;
  @ApiPropertyOptional({ nullable: true }) requestId!: string | null;
  @ApiPropertyOptional({ nullable: true }) requestNumber!: string | null;
  @ApiPropertyOptional({ nullable: true }) supportDocumentId!: string | null;
  @ApiPropertyOptional({ nullable: true }) supportDocumentName!: string | null;
  @ApiPropertyOptional({ nullable: true })
  supportDocumentStoragePath!: string | null;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
}

export class PaginatedBenefitRecordsGatewayResponse {
  @ApiProperty({ type: [BenefitRecordGatewayResponse] })
  items!: BenefitRecordGatewayResponse[];
  @ApiProperty() total!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() offset!: number;
}

export class BenefitConnectionStatusGatewayResponse {
  @ApiProperty() connectionId!: string;
  @ApiProperty() cadastralKey!: string;
  @ApiPropertyOptional({ nullable: true }) propertyCadastralKey!: string | null;
  @ApiProperty() sector!: number;
  @ApiProperty() account!: number;
  @ApiPropertyOptional({ nullable: true }) meterNumber!: string | null;
  @ApiPropertyOptional({ nullable: true }) address!: string | null;
  @ApiProperty() clientId!: string;
  @ApiProperty() clientName!: string;
  @ApiProperty() currentStateId!: number;
  @ApiProperty() currentStateName!: string;
  @ApiProperty() isServiceActive!: boolean;
  @ApiPropertyOptional({ type: BenefitRecordGatewayResponse, nullable: true })
  activeBenefit!: BenefitRecordGatewayResponse | null;
  @ApiPropertyOptional({ type: BenefitRecordGatewayResponse, nullable: true })
  clientActiveBenefitOtherConnection!: BenefitRecordGatewayResponse | null;
  @ApiPropertyOptional({ nullable: true }) activeRequestNumber!: string | null;
  @ApiProperty() canApplyTerceraEdad!: boolean;
  @ApiProperty() canApplyDiscapacidad!: boolean;
}

export class BenefitRequestGatewayResponse {
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() requestTypeId!: number;
  @ApiProperty({ enum: ['TERCERA_EDAD', 'DISCAPACIDAD'] })
  benefitType!: 'TERCERA_EDAD' | 'DISCAPACIDAD';
  @ApiPropertyOptional({ nullable: true }) connectionId!: string | null;
  @ApiProperty() clientId!: string;
  @ApiPropertyOptional({ nullable: true }) clientName!: string | null;
  @ApiProperty() personType!: string;
  @ApiProperty() status!: string;
  @ApiProperty() channel!: string;
  @ApiProperty() address!: string;
  @ApiPropertyOptional({ nullable: true }) cadastralKey!: string | null;
  @ApiPropertyOptional({ nullable: true }) analystId!: string | null;
  @ApiPropertyOptional({ nullable: true }) rejectionReason!: string | null;
  @ApiPropertyOptional({ nullable: true }) conadisCard!: string | null;
  @ApiPropertyOptional({ nullable: true }) disabilityPercentage!: number | null;
  @ApiPropertyOptional({ nullable: true }) expirationDate!: string | null;
  @ApiPropertyOptional({ nullable: true }) observation!: string | null;
  @ApiProperty() additionalData!: Record<string, unknown>;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
  @ApiProperty({ type: [BenefitDocumentGatewayResponse] })
  documents!: BenefitDocumentGatewayResponse[];
  @ApiProperty() statusHistory!: Array<{
    historyId: string;
    previousStatus: string | null;
    newStatus: string;
    actionUserId: string | null;
    comment: string | null;
    changedAt: string;
  }>;
  @ApiProperty() stepper!: Array<{
    stepOrder: number;
    statusCode: string;
    label: string;
    description: string | null;
    isInitial: boolean;
    isTerminal: boolean;
    color: string | null;
    icon: string | null;
  }>;
  @ApiPropertyOptional({ type: BenefitRecordGatewayResponse, nullable: true })
  appliedBenefit!: BenefitRecordGatewayResponse | null;
}

export class PaginatedBenefitRequestsGatewayResponse {
  @ApiProperty({ type: [BenefitRequestGatewayResponse] })
  items!: BenefitRequestGatewayResponse[];
  @ApiProperty() total!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() offset!: number;
}

export class SubmitBenefitGatewayResponse {
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() requestTypeId!: number;
  @ApiProperty() connectionId!: string;
  @ApiProperty() clientId!: string;
  @ApiProperty({ enum: ['TERCERA_EDAD', 'DISCAPACIDAD'] })
  benefitType!: 'TERCERA_EDAD' | 'DISCAPACIDAD';
  @ApiProperty() status!: string;
  @ApiPropertyOptional({ nullable: true }) analystId!: string | null;
  @ApiProperty() linkedDocumentsCount!: number;
}

export class ValidateBenefitDocumentsGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() statusTransitioned!: boolean;
  @ApiProperty() approvedCount!: number;
  @ApiProperty() rejectedCount!: number;
  @ApiProperty() pendingCount!: number;
  @ApiProperty() validatedDocuments!: Array<{
    documentId: string;
    status: string;
    rejectionReason: string | null;
    validatedBy: string;
    validatedAt: string;
  }>;
}

export class ResubmitBenefitDocumentsGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() transitionedToSubmitted!: boolean;
  @ApiProperty() replacedCount!: number;
  @ApiProperty() addedCount!: number;
  @ApiProperty() remainingRejectedCount!: number;
  @ApiProperty({ type: [BenefitDocumentGatewayResponse] })
  documents!: BenefitDocumentGatewayResponse[];
}

export class AdvanceBenefitStatusGatewayResponse {
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiPropertyOptional({ nullable: true }) connectionId!: string | null;
  @ApiProperty({ enum: ['TERCERA_EDAD', 'DISCAPACIDAD'] })
  benefitType!: 'TERCERA_EDAD' | 'DISCAPACIDAD';
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() benefitApplied!: boolean;
  @ApiPropertyOptional({
    type: BenefitRecordGatewayResponse,
    nullable: true,
  })
  benefitRecord!: BenefitRecordGatewayResponse | null;
}
