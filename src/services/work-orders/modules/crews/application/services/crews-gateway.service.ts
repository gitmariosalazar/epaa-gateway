import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  CREWS_GATEWAY_PORT,
  CrewsGatewayPort,
} from '../../domain/contracts/crews-gateway.port';
import { CreateCrewGatewayRequest } from '../../domain/dto/request/create-crew.gateway.request';
import {
  AssignCrewToOrderGatewayRequest,
  CheckCrewScheduleConflictGatewayRequest,
  UnassignCrewFromOrderGatewayRequest,
  UpdateCrewAssignmentStatusGatewayRequest,
} from '../../domain/dto/request/dispatch-crew.gateway.request';
import {
  AddCrewMemberGatewayRequest,
  AddCrewResourceGatewayRequest,
  CreateCrewUnavailabilityGatewayRequest,
  SyncCrewSpecialtiesGatewayRequest,
  SyncCrewZonesGatewayRequest,
} from '../../domain/dto/request/manage-crew-member.gateway.request';
import {
  FindCrewsQueryGatewayRequest,
  UpdateCrewGatewayRequest,
  UpdateCrewLocationGatewayRequest,
  UpdateCrewStatusGatewayRequest,
} from '../../domain/dto/request/update-crew.gateway.request';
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
} from '../../domain/dto/response/crew.gateway.response';

/**
 * CrewsGatewayService — Application Layer (Client Gateway)
 *
 * Clean Architecture & SOLID:
 * - SRP: Orchestrates crew commands/queries and enforces authenticated actor identity.
 * - DIP: Depends strictly on CrewsGatewayPort abstraction, never on Kafka directly.
 */
@Injectable()
export class CrewsGatewayService {
  constructor(
    @Inject(CREWS_GATEWAY_PORT)
    private readonly gatewayPort: CrewsGatewayPort,
  ) {}

  private requireActorUserId(actorUserId: string | undefined): string {
    const normalized = actorUserId?.trim() ?? '';
    if (!normalized) {
      throw new UnauthorizedException(
        'Authenticated user identifier is required for this operation.',
      );
    }
    return normalized;
  }

  getCatalogs(): Promise<CrewCatalogsGatewayResponse> {
    return this.gatewayPort.getCatalogs();
  }

  createCrew(
    payload: CreateCrewGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewDetailGatewayResponse> {
    return this.gatewayPort.createCrew({
      ...payload,
      createdByUserId: this.requireActorUserId(actorUserId),
    });
  }

  findAllCrews(
    filter?: FindCrewsQueryGatewayRequest,
  ): Promise<readonly CrewSummaryGatewayResponse[]> {
    return this.gatewayPort.findAllCrews(filter);
  }

  findCrewById(crewId: string): Promise<CrewDetailGatewayResponse> {
    return this.gatewayPort.findCrewById(crewId);
  }

  updateCrew(
    crewId: string,
    payload: UpdateCrewGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.updateCrew({
      ...payload,
      crewId,
      updatedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  updateCrewStatus(
    crewId: string,
    payload: UpdateCrewStatusGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.updateCrewStatus({
      ...payload,
      crewId,
      updatedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  updateCrewLocation(
    crewId: string,
    payload: UpdateCrewLocationGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.updateCrewLocation({
      ...payload,
      crewId,
      updatedByUserId: actorUserId?.trim() || undefined,
    });
  }

  deleteCrew(
    crewId: string,
    actorUserId: string | undefined,
  ): Promise<{ crewId: string; deleted: boolean }> {
    return this.gatewayPort.deleteCrew({
      crewId,
      deletedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  addCrewMember(
    crewId: string,
    payload: AddCrewMemberGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.addCrewMember({
      ...payload,
      crewId,
      assignedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  removeCrewMember(
    crewId: string,
    workerId: string,
    exitReason: string | null | undefined,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.removeCrewMember({
      crewId,
      workerId,
      exitReason: exitReason ?? null,
      removedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  syncCrewSpecialties(
    crewId: string,
    payload: SyncCrewSpecialtiesGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.syncCrewSpecialties({
      ...payload,
      crewId,
      updatedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  syncCrewZones(
    crewId: string,
    payload: SyncCrewZonesGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.gatewayPort.syncCrewZones({
      ...payload,
      crewId,
      updatedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  addCrewResource(
    crewId: string,
    payload: AddCrewResourceGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewResourceGatewayResponse> {
    return this.gatewayPort.addCrewResource({
      ...payload,
      crewId,
      createdByUserId: this.requireActorUserId(actorUserId),
    });
  }

  removeCrewResource(
    crewId: string,
    resourceId: string,
    actorUserId: string | undefined,
  ): Promise<{ resourceId: string; removed: boolean }> {
    return this.gatewayPort.removeCrewResource({
      crewId,
      resourceId,
      removedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  createCrewUnavailability(
    crewId: string,
    payload: CreateCrewUnavailabilityGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewUnavailabilityGatewayResponse> {
    return this.gatewayPort.createCrewUnavailability({
      ...payload,
      crewId,
      createdByUserId: this.requireActorUserId(actorUserId),
    });
  }

  suggestCrewsForOrder(
    workOrderId: string,
    limit?: number,
  ): Promise<readonly CrewSuggestionGatewayResponse[]> {
    return this.gatewayPort.suggestCrewsForOrder(workOrderId, limit);
  }

  checkScheduleConflicts(
    crewId: string,
    payload: CheckCrewScheduleConflictGatewayRequest,
  ): Promise<readonly CrewScheduleConflictGatewayResponse[]> {
    return this.gatewayPort.checkScheduleConflicts({
      ...payload,
      crewId,
    });
  }

  assignCrewToOrder(
    payload: AssignCrewToOrderGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewDispatchResultGatewayResponse> {
    return this.gatewayPort.assignCrewToOrder({
      ...payload,
      assignedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  unassignCrewFromOrder(
    payload: UnassignCrewFromOrderGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewDispatchResultGatewayResponse> {
    return this.gatewayPort.unassignCrewFromOrder({
      ...payload,
      unassignedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  updateCrewAssignmentStatus(
    assignmentId: string,
    payload: UpdateCrewAssignmentStatusGatewayRequest,
    actorUserId: string | undefined,
  ): Promise<CrewDispatchResultGatewayResponse> {
    return this.gatewayPort.updateCrewAssignmentStatus({
      ...payload,
      assignmentId,
      updatedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  syncPendingOrdersMembers(
    crewId: string,
    actorUserId: string | undefined,
  ): Promise<SyncPendingOrdersResultGatewayResponse> {
    return this.gatewayPort.syncPendingOrdersMembers({
      crewId,
      updatedByUserId: this.requireActorUserId(actorUserId),
    });
  }

  getCrewsKpis(
    departmentId?: number,
  ): Promise<readonly CrewKpiGatewayResponse[]> {
    return this.gatewayPort.getCrewsKpis(departmentId);
  }

  getActiveAssignments(
    crewId?: string,
  ): Promise<readonly CrewActiveAssignmentGatewayResponse[]> {
    return this.gatewayPort.getActiveAssignments(crewId);
  }

  getUnifiedOrderAssignment(
    workOrderId: string,
  ): Promise<UnifiedOrderAssignmentGatewayResponse | null> {
    return this.gatewayPort.getUnifiedOrderAssignment(workOrderId);
  }
}
