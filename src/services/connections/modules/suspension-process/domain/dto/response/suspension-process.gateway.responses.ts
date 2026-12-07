import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SuspensionRequirementGatewayResponse {
  @ApiProperty() requirementId!: string;
  @ApiProperty() requestTypeId!: number;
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

export class SuspensionDocumentGatewayResponse {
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

export class SuspensionConnectionStatusGatewayResponse {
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
  @ApiProperty() allowsBilling!: boolean;
  @ApiProperty() allowsReading!: boolean;
  @ApiProperty() canSuspendTemporarily!: boolean;
  @ApiProperty() canSuspendDefinitively!: boolean;
  @ApiPropertyOptional({ nullable: true }) activeRequestNumber!: string | null;
}

export class SuspensionHistoryEntryGatewayResponse {
  @ApiProperty() historyId!: number;
  @ApiProperty() connectionId!: string;
  @ApiProperty() clientId!: string;
  @ApiProperty() clientName!: string;
  @ApiPropertyOptional({ nullable: true }) previousStateId!: number | null;
  @ApiPropertyOptional({ nullable: true }) previousStateName!: string | null;
  @ApiProperty() newStateId!: number;
  @ApiProperty() newStateName!: string;
  @ApiProperty({ enum: ['TEMPORAL', 'DEFINITIVA'] })
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';
  @ApiProperty() changeDate!: string;
  @ApiProperty() effectiveDate!: string;
  @ApiProperty() reason!: string;
  @ApiPropertyOptional({ nullable: true }) procedureNumber!: string | null;
  @ApiPropertyOptional({ nullable: true }) observations!: string | null;
  @ApiPropertyOptional({ nullable: true }) operatorUserId!: string | null;
  @ApiPropertyOptional({ nullable: true }) operatorUsername!: string | null;
  @ApiProperty() origin!: string;
  @ApiPropertyOptional({ nullable: true }) documentId!: string | null;
  @ApiPropertyOptional({ nullable: true }) documentName!: string | null;
  @ApiPropertyOptional({ nullable: true }) documentStoragePath!: string | null;
  @ApiPropertyOptional({ nullable: true }) documentHashSha256!: string | null;
}

export class PaginatedSuspensionHistoryGatewayResponse {
  @ApiProperty({ type: [SuspensionHistoryEntryGatewayResponse] })
  items!: SuspensionHistoryEntryGatewayResponse[];
  @ApiProperty() total!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() offset!: number;
}

export class SuspensionRequestGatewayResponse {
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() requestTypeId!: number;
  @ApiPropertyOptional({ nullable: true }) connectionId!: string | null;
  @ApiProperty() clientId!: string;
  @ApiPropertyOptional({ nullable: true }) clientName!: string | null;
  @ApiProperty() personType!: string;
  @ApiProperty({ enum: ['TEMPORAL', 'DEFINITIVA'] })
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';
  @ApiPropertyOptional({ nullable: true }) reason!: string | null;
  @ApiProperty() status!: string;
  @ApiProperty() channel!: string;
  @ApiProperty() address!: string;
  @ApiPropertyOptional({ nullable: true }) cadastralKey!: string | null;
  @ApiPropertyOptional({ nullable: true }) analystId!: string | null;
  @ApiPropertyOptional({ nullable: true }) rejectionReason!: string | null;
  @ApiProperty() additionalData!: Record<string, unknown>;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
  @ApiProperty({ type: [SuspensionDocumentGatewayResponse] })
  documents!: SuspensionDocumentGatewayResponse[];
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
}

export class PaginatedSuspensionRequestsGatewayResponse {
  @ApiProperty({ type: [SuspensionRequestGatewayResponse] })
  items!: SuspensionRequestGatewayResponse[];
  @ApiProperty() total!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() offset!: number;
}

export class SubmitSuspensionGatewayResponse {
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() connectionId!: string;
  @ApiProperty() clientId!: string;
  @ApiProperty({ enum: ['TEMPORAL', 'DEFINITIVA'] })
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';
  @ApiProperty() status!: string;
  @ApiPropertyOptional({ nullable: true }) analystId!: string | null;
  @ApiProperty() linkedDocumentsCount!: number;
}

export class ValidateSuspensionDocumentsGatewayResponse {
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

export class ResubmitSuspensionDocumentsGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() transitionedToSubmitted!: boolean;
  @ApiProperty() replacedCount!: number;
  @ApiProperty() addedCount!: number;
  @ApiProperty() remainingRejectedCount!: number;
  @ApiProperty({ type: [SuspensionDocumentGatewayResponse] })
  documents!: SuspensionDocumentGatewayResponse[];
}

export class UploadSuspensionPaymentReceiptGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() status!: string;
  @ApiPropertyOptional({ nullable: true }) paymentReference!: string | null;
  @ApiProperty() replacedPreviousReceipt!: boolean;
  @ApiProperty({ type: SuspensionDocumentGatewayResponse })
  receiptDocument!: SuspensionDocumentGatewayResponse;
  @ApiProperty({ type: [SuspensionDocumentGatewayResponse] })
  documents!: SuspensionDocumentGatewayResponse[];
}

export class ValidateSuspensionPaymentReceiptGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() paymentConfirmed!: boolean;
  @ApiProperty({ enum: ['APROBADO', 'RECHAZADO'] })
  decision!: 'APROBADO' | 'RECHAZADO';
  @ApiPropertyOptional({ nullable: true }) paymentReference!: string | null;
  @ApiPropertyOptional({ nullable: true }) rejectionReason!: string | null;
  @ApiProperty({ type: SuspensionDocumentGatewayResponse })
  receiptDocument!: SuspensionDocumentGatewayResponse;
  @ApiProperty({ type: [SuspensionDocumentGatewayResponse] })
  documents!: SuspensionDocumentGatewayResponse[];
}

export class IssueSuspensionCutOrderGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty({ enum: ['TEMPORAL', 'DEFINITIVA'] })
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';
  @ApiProperty() workOrderId!: string;
  @ApiProperty() workOrderCode!: string;
  @ApiProperty() workOrderStatus!: string;
  @ApiProperty() workTypeId!: number;
  @ApiProperty() workTypeName!: string;
  @ApiProperty() priorityId!: number;
  @ApiPropertyOptional({ nullable: true }) technicianId!: string | null;
  @ApiPropertyOptional({ nullable: true }) scheduledDate!: string | null;
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
}

export class UploadSuspensionFieldEvidenceGatewayResponse {
  @ApiProperty() success!: boolean;
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() transitionedToCompleted!: boolean;
  @ApiProperty({ type: SuspensionDocumentGatewayResponse })
  evidenceDocument!: SuspensionDocumentGatewayResponse;
  @ApiProperty({ type: [SuspensionDocumentGatewayResponse] })
  documents!: SuspensionDocumentGatewayResponse[];
}

export class AdvanceSuspensionStatusGatewayResponse {
  @ApiProperty() requestId!: string;
  @ApiProperty() requestNumber!: string;
  @ApiPropertyOptional({ nullable: true }) connectionId!: string | null;
  @ApiProperty({ enum: ['TEMPORAL', 'DEFINITIVA'] })
  suspensionType!: 'TEMPORAL' | 'DEFINITIVA';
  @ApiProperty() previousStatus!: string;
  @ApiProperty() newStatus!: string;
  @ApiProperty() suspensionApplied!: boolean;
  @ApiPropertyOptional({
    type: SuspensionHistoryEntryGatewayResponse,
    nullable: true,
  })
  suspensionRecord!: SuspensionHistoryEntryGatewayResponse | null;
}
