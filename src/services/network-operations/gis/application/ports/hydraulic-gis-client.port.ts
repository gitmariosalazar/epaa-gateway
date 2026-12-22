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

export abstract class HydraulicGisClientPort {
  abstract getHydraulicMap(
    query: HydraulicMapQueryDto,
  ): Promise<HydraulicMapGeoJsonResponseDto>;

  abstract getZoningGeoJson(
    query: ZoningQueryDto,
  ): Promise<ZoningGeoJsonResponseDto>;

  abstract getZoningById(id: number): Promise<ZoningZoneDetailResponseDto>;

  abstract getAllValvesGeoJson(
    query: UnifiedValvesQueryDto,
  ): Promise<ValveGeoJsonResponseDto>;

  abstract getRegulatingValvesGeoJson(
    query: RegulatingValvesQueryDto,
  ): Promise<ValveGeoJsonResponseDto>;

  abstract getControlValvesGeoJson(
    query: ControlValvesQueryDto,
  ): Promise<ValveGeoJsonResponseDto>;

  abstract getValveByCode(code: string): Promise<ValveDetailResponseDto>;

  abstract getNearbyValves(
    query: NearbyValvesQueryDto,
  ): Promise<readonly NearbyValveResponseDto[]>;

  abstract getAffectedConnectionsByValves(
    query: ValveAffectedConnectionsQueryDto,
  ): Promise<ValveAffectedConnectionsResponseDto>;

  abstract getSectorValvesSummary(): Promise<
    readonly SectorValvesSummaryResponseDto[]
  >;
}
