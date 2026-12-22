import {
  Controller,
  Get,
  Logger,
  Param,
  ParseIntPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../../../auth/guard/auth.guard';
import { statusCode } from '../../../../../settings/environments/status-code';
import { ApiResponse } from '../../../../../shared/errors/responses/ApiResponse';
import { HydraulicGisClientPort } from '../../application/ports/hydraulic-gis-client.port';
import {
  ControlValvesQueryDto,
  HydraulicMapQueryDto,
  NearbyValvesQueryDto,
  RegulatingValvesQueryDto,
  SingleValveAffectedConnectionsQueryDto,
  UnifiedValvesQueryDto,
  ValveAffectedConnectionsQueryDto,
  ZoningQueryDto,
} from '../../domain/schemas/dto/request/hydraulic-gis.query.dto';

@Controller('NetworkMap/hydraulic')
@ApiTags('NetworkMap - Hydraulic GIS')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class HydraulicGisGatewayController {
  private readonly logger: Logger = new Logger(
    HydraulicGisGatewayController.name,
  );

  constructor(private readonly hydraulicGisClient: HydraulicGisClientPort) {}

  private rethrowAsRpcException(context: string, error: unknown): never {
    if (error instanceof RpcException) {
      throw error;
    }

    if (error instanceof Error) {
      this.logger.error(`${context}: ${error.message}`, error.stack);
      throw new RpcException({
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
        message: error.message,
      });
    }

    if (typeof error === 'object' && error !== null) {
      this.logger.error(`${context}: ${JSON.stringify(error)}`);
      throw new RpcException(error);
    }

    this.logger.error(`${context}: ${String(error)}`);
    throw new RpcException({
      statusCode: statusCode.INTERNAL_SERVER_ERROR,
      message: String(error),
    });
  }

  @Get('map')
  @ApiOperation({
    summary: 'Retrieve unified Hydraulic GIS map GeoJSON (zoning + valves)',
    description:
      'Returns a GeoJSON FeatureCollection with metadata (counts, sectors, diameters, bbox) combining zoning polygons, regulating valves, and control valves.',
  })
  async getHydraulicMap(
    @Query() query: HydraulicMapQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.hydraulicGisClient.getHydraulicMap(query);
      return new ApiResponse(
        'Hydraulic GIS map retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.metadata.totalFeatures,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException('Error retrieving hydraulic GIS map', error);
    }
  }

  @Get('zoning')
  @ApiOperation({
    summary: 'Retrieve hydraulic zoning sectors as GeoJSON FeatureCollection',
    description:
      'Returns zoning polygons or original polylines from hidraulica.zonificacion with valve counts and styling colors.',
  })
  async getZoningGeoJson(
    @Query() query: ZoningQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.hydraulicGisClient.getZoningGeoJson(query);
      return new ApiResponse(
        'Hydraulic zoning layer retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.features.length,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException('Error retrieving zoning layer', error);
    }
  }

  @Get('zoning/:id')
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Numeric zone identifier (ogc_fid)',
    example: 17,
  })
  @ApiOperation({
    summary: 'Retrieve detailed metadata and geometry for a single zoning area',
  })
  async getZoningById(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.hydraulicGisClient.getZoningById(id);
      return new ApiResponse(
        'Hydraulic zone detail retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(`Error retrieving zoning id=${id}`, error);
    }
  }

  @Get('valves')
  @ApiOperation({
    summary: 'Retrieve all valves (regulating + control) as GeoJSON',
    description:
      'Returns all valves unified in a single GeoJSON FeatureCollection with optional filters by valveType, sector, zoneId, and diameterMm.',
  })
  async getAllValves(
    @Query() query: UnifiedValvesQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.hydraulicGisClient.getAllValvesGeoJson(query);
      return new ApiResponse(
        'Valves layer retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.features.length,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException('Error retrieving valves layer', error);
    }
  }

  @Get('valves/regulating')
  @ApiOperation({
    summary: 'Retrieve regulating valves as GeoJSON (32mm, 40mm, 50mm, 90mm+)',
    description:
      'Supports point centroids (default) or original CAD circle symbols via geometryMode.',
  })
  async getRegulatingValves(
    @Query() query: RegulatingValvesQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.hydraulicGisClient.getRegulatingValvesGeoJson(query);
      return new ApiResponse(
        'Regulating valves layer retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.features.length,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(
        'Error retrieving regulating valves layer',
        error,
      );
    }
  }

  @Get('valves/control')
  @ApiOperation({
    summary: 'Retrieve control valves as GeoJSON Point FeatureCollection',
  })
  async getControlValves(
    @Query() query: ControlValvesQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.hydraulicGisClient.getControlValvesGeoJson(query);
      return new ApiResponse(
        'Control valves layer retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.features.length,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(
        'Error retrieving control valves layer',
        error,
      );
    }
  }

  @Get('valves/nearby')
  @ApiOperation({
    summary: 'Find valves within a radius (meters) from coordinates',
    description:
      'Executes a PostGIS geography ST_DWithin spatial query ordered by distance in meters.',
  })
  async getNearbyValves(
    @Query() query: NearbyValvesQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.hydraulicGisClient.getNearbyValves(query);
      return new ApiResponse(
        'Nearby valves retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException('Error searching nearby valves', error);
    }
  }

  @Get('valves/affected-connections')
  @ApiOperation({
    summary:
      'Retrieve household connections (acometidas) affected by closing one or more valves',
    description:
      'Returns a GeoJSON FeatureCollection of geolocated acometidas inside the zoning polygons served by the specified closed valve codes, along with operational impact metrics.',
  })
  async getAffectedConnectionsByValves(
    @Query() query: ValveAffectedConnectionsQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.hydraulicGisClient.getAffectedConnectionsByValves(query);
      return new ApiResponse(
        'Affected connections retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.summary.totalAffectedConnections,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(
        'Error retrieving affected connections for closed valves',
        error,
      );
    }
  }

  @Get('valves/:code/affected-connections')
  @ApiParam({
    name: 'code',
    type: String,
    description: 'Unique valve code (e.g. VREG-40MM-01 or VCTRL-020)',
    example: 'VREG-40MM-01',
  })
  @ApiOperation({
    summary:
      'Retrieve household connections (acometidas) affected by closing a single valve',
  })
  async getAffectedConnectionsBySingleValve(
    @Param('code') code: string,
    @Query() query: SingleValveAffectedConnectionsQueryDto,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.hydraulicGisClient.getAffectedConnectionsByValves({
          valveCodes: [code.trim().toUpperCase()],
          onlyActive: query.onlyActive,
        });
      return new ApiResponse(
        'Affected connections for valve retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.summary.totalAffectedConnections,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(
        `Error retrieving affected connections for valve code=${code}`,
        error,
      );
    }
  }

  @Get('valves/:code')
  @ApiParam({
    name: 'code',
    type: String,
    description: 'Unique valve code (e.g. VREG-40MM-01 or VCTRL-020)',
    example: 'VREG-40MM-01',
  })
  @ApiOperation({
    summary: 'Retrieve detailed information for a valve by its unique code',
  })
  async getValveByCode(
    @Param('code') code: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.hydraulicGisClient.getValveByCode(code);
      return new ApiResponse(
        'Valve detail retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(`Error retrieving valve code=${code}`, error);
    }
  }

  @Get('sectors/summary')
  @ApiOperation({
    summary: 'Retrieve KPI summary of zones and valves grouped by sector',
    description:
      'Returns zone counts, regulating valve totals with dynamic diameter breakdown, and control valve counts per sector.',
  })
  async getSectorValvesSummary(@Req() request: Request): Promise<ApiResponse> {
    try {
      const response = await this.hydraulicGisClient.getSectorValvesSummary();
      return new ApiResponse(
        'Hydraulic sector summary retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      this.rethrowAsRpcException(
        'Error retrieving hydraulic sector summary',
        error,
      );
    }
  }
}
