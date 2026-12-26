import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import {
  AuthGuard,
  Permissions,
  PermissionsGuard,
  RolesGuard,
} from '../../../../../../auth';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import { CrewsGatewayService } from '../../application/services/crews-gateway.service';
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
  RemoveCrewMemberQueryGatewayRequest,
  SyncCrewSpecialtiesGatewayRequest,
  SyncCrewZonesGatewayRequest,
} from '../../domain/dto/request/manage-crew-member.gateway.request';
import {
  FindCrewsQueryGatewayRequest,
  UpdateCrewGatewayRequest,
  UpdateCrewLocationGatewayRequest,
  UpdateCrewStatusGatewayRequest,
} from '../../domain/dto/request/update-crew.gateway.request';

interface AuthenticatedRequest extends Request {
  user?: AccessTokenPayload;
}

@Controller('crews')
@ApiTags('Work Orders - Crews')
@ApiBearerAuth()
@UseGuards(AuthGuard, PermissionsGuard, RolesGuard)
export class CrewsGatewayController {
  constructor(private readonly crewsService: CrewsGatewayService) {}

  private extractAuthUserId(request: AuthenticatedRequest): string | undefined {
    return request.user?.sub;
  }

  // ── Static GET routes (declared before :crewId dynamic route) ─────────────

  @Get('catalogs')
  @Permissions(66, 68, 75, 83, 88, 89)
  @ApiOperation({
    summary: 'Get crew catalogs',
    description:
      'Returns operational statuses, crew types, shifts, assignment statuses, reassignment reasons, and worker roles.',
  })
  async getCatalogs(@Req() request: AuthenticatedRequest): Promise<ApiResponse> {
    const data = await this.crewsService.getCatalogs();
    return new ApiResponse(
      'Crew catalogs retrieved successfully',
      data,
      request.url,
    );
  }

  @Get('kpis')
  @Permissions(66, 68, 75, 83, 88)
  @ApiOperation({ summary: 'Get operational KPIs per crew' })
  @ApiQuery({ name: 'departmentId', required: false, type: Number })
  async getCrewsKpis(
    @Req() request: AuthenticatedRequest,
    @Query('departmentId', new ParseIntPipe({ optional: true }))
    departmentId?: number,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.getCrewsKpis(departmentId);
    return new ApiResponse(
      'Crew KPIs retrieved successfully',
      data,
      request.url,
    );
  }

  @Get('active-assignments')
  @Permissions(66, 68, 75, 83, 88, 89)
  @ApiOperation({ summary: 'List active work order assignments by crew' })
  @ApiQuery({ name: 'crewId', required: false, type: String })
  async getActiveAssignments(
    @Req() request: AuthenticatedRequest,
    @Query('crewId') crewId?: string,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.getActiveAssignments(crewId);
    return new ApiResponse(
      'Active crew assignments retrieved successfully',
      data,
      request.url,
    );
  }

