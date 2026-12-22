import { GeoJsonGeometry } from './map-geojson';
import {
  HydraulicMapLayer,
  ValveCategory,
} from '../request/hydraulic-gis.query.dto';

export type GeoJsonBbox = readonly [number, number, number, number];

export interface ZoningFeaturePropertiesDto {
  readonly nodeType: 'ZONING_POLYGON' | 'ZONING_LINE';
  readonly zoneId: number;
  readonly code: string;
  readonly name: string;
  readonly sector: string;
  readonly entity: string | null;
  readonly isPolygon: boolean;
  readonly originallyClosed: boolean;
  readonly autoClosed: boolean;
  readonly closureGapMeters: number;
  readonly areaSquareMeters: number | null;
  readonly areaHectares: number | null;
  readonly perimeterMeters: number;
  readonly regulatingValvesCount: number;
  readonly controlValvesCount: number;
  readonly totalValvesCount: number;
  readonly colorMarker: string;
  readonly sourceFile: string;
}

export interface ZoningGeoJsonFeatureDto {
  readonly type: 'Feature';
  readonly id: string;
  readonly geometry: GeoJsonGeometry;
  readonly properties: ZoningFeaturePropertiesDto;
}

export interface ZoningGeoJsonResponseDto {
  readonly type: 'FeatureCollection';
  readonly features: readonly ZoningGeoJsonFeatureDto[];
}

export interface RelatedHydraulicSectorOverlapDto {
  readonly hydraulicSectorId: number;
  readonly code: string;
  readonly name: string;
  readonly coveredPercentage: number;
}

export interface ZoningZoneDetailResponseDto
  extends ZoningFeaturePropertiesDto {
  readonly fidOrigin: number | null;
  readonly colorCad: number | null;
  readonly linetype: string | null;
  readonly elevation: number | null;
  readonly centroidLatitude: number | null;
  readonly centroidLongitude: number | null;
  readonly geometry: GeoJsonGeometry;
  readonly relatedHydraulicSectors: readonly RelatedHydraulicSectorOverlapDto[];
}

export interface ValveFeaturePropertiesDto {
  readonly nodeType: 'REGULATING_VALVE' | 'CONTROL_VALVE';
  readonly valveType: ValveCategory;
  readonly valveId: number;
  readonly code: string;
  readonly name: string;
  readonly diameter: string | null;
  readonly diameterMm: number | null;
  readonly sector: string | null;
  readonly zoneId: number | null;
  readonly zoneCode: string | null;
  readonly latitude: number;
  readonly longitude: number;
  readonly onZoneBoundary: boolean;
  readonly distanceToZoneMeters: number;
  readonly colorMarker: string;
  readonly sourceFile: string;
}

export interface ValveGeoJsonFeatureDto {
  readonly type: 'Feature';
  readonly id: string;
  readonly geometry: GeoJsonGeometry;
  readonly properties: ValveFeaturePropertiesDto;
}

export interface ValveGeoJsonResponseDto {
  readonly type: 'FeatureCollection';
  readonly features: readonly ValveGeoJsonFeatureDto[];
}

export interface ValveDetailResponseDto extends ValveFeaturePropertiesDto {
  readonly fidOrigin: number | null;
  readonly entity: string | null;
  readonly elevation: number | null;
  readonly geometry: GeoJsonGeometry;
}

export interface NearbyValveResponseDto extends ValveDetailResponseDto {
  readonly distanceMeters: number;
}

export interface SectorValvesSummaryResponseDto {
  readonly sector: string;
  readonly totalZones: number;
  readonly polygonZones: number;
  readonly totalRegulatingValves: number;
  readonly regulatingByDiameter: Readonly<Record<string, number>>;
  readonly totalControlValves: number;
  readonly totalValves: number;
  readonly colorMarker: string;
}

export type HydraulicMapFeatureDto =
  | ZoningGeoJsonFeatureDto
  | ValveGeoJsonFeatureDto;

export interface HydraulicMapLayerCountsDto {
  readonly zoning: number;
  readonly regulatingValves: number;
  readonly controlValves: number;
}

export interface HydraulicMapMetadataDto {
  readonly totalFeatures: number;
  readonly activeLayers: readonly HydraulicMapLayer[];
  readonly countsByLayer: HydraulicMapLayerCountsDto;
  readonly availableSectors: readonly string[];
  readonly availableDiametersMm: readonly number[];
  readonly bbox: GeoJsonBbox | null;
}

export interface HydraulicMapGeoJsonResponseDto {
  readonly type: 'FeatureCollection';
  readonly metadata: HydraulicMapMetadataDto;
  readonly features: readonly HydraulicMapFeatureDto[];
}

export interface AffectedConnectionFeaturePropertiesDto {
  readonly nodeType: 'AFFECTED_CONNECTION';
  readonly connectionId: string;
  readonly cadastralKey: string;
  readonly meterNumber: string | null;
  readonly address: string | null;
  readonly reference: string | null;
  readonly peopleCount: number | null;
  readonly statusName: string | null;
  readonly isActive: boolean;
  readonly zoneId: number;
  readonly zoneCode: string;
  readonly sector: string;
  readonly suppliedByTank: string | null;
  readonly closedValveCodes: readonly string[];
  readonly latitude: number;
  readonly longitude: number;
  readonly colorMarker: string;
}

export interface AffectedConnectionGeoJsonFeatureDto {
  readonly type: 'Feature';
  readonly id: string;
  readonly geometry: GeoJsonGeometry;
  readonly properties: AffectedConnectionFeaturePropertiesDto;
}

export interface ValveAffectedConnectionsSummaryDto {
  readonly requestedValveCodes: readonly string[];
  readonly matchedValveCodes: readonly string[];
  readonly affectedZoneIds: readonly number[];
  readonly affectedZoneCodes: readonly string[];
  readonly affectedSectors: readonly string[];
  readonly totalAffectedConnections: number;
  readonly estimatedAffectedPeople: number;
}

export interface ValveAffectedConnectionsResponseDto {
  readonly type: 'FeatureCollection';
  readonly summary: ValveAffectedConnectionsSummaryDto;
  readonly features: readonly AffectedConnectionGeoJsonFeatureDto[];
}
