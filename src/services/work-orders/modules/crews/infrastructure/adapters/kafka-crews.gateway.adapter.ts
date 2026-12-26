import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import { environments } from '../../../../../../settings/environments/environments';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import {
  AddCrewMemberCommandPayload,
  AddCrewResourceCommandPayload,
  AssignCrewToOrderCommandPayload,
  CheckCrewScheduleConflictCommandPayload,
  CreateCrewCommandPayload,
  CreateCrewUnavailabilityCommandPayload,
  CrewsGatewayPort,
  DeleteCrewCommandPayload,
  RemoveCrewMemberCommandPayload,
  RemoveCrewResourceCommandPayload,
  SyncCrewSpecialtiesCommandPayload,
  SyncCrewZonesCommandPayload,
  SyncPendingOrdersMembersCommandPayload,
  UnassignCrewFromOrderCommandPayload,
  UpdateCrewAssignmentStatusCommandPayload,
  UpdateCrewCommandPayload,
  UpdateCrewLocationCommandPayload,
  UpdateCrewStatusCommandPayload,
} from '../../domain/contracts/crews-gateway.port';
import { FindCrewsQueryGatewayRequest } from '../../domain/dto/request/update-crew.gateway.request';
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

const CREWS_PATTERN_PREFIX = 'work-orders.crews';

/**
 * KafkaCrewsGatewayAdapter — Infrastructure Layer
 *
 * SRP: Encapsulates Kafka request-response transport and RPC error forwarding
 * for all `work-orders.crews.*` message patterns.
 */
@Injectable()
export class KafkaCrewsGatewayAdapter implements CrewsGatewayPort {
  private readonly logger = new Logger(KafkaCrewsGatewayAdapter.name);

