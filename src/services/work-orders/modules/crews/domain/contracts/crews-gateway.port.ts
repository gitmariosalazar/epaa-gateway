import {
  CreateCrewGatewayRequest,
} from '../dto/request/create-crew.gateway.request';
import {
  AssignCrewToOrderGatewayRequest,
  CheckCrewScheduleConflictGatewayRequest,
  UnassignCrewFromOrderGatewayRequest,
  UpdateCrewAssignmentStatusGatewayRequest,
} from '../dto/request/dispatch-crew.gateway.request';
import {
  AddCrewMemberGatewayRequest,
  AddCrewResourceGatewayRequest,
  CreateCrewUnavailabilityGatewayRequest,
  SyncCrewSpecialtiesGatewayRequest,
  SyncCrewZonesGatewayRequest,
} from '../dto/request/manage-crew-member.gateway.request';
import {
  FindCrewsQueryGatewayRequest,
  UpdateCrewGatewayRequest,
  UpdateCrewLocationGatewayRequest,
  UpdateCrewStatusGatewayRequest,
} from '../dto/request/update-crew.gateway.request';
import {
  CrewActiveAssignmentGatewayResponse,
  CrewCatalogsGatewayResponse,
  CrewDetailGatewayResponse,
  CrewDispatchResultGatewayResponse,
  CrewKpiGatewayResponse,
  CrewResourceGatewayResponse,
  CrewScheduleConflictGatewayResponse,
  CrewSuggestionGatewayResponse,
  CrewSummaryGatewayResponse,
  CrewUnavailabilityGatewayResponse,
  SyncPendingOrdersResultGatewayResponse,
  UnifiedOrderAssignmentGatewayResponse,
} from '../dto/response/crew.gateway.response';

export const CREWS_GATEWAY_PORT = Symbol('CREWS_GATEWAY_PORT');

export interface CreateCrewCommandPayload extends CreateCrewGatewayRequest {
  readonly createdByUserId: string;
}

export interface UpdateCrewCommandPayload extends UpdateCrewGatewayRequest {
  readonly crewId: string;
  readonly updatedByUserId: string;
}

export interface UpdateCrewStatusCommandPayload
  extends UpdateCrewStatusGatewayRequest {
  readonly crewId: string;
  readonly updatedByUserId: string;
}

export interface UpdateCrewLocationCommandPayload
  extends UpdateCrewLocationGatewayRequest {
  readonly crewId: string;
  readonly updatedByUserId?: string;
}

export interface DeleteCrewCommandPayload {
  readonly crewId: string;
  readonly deletedByUserId: string;
}

export interface AddCrewMemberCommandPayload
  extends AddCrewMemberGatewayRequest {
  readonly crewId: string;
  readonly assignedByUserId: string;
}

export interface RemoveCrewMemberCommandPayload {
  readonly crewId: string;
  readonly workerId: string;
  readonly exitReason?: string | null;
  readonly removedByUserId: string;
}

export interface SyncCrewSpecialtiesCommandPayload
  extends SyncCrewSpecialtiesGatewayRequest {
  readonly crewId: string;
  readonly updatedByUserId: string;
}

export interface SyncCrewZonesCommandPayload
  extends SyncCrewZonesGatewayRequest {
  readonly crewId: string;
  readonly updatedByUserId: string;
}

export interface AddCrewResourceCommandPayload
  extends AddCrewResourceGatewayRequest {
  readonly crewId: string;
  readonly createdByUserId: string;
}

export interface RemoveCrewResourceCommandPayload {
  readonly crewId: string;
  readonly resourceId: string;
  readonly removedByUserId: string;
}

export interface CreateCrewUnavailabilityCommandPayload
  extends CreateCrewUnavailabilityGatewayRequest {
  readonly crewId: string;
  readonly createdByUserId: string;
}

export interface CheckCrewScheduleConflictCommandPayload
  extends CheckCrewScheduleConflictGatewayRequest {
  readonly crewId: string;
}

export interface AssignCrewToOrderCommandPayload
  extends AssignCrewToOrderGatewayRequest {
  readonly assignedByUserId: string;
}

export interface UnassignCrewFromOrderCommandPayload
  extends UnassignCrewFromOrderGatewayRequest {
  readonly unassignedByUserId: string;
}

export interface UpdateCrewAssignmentStatusCommandPayload
  extends UpdateCrewAssignmentStatusGatewayRequest {
  readonly assignmentId: string;
  readonly updatedByUserId: string;
}

export interface SyncPendingOrdersMembersCommandPayload {
  readonly crewId: string;
  readonly updatedByUserId: string;
}

export interface CrewsGatewayPort {
  getCatalogs(): Promise<CrewCatalogsGatewayResponse>;
  createCrew(
    payload: CreateCrewCommandPayload,
  ): Promise<CrewDetailGatewayResponse>;
  findAllCrews(
    filter?: FindCrewsQueryGatewayRequest,
  ): Promise<readonly CrewSummaryGatewayResponse[]>;
  findCrewById(crewId: string): Promise<CrewDetailGatewayResponse>;
  updateCrew(
    payload: UpdateCrewCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  updateCrewStatus(
    payload: UpdateCrewStatusCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  updateCrewLocation(
    payload: UpdateCrewLocationCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  deleteCrew(
    payload: DeleteCrewCommandPayload,
  ): Promise<{ crewId: string; deleted: boolean }>;
  addCrewMember(
    payload: AddCrewMemberCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  removeCrewMember(
    payload: RemoveCrewMemberCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  syncCrewSpecialties(
    payload: SyncCrewSpecialtiesCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  syncCrewZones(
    payload: SyncCrewZonesCommandPayload,
  ): Promise<CrewSummaryGatewayResponse>;
  addCrewResource(
    payload: AddCrewResourceCommandPayload,
  ): Promise<CrewResourceGatewayResponse>;
  removeCrewResource(
    payload: RemoveCrewResourceCommandPayload,
  ): Promise<{ resourceId: string; removed: boolean }>;
  createCrewUnavailability(
    payload: CreateCrewUnavailabilityCommandPayload,
  ): Promise<CrewUnavailabilityGatewayResponse>;
  suggestCrewsForOrder(
    workOrderId: string,
    limit?: number,
  ): Promise<readonly CrewSuggestionGatewayResponse[]>;
  checkScheduleConflicts(
    payload: CheckCrewScheduleConflictCommandPayload,
  ): Promise<readonly CrewScheduleConflictGatewayResponse[]>;
  assignCrewToOrder(
    payload: AssignCrewToOrderCommandPayload,
  ): Promise<CrewDispatchResultGatewayResponse>;
  unassignCrewFromOrder(
    payload: UnassignCrewFromOrderCommandPayload,
  ): Promise<CrewDispatchResultGatewayResponse>;
  updateCrewAssignmentStatus(
    payload: UpdateCrewAssignmentStatusCommandPayload,
  ): Promise<CrewDispatchResultGatewayResponse>;
  syncPendingOrdersMembers(
    payload: SyncPendingOrdersMembersCommandPayload,
  ): Promise<SyncPendingOrdersResultGatewayResponse>;
  getCrewsKpis(departmentId?: number): Promise<readonly CrewKpiGatewayResponse[]>;
  getActiveAssignments(
    crewId?: string,
  ): Promise<readonly CrewActiveAssignmentGatewayResponse[]>;
  getUnifiedOrderAssignment(
    workOrderId: string,
  ): Promise<UnifiedOrderAssignmentGatewayResponse | null>;
}
