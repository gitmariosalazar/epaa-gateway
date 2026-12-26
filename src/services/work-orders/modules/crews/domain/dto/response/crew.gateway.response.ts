import {
  AssignmentMode,
  CrewAssignmentStatusCode,
  CrewResourceOperationalStatus,
  CrewResourceType,
  CrewShiftCode,
  CrewStatusCode,
  CrewTypeCode,
  CrewUnavailabilityType,
} from '../../enums/crew.enums';

export interface CrewMemberGatewayResponse {
  readonly memberId: string;
  readonly workerId: string;
  readonly username: string;
  readonly fullName: string;
  readonly idCard: string | null;
  readonly phone: string | null;
  readonly roleId: number;
  readonly roleName: string | null;
  readonly isLeader: boolean;
  readonly isTitular: boolean;
  readonly startDate: string | null;
}

export interface CrewSpecialtyGatewayResponse {
  readonly workTypeId: number;
  readonly workTypeName: string;
  readonly priorityLevel: number;
}

export interface CrewZoneGatewayResponse {
  readonly crewZoneId: string;
  readonly zoneId: number | null;
  readonly zoneName: string | null;
  readonly hydrometricSectorId: number | null;
  readonly sectorName: string | null;
  readonly isPrimary: boolean;
}

export interface CrewResourceGatewayResponse {
  readonly resourceId: string;
  readonly crewId: string;
  readonly resourceType: CrewResourceType;
  readonly assetCode: string | null;
  readonly name: string;
  readonly description: string | null;
  readonly quantity: number;
  readonly operationalStatus: CrewResourceOperationalStatus;
  readonly assignedAt: string;
  readonly active: boolean;
}

export interface CrewUnavailabilityGatewayResponse {
  readonly unavailabilityId: string;
  readonly crewId: string;
  readonly unavailabilityType: CrewUnavailabilityType;
  readonly startAt: string;
  readonly endAt: string;
  readonly reason: string;
  readonly blocksDispatch: boolean;
  readonly createdAt: string;
}