  @Get('suggestions/work-order/:workOrderId')
  @Permissions(66, 68, 75, 83)
  @ApiOperation({
    summary: 'Suggest best available crews for a work order',
    description:
      'Ranks crews by availability, department match, specialty match, workload, and GPS proximity.',
  })
  @ApiParam({ name: 'workOrderId', type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async suggestCrewsForOrder(
    @Req() request: AuthenticatedRequest,
    @Param('workOrderId') workOrderId: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.suggestCrewsForOrder(
      workOrderId,
      limit,
    );
    return new ApiResponse(
      'Crew suggestions retrieved successfully',
      data,
      request.url,
    );
  }

  @Get('work-orders/:workOrderId/unified-assignment')
  @Permissions(66, 68, 75, 83, 88, 89)
  @ApiOperation({
    summary: 'Get unified assignment summary for a work order',
    description:
      'Shows primary crew, support crews, individual workers, reinforcement personnel, and response times.',
  })
  @ApiParam({ name: 'workOrderId', type: String })
  async getUnifiedOrderAssignment(
    @Req() request: AuthenticatedRequest,
    @Param('workOrderId') workOrderId: string,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.getUnifiedOrderAssignment(workOrderId);
    return new ApiResponse(
      'Unified order assignment retrieved successfully',
      data,
      request.url,
    );
  }

  // ── Dispatch & Assignment Operations (static paths before :crewId) ────────

  @Post('dispatch/assign-order')
  @Permissions(68, 75, 83)
  @ApiOperation({
    summary: 'Assign a crew (primary or support) to a work order',
  })
  @ApiBody({ type: AssignCrewToOrderGatewayRequest })
  async assignCrewToOrder(
    @Body() payload: AssignCrewToOrderGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.assignCrewToOrder(
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew assigned to work order successfully',
      data,
      request.url,
    );
  }

  @Post('dispatch/unassign-order')
  @Permissions(68, 75, 83)
  @ApiOperation({
    summary: 'Unassign or reassign a crew from a work order',
  })
  @ApiBody({ type: UnassignCrewFromOrderGatewayRequest })
  async unassignCrewFromOrder(
    @Body() payload: UnassignCrewFromOrderGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.unassignCrewFromOrder(
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew unassigned from work order successfully',
      data,
      request.url,
    );
  }

  @Patch('assignments/:assignmentId/status')
  @Permissions(68, 75, 83, 89)
  @ApiOperation({
    summary: 'Update field tracking status of a crew assignment',
  })
  @ApiParam({ name: 'assignmentId', type: String })
  @ApiBody({ type: UpdateCrewAssignmentStatusGatewayRequest })
  async updateCrewAssignmentStatus(
    @Param('assignmentId') assignmentId: string,
    @Body() payload: UpdateCrewAssignmentStatusGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.updateCrewAssignmentStatus(
      assignmentId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew assignment status updated successfully',
      data,
      request.url,
    );
  }

  // ── Core CRUD on Crews ────────────────────────────────────────────────────

  @Get()
  @Permissions(66, 68, 75, 83, 88, 89)
  @ApiOperation({ summary: 'List crews with optional filters' })
  async findAllCrews(
    @Query() query: FindCrewsQueryGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.findAllCrews(query);
    return new ApiResponse('Crews retrieved successfully', data, request.url);
  }

  @Post()
  @Permissions(68, 75, 83)
  @ApiOperation({
    summary: 'Create a new crew with initial members, specialties, zones, and resources',
  })
  @ApiBody({ type: CreateCrewGatewayRequest })
  async createCrew(
    @Body() payload: CreateCrewGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.createCrew(
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse('Crew created successfully', data, request.url);
  }

  @Get(':crewId')
  @Permissions(66, 68, 75, 83, 88, 89)
  @ApiOperation({
    summary: 'Get complete detail of a crew',
    description:
      'Includes crew profile, members, specialties, zones, resources, upcoming unavailabilities, and active assignments.',
  })
  @ApiParam({ name: 'crewId', type: String })
  async findCrewById(
    @Param('crewId') crewId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.findCrewById(crewId);
    return new ApiResponse(
      'Crew detail retrieved successfully',
      data,
      request.url,
    );
  }

  @Patch(':crewId')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Update crew profile and operational configuration' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: UpdateCrewGatewayRequest })
  async updateCrew(
    @Param('crewId') crewId: string,
    @Body() payload: UpdateCrewGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.updateCrew(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse('Crew updated successfully', data, request.url);
  }

  @Patch(':crewId/status')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Update operational status of a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: UpdateCrewStatusGatewayRequest })
  async updateCrewStatus(
    @Param('crewId') crewId: string,
    @Body() payload: UpdateCrewStatusGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.updateCrewStatus(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew status updated successfully',
      data,
      request.url,
    );
  }

  @Patch(':crewId/location')
  @Permissions(68, 75, 83, 89)
  @ApiOperation({ summary: 'Update last GPS coordinates of a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: UpdateCrewLocationGatewayRequest })
  async updateCrewLocation(
    @Param('crewId') crewId: string,
    @Body() payload: UpdateCrewLocationGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.updateCrewLocation(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew location updated successfully',
      data,
      request.url,
    );
  }

  @Delete(':crewId')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Soft delete a crew' })
  @ApiParam({ name: 'crewId', type: String })
  async deleteCrew(
    @Param('crewId') crewId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.deleteCrew(
      crewId,
      this.extractAuthUserId(request),
    );
    return new ApiResponse('Crew deleted successfully', data, request.url);
  }

  // ── Crew Composition, Specialties, Zones, Resources & Schedule ────────────

  @Post(':crewId/members')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Add or update a member in a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: AddCrewMemberGatewayRequest })
  async addCrewMember(
    @Param('crewId') crewId: string,
    @Body() payload: AddCrewMemberGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.addCrewMember(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew member added successfully',
      data,
      request.url,
    );
  }

  @Delete(':crewId/members/:workerId')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Remove a member from a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiParam({ name: 'workerId', type: String })
  @ApiQuery({ name: 'exitReason', required: false, type: String })
  async removeCrewMember(
    @Param('crewId') crewId: string,
    @Param('workerId') workerId: string,
    @Query() query: RemoveCrewMemberQueryGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.removeCrewMember(
      crewId,
      workerId,
      query?.exitReason,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew member removed successfully',
      data,
      request.url,
    );
  }

  @Put(':crewId/specialties')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Synchronize work type specialties of a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: SyncCrewSpecialtiesGatewayRequest })
  async syncCrewSpecialties(
    @Param('crewId') crewId: string,
    @Body() payload: SyncCrewSpecialtiesGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.syncCrewSpecialties(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew specialties synchronized successfully',
      data,
      request.url,
    );
  }