  constructor(
    @Inject(environments.GATEWAY_WORK_ORDER_KAFKA_CLIENT)
    private readonly workOrderKafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  private async dispatch<TResult>(
    action: string,
    payload: unknown,
  ): Promise<TResult> {
    const pattern = `${CREWS_PATTERN_PREFIX}.${action}`;
    try {
      return await sendKafkaRequest<TResult>(
        this.kafkaProxy.send<TResult>(
          this.workOrderKafkaClient,
          pattern,
          payload,
        ),
      );
    } catch (error) {
      if (error instanceof RpcException) {
        throw error;
      }
      const err = error as Error;
      this.logger.error(
        `Error forwarding ${pattern}: ${err?.message ?? String(error)}`,
        err?.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  getCatalogs(): Promise<CrewCatalogsGatewayResponse> {
    return this.dispatch<CrewCatalogsGatewayResponse>('catalogs', {});
  }

  createCrew(
    payload: CreateCrewCommandPayload,
  ): Promise<CrewDetailGatewayResponse> {
    return this.dispatch<CrewDetailGatewayResponse>('create', payload);
  }

  findAllCrews(
    filter?: FindCrewsQueryGatewayRequest,
  ): Promise<readonly CrewSummaryGatewayResponse[]> {
    return this.dispatch<readonly CrewSummaryGatewayResponse[]>(
      'find-all',
      filter ?? {},
    );
  }

  findCrewById(crewId: string): Promise<CrewDetailGatewayResponse> {
    return this.dispatch<CrewDetailGatewayResponse>('find-by-id', { crewId });
  }

  updateCrew(
    payload: UpdateCrewCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>('update', payload);
  }

  updateCrewStatus(
    payload: UpdateCrewStatusCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>('update-status', payload);
  }

  updateCrewLocation(
    payload: UpdateCrewLocationCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>(
      'update-location',
      payload,
    );
  }

  deleteCrew(
    payload: DeleteCrewCommandPayload,
  ): Promise<{ crewId: string; deleted: boolean }> {
    return this.dispatch<{ crewId: string; deleted: boolean }>(
      'delete',
      payload,
    );
  }

  addCrewMember(
    payload: AddCrewMemberCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>('add-member', payload);
  }

  removeCrewMember(
    payload: RemoveCrewMemberCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>('remove-member', payload);
  }

  syncCrewSpecialties(
    payload: SyncCrewSpecialtiesCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>(
      'sync-specialties',
      payload,
    );
  }

  syncCrewZones(
    payload: SyncCrewZonesCommandPayload,
  ): Promise<CrewSummaryGatewayResponse> {
    return this.dispatch<CrewSummaryGatewayResponse>('sync-zones', payload);
  }

  addCrewResource(
    payload: AddCrewResourceCommandPayload,
  ): Promise<CrewResourceGatewayResponse> {
    return this.dispatch<CrewResourceGatewayResponse>('add-resource', payload);
  }

  removeCrewResource(
    payload: RemoveCrewResourceCommandPayload,
  ): Promise<{ resourceId: string; removed: boolean }> {
    return this.dispatch<{ resourceId: string; removed: boolean }>(
      'remove-resource',
      payload,
    );
  }

  createCrewUnavailability(
    payload: CreateCrewUnavailabilityCommandPayload,
  ): Promise<CrewUnavailabilityGatewayResponse> {
    return this.dispatch<CrewUnavailabilityGatewayResponse>(
      'add-unavailability',
      payload,
    );
  }

  suggestCrewsForOrder(
    workOrderId: string,
    limit?: number,
  ): Promise<readonly CrewSuggestionGatewayResponse[]> {
    return this.dispatch<readonly CrewSuggestionGatewayResponse[]>(
      'suggest-for-order',
      { workOrderId, limit },
    );
  }

  checkScheduleConflicts(
    payload: CheckCrewScheduleConflictCommandPayload,
  ): Promise<readonly CrewScheduleConflictGatewayResponse[]> {
    return this.dispatch<readonly CrewScheduleConflictGatewayResponse[]>(
      'check-schedule-conflicts',
      payload,
    );
  }

  assignCrewToOrder(
    payload: AssignCrewToOrderCommandPayload,
  ): Promise<CrewDispatchResultGatewayResponse> {
    return this.dispatch<CrewDispatchResultGatewayResponse>(
      'assign-order',
      payload,
    );
  }

  unassignCrewFromOrder(
    payload: UnassignCrewFromOrderCommandPayload,
  ): Promise<CrewDispatchResultGatewayResponse> {
    return this.dispatch<CrewDispatchResultGatewayResponse>(
      'unassign-order',
      payload,
    );
  }

  updateCrewAssignmentStatus(
    payload: UpdateCrewAssignmentStatusCommandPayload,
  ): Promise<CrewDispatchResultGatewayResponse> {
    return this.dispatch<CrewDispatchResultGatewayResponse>(
      'update-assignment-status',
      payload,
    );
  }

  syncPendingOrdersMembers(
    payload: SyncPendingOrdersMembersCommandPayload,
  ): Promise<SyncPendingOrdersResultGatewayResponse> {
    return this.dispatch<SyncPendingOrdersResultGatewayResponse>(
      'sync-pending-orders',
      payload,
    );
  }

  getCrewsKpis(
    departmentId?: number,
  ): Promise<readonly CrewKpiGatewayResponse[]> {
    return this.dispatch<readonly CrewKpiGatewayResponse[]>('kpis', {
      departmentId,
    });
  }

  getActiveAssignments(
    crewId?: string,
  ): Promise<readonly CrewActiveAssignmentGatewayResponse[]> {
    return this.dispatch<readonly CrewActiveAssignmentGatewayResponse[]>(
      'active-assignments',
      { crewId },
    );
  }

  getUnifiedOrderAssignment(
    workOrderId: string,
  ): Promise<UnifiedOrderAssignmentGatewayResponse | null> {
    return this.dispatch<UnifiedOrderAssignmentGatewayResponse | null>(
      'unified-order-assignment',
      { workOrderId },
    );
  }
}
