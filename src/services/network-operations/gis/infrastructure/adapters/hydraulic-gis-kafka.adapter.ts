import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { environments } from '../../../../../settings/environments/environments';
import { KafkaProxyService } from '../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../shared/utils/kafka/send.kafka.request';
import { HydraulicGisClientPort } from '../../application/ports/hydraulic-gis-client.port';
import { HYDRAULIC_GIS_PATTERNS } from '../../domain/constants/hydraulic-gis-patterns.constant';
import {
  ControlValvesQueryDto,
  HydraulicMapQueryDto,
  NearbyValvesQueryDto,
  RegulatingValvesQueryDto,
  UnifiedValvesQueryDto,
  ValveAffectedConnectionsQueryDto,
  ZoningQueryDto,
} from '../../domain/schemas/dto/request/hydraulic-gis.query.dto';
import {
  HydraulicMapGeoJsonResponseDto,
  NearbyValveResponseDto,
  SectorValvesSummaryResponseDto,
  ValveAffectedConnectionsResponseDto,
  ValveDetailResponseDto,
  ValveGeoJsonResponseDto,
  ZoningGeoJsonResponseDto,
  ZoningZoneDetailResponseDto,
} from '../../domain/schemas/dto/response/hydraulic-gis.response.dto';

@Injectable()
export class HydraulicGisKafkaAdapter extends HydraulicGisClientPort {
  constructor(
    @Inject(environments.GATEWAY_NETWORK_OPERATIONS_KAFKA_CLIENT)
    private readonly networkOperationsClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {
    super();
  }

  getHydraulicMap(
    query: HydraulicMapQueryDto,
  ): Promise<HydraulicMapGeoJsonResponseDto> {
    return sendKafkaRequest<HydraulicMapGeoJsonResponseDto>(
      this.kafkaProxy.send<
        HydraulicMapGeoJsonResponseDto,
        HydraulicMapQueryDto
      >(this.networkOperationsClient, HYDRAULIC_GIS_PATTERNS.MAP, query),
    );
  }

  getZoningGeoJson(query: ZoningQueryDto): Promise<ZoningGeoJsonResponseDto> {
    return sendKafkaRequest<ZoningGeoJsonResponseDto>(
      this.kafkaProxy.send<ZoningGeoJsonResponseDto, ZoningQueryDto>(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.ZONING_LIST,
        query,
      ),
    );
  }

  getZoningById(id: number): Promise<ZoningZoneDetailResponseDto> {
    return sendKafkaRequest<ZoningZoneDetailResponseDto>(
      this.kafkaProxy.send<ZoningZoneDetailResponseDto, { id: number }>(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.ZONING_BY_ID,
        { id },
      ),
    );
  }

  getAllValvesGeoJson(
    query: UnifiedValvesQueryDto,
  ): Promise<ValveGeoJsonResponseDto> {
    return sendKafkaRequest<ValveGeoJsonResponseDto>(
      this.kafkaProxy.send<ValveGeoJsonResponseDto, UnifiedValvesQueryDto>(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.VALVES_LIST,
        query,
      ),
    );
  }

  getRegulatingValvesGeoJson(
    query: RegulatingValvesQueryDto,
  ): Promise<ValveGeoJsonResponseDto> {
    return sendKafkaRequest<ValveGeoJsonResponseDto>(
      this.kafkaProxy.send<ValveGeoJsonResponseDto, RegulatingValvesQueryDto>(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.VALVES_REGULATING,
        query,
      ),
    );
  }

  getControlValvesGeoJson(
    query: ControlValvesQueryDto,
  ): Promise<ValveGeoJsonResponseDto> {
    return sendKafkaRequest<ValveGeoJsonResponseDto>(
      this.kafkaProxy.send<ValveGeoJsonResponseDto, ControlValvesQueryDto>(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.VALVES_CONTROL,
        query,
      ),
    );
  }

  getValveByCode(code: string): Promise<ValveDetailResponseDto> {
    return sendKafkaRequest<ValveDetailResponseDto>(
      this.kafkaProxy.send<ValveDetailResponseDto, { code: string }>(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.VALVES_BY_CODE,
        { code },
      ),
    );
  }

  getNearbyValves(
    query: NearbyValvesQueryDto,
  ): Promise<readonly NearbyValveResponseDto[]> {
    return sendKafkaRequest<readonly NearbyValveResponseDto[]>(
      this.kafkaProxy.send<
        readonly NearbyValveResponseDto[],
        NearbyValvesQueryDto
      >(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.VALVES_NEARBY,
        query,
      ),
    );
  }

  getAffectedConnectionsByValves(
    query: ValveAffectedConnectionsQueryDto,
  ): Promise<ValveAffectedConnectionsResponseDto> {
    return sendKafkaRequest<ValveAffectedConnectionsResponseDto>(
      this.kafkaProxy.send<
        ValveAffectedConnectionsResponseDto,
        ValveAffectedConnectionsQueryDto
      >(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.VALVES_AFFECTED_CONNECTIONS,
        query,
      ),
    );
  }

  getSectorValvesSummary(): Promise<readonly SectorValvesSummaryResponseDto[]> {
    return sendKafkaRequest<readonly SectorValvesSummaryResponseDto[]>(
      this.kafkaProxy.send<
        readonly SectorValvesSummaryResponseDto[],
        Record<string, never>
      >(
        this.networkOperationsClient,
        HYDRAULIC_GIS_PATTERNS.SECTORS_SUMMARY,
        {},
      ),
    );
  }
}