export interface CrewSummaryGatewayResponse {
  readonly crewId: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly crewTypeCode: CrewTypeCode;
  readonly crewTypeName: string;
  readonly departmentId: number;
  readonly departmentName: string;
  readonly statusCode: CrewStatusCode;
  readonly statusName: string;
  readonly allowsAssignment: boolean;
  readonly statusColor: string;
  readonly shiftCode: CrewShiftCode;
  readonly shiftName: string;
  readonly leaderId: string | null;
  readonly leaderName: string | null;
  readonly supervisorId: string | null;
  readonly supervisorName: string | null;
  readonly maxWorkOrdersCapacity: number;
  readonly minMembers: number;
  readonly maxMembers: number;
  readonly isTemporary: boolean;
  readonly validFrom: string;
  readonly validUntil: string | null;
  readonly vehiclePlate: string | null;
  readonly vehicleDescription: string | null;
  readonly radioFrequency: string | null;
  readonly contactPhone: string | null;
  readonly colorHex: string;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly lastGpsUpdate: string | null;
  readonly active: boolean;
  readonly totalMembers: number;
  readonly members: readonly CrewMemberGatewayResponse[];
  readonly specialties: readonly CrewSpecialtyGatewayResponse[];
  readonly zones: readonly CrewZoneGatewayResponse[];
  readonly activeWorkOrders: number;
  readonly availableCapacity: number;
  readonly occupancyPercentage: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CrewActiveAssignmentGatewayResponse {
  readonly assignmentId: string;
  readonly workOrderId: string;
  readonly workOrderCode: string;
  readonly workOrderStatus: string;
  readonly workOrderStatusName: string;
  readonly workTypeName: string;
  readonly priorityLevel: string;
  readonly slaHours: number;
  readonly cadastralKey: string | null;
  readonly address: string;
  readonly crewId: string;
  readonly crewCode: string;
  readonly crewName: string;
  readonly crewTypeCode: CrewTypeCode;
  readonly assignmentStatus: CrewAssignmentStatusCode;
  readonly isPrimaryCrew: boolean;
  readonly assignedAt: string;
  readonly scheduledStartAt: string | null;
  readonly scheduledEndAt: string | null;
  readonly acceptedAt: string | null;
  readonly enRouteAt: string | null;
  readonly arrivedAt: string | null;
  readonly leaderName: string | null;
  readonly assignedMembersCount: number;
  readonly membersSnapshot: readonly CrewMemberGatewayResponse[];
  readonly latitude: number | null;
  readonly longitude: number | null;
}

export interface CrewDetailGatewayResponse {
  readonly crew: CrewSummaryGatewayResponse;
  readonly resources: readonly CrewResourceGatewayResponse[];
  readonly upcomingUnavailabilities: readonly CrewUnavailabilityGatewayResponse[];
  readonly activeAssignments: readonly CrewActiveAssignmentGatewayResponse[];
}

export interface CrewCatalogItemGatewayResponse {
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly colorHex?: string | null;
  readonly allowsAssignment?: boolean;
  readonly startTime?: string | null;
  readonly endTime?: string | null;
  readonly isOnCall?: boolean;
}

export interface CrewRoleCatalogItemGatewayResponse {
  readonly roleId: number;
  readonly name: string;
  readonly description: string | null;
}

export interface CrewCatalogsGatewayResponse {
  readonly statuses: readonly CrewCatalogItemGatewayResponse[];
  readonly types: readonly CrewCatalogItemGatewayResponse[];
  readonly shifts: readonly CrewCatalogItemGatewayResponse[];
  readonly assignmentStatuses: readonly CrewCatalogItemGatewayResponse[];
  readonly reassignmentReasons: readonly CrewCatalogItemGatewayResponse[];
  readonly workerRoles: readonly CrewRoleCatalogItemGatewayResponse[];
}

export interface CrewKpiGatewayResponse {
  readonly crewId: string;
  readonly code: string;
  readonly name: string;
  readonly departmentName: string;
  readonly statusCode: CrewStatusCode;
  readonly maxWorkOrdersCapacity: number;
  readonly activeWorkOrders: number;
  readonly overdueActiveWorkOrders: number;
  readonly completedLast30Days: number;
  readonly reassignedLast30Days: number;
  readonly avgExecutionHoursLast30Days: number | null;
  readonly slaCompliancePctLast30Days: number | null;
}

export interface CrewSuggestionGatewayResponse {
  readonly crewId: string;
  readonly code: string;
  readonly name: string;
  readonly statusCode: CrewStatusCode;
  readonly leaderName: string;
  readonly totalMembers: number;
  readonly activeWorkOrders: number;
  readonly maxWorkOrdersCapacity: number;
  readonly distanceMeters: number | null;
  readonly matchesDepartment: boolean;
  readonly matchesSpecialty: boolean;
  readonly dispatchScore: number;
}

export interface CrewScheduleConflictGatewayResponse {
  readonly conflictType: 'OT_PROGRAMADA' | 'NOVEDAD_BLOQUEO';
  readonly referenceId: string;
  readonly referenceLabel: string;
  readonly startAt: string;
  readonly endAt: string;
}

export interface CrewDispatchResultGatewayResponse {
  readonly assignmentId: string;
  readonly workOrderId: string;
  readonly crewId: string;
  readonly isPrimaryCrew: boolean;
  readonly action: 'ASSIGNED' | 'UNASSIGNED' | 'STATUS_UPDATED';
  readonly processedAt: string;
}

export interface SyncPendingOrdersResultGatewayResponse {
  readonly crewId: string;
  readonly updatedWorkOrdersCount: number;
  readonly syncedAt: string;
}

export interface UnifiedOrderAssignmentGatewayResponse {
  readonly workOrderId: string;
  readonly workOrderCode: string;
  readonly workOrderStatus: string;
  readonly assignedCrewId: string | null;
  readonly crewCode: string | null;
  readonly crewName: string | null;
  readonly responsibleUserId: string | null;
  readonly responsibleName: string | null;
  readonly totalPersonnel: number;
  readonly crewPersonnelCount: number;
  readonly reinforcementPersonnelCount: number;
  readonly individualPersonnelCount: number;
  readonly assignmentMode: AssignmentMode;
  readonly supportCrewsCount: number;
  readonly assignedAt: string | null;
  readonly acceptedAt: string | null;
  readonly enRouteAt: string | null;
  readonly arrivedAt: string | null;
  readonly finishedAt: string | null;
  readonly acceptanceMinutes: number | null;
  readonly travelMinutes: number | null;
  readonly onSiteHours: number | null;
  readonly estimatedManHours: number | null;
}