  @Put(':crewId/zones')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Synchronize coverage zones and hydrometric sectors of a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: SyncCrewZonesGatewayRequest })
  async syncCrewZones(
    @Param('crewId') crewId: string,
    @Body() payload: SyncCrewZonesGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.syncCrewZones(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew zones synchronized successfully',
      data,
      request.url,
    );
  }

  @Post(':crewId/resources')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Add a vehicle, machine, tool, or equipment resource to a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: AddCrewResourceGatewayRequest })
  async addCrewResource(
    @Param('crewId') crewId: string,
    @Body() payload: AddCrewResourceGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.addCrewResource(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew resource added successfully',
      data,
      request.url,
    );
  }

  @Delete(':crewId/resources/:resourceId')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Deactivate/remove a resource from a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiParam({ name: 'resourceId', type: String })
  async removeCrewResource(
    @Param('crewId') crewId: string,
    @Param('resourceId') resourceId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.removeCrewResource(
      crewId,
      resourceId,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew resource removed successfully',
      data,
      request.url,
    );
  }

  @Post(':crewId/unavailabilities')
  @Permissions(68, 75, 83)
  @ApiOperation({ summary: 'Register an operational unavailability block for a crew' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: CreateCrewUnavailabilityGatewayRequest })
  async createCrewUnavailability(
    @Param('crewId') crewId: string,
    @Body() payload: CreateCrewUnavailabilityGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.createCrewUnavailability(
      crewId,
      payload,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Crew unavailability registered successfully',
      data,
      request.url,
    );
  }

  @Post(':crewId/schedule-conflicts/check')
  @Permissions(66, 68, 75, 83)
  @ApiOperation({ summary: 'Check schedule conflicts for a crew in a time window' })
  @ApiParam({ name: 'crewId', type: String })
  @ApiBody({ type: CheckCrewScheduleConflictGatewayRequest })
  async checkScheduleConflicts(
    @Param('crewId') crewId: string,
    @Body() payload: CheckCrewScheduleConflictGatewayRequest,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.checkScheduleConflicts(
      crewId,
      payload,
    );
    return new ApiResponse(
      'Schedule conflict check completed successfully',
      data,
      request.url,
    );
  }

  @Post(':crewId/sync-pending-orders')
  @Permissions(68, 75, 83)
  @ApiOperation({
    summary: 'Synchronize current crew members into all pending assigned work orders',
  })
  @ApiParam({ name: 'crewId', type: String })
  async syncPendingOrdersMembers(
    @Param('crewId') crewId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ApiResponse> {
    const data = await this.crewsService.syncPendingOrdersMembers(
      crewId,
      this.extractAuthUserId(request),
    );
    return new ApiResponse(
      'Pending work orders synchronized with crew members successfully',
      data,
      request.url,
    );
  }
}
