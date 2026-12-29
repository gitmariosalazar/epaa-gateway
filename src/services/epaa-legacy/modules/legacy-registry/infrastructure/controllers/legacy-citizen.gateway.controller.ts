import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Logger,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { environments } from '../../../../../../settings/environments/environments';
import { statusCode } from '../../../../../../settings/environments/status-code';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { LEGACY_CITIZEN_PATTERNS } from '../../application/constants/legacy-registry-patterns.constants';
import { LegacyGatewayErrorHelper } from '../../application/helpers/legacy-gateway-error.helper';
import {
  CreateLegacyCitizenGatewayDto,
  FindLegacyCitizensQueryDto,
  UpdateLegacyCitizenGatewayDto,
} from '../../domain/schemas/dto/request/legacy-citizen.gateway.dto';
import {
  DeleteLegacyRecordGatewayResponse,
  LegacyCitizenGatewayResponse,
  PaginatedLegacyCitizensGatewayResponse,
} from '../../domain/schemas/dto/response/legacy-registry.gateway.response';

@Controller('legacy-citizens')
@ApiTags('Citizens - Legacy (SQL Server 2000 & 2022)')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class LegacyCitizenGatewayController {
  private readonly logger = new Logger(LegacyCitizenGatewayController.name);

  constructor(
    @Inject(environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT)
    private readonly legacyClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'GET - List Citizens (dbo.CIUDADANO Legacy)',
    description:
      'Lista ciudadanos de dbo.CIUDADANO con filtros opcionales y paginación.',
  })
  @ApiOkResponse({ type: PaginatedLegacyCitizensGatewayResponse })
  public async findAll(
    @Req() request: Request,
    @Query() query: FindLegacyCitizensQueryDto,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<PaginatedLegacyCitizensGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_CITIZEN_PATTERNS.FIND_ALL,
            query ?? {},
          ),
        );

      return new ApiResponse(
        'Legacy citizens retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.items.length,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findAll', error);
    }
  }

  @Get(':cedula')
  @ApiOperation({
    summary: 'GET - Find Citizen by CED_IDENT_CIUDADANO (Legacy)',
    description: 'Obtiene un ciudadano específico por su cédula en dbo.CIUDADANO.',
  })
  @ApiParam({ name: 'cedula', example: '1001667532' })
  @ApiOkResponse({ type: LegacyCitizenGatewayResponse })
  public async findById(
    @Req() request: Request,
    @Param('cedula') cedula: string,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyCitizenGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CITIZEN_PATTERNS.FIND_BY_ID,
          { cedula },
        ),
      );

      return new ApiResponse(
        'Legacy citizen retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findById', error);
    }
  }

  @Post()
  @ApiOperation({
    summary: 'POST - Create Citizen (dbo.CIUDADANO Legacy)',
    description: 'Crea un nuevo ciudadano en dbo.CIUDADANO (SQL Server 2000 / 2022).',
  })
  @ApiCreatedResponse({ type: LegacyCitizenGatewayResponse })
  public async create(
    @Req() request: Request,
    @Body() body: CreateLegacyCitizenGatewayDto,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyCitizenGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CITIZEN_PATTERNS.CREATE,
          body,
        ),
      );

      return new ApiResponse(
        'Legacy citizen created successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'create', error);
    }
  }

  @Put(':cedula')
  @ApiOperation({
    summary: 'PUT - Update Citizen (dbo.CIUDADANO Legacy)',
    description:
      'Actualiza parcialmente los campos enviados de un ciudadano en dbo.CIUDADANO.',
  })
  @ApiParam({ name: 'cedula', example: '1001667532' })
  @ApiOkResponse({ type: LegacyCitizenGatewayResponse })
  public async update(
    @Req() request: Request,
    @Param('cedula') cedula: string,
    @Body() body: UpdateLegacyCitizenGatewayDto,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyCitizenGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CITIZEN_PATTERNS.UPDATE,
          { cedula, data: body },
        ),
      );

      return new ApiResponse(
        'Legacy citizen updated successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'update', error);
    }
  }

  @Delete(':cedula')
  @ApiOperation({
    summary: 'DELETE - Delete Citizen (dbo.CIUDADANO Legacy)',
    description:
      'Elimina un ciudadano en dbo.CIUDADANO si no posee acometidas vinculadas.',
  })
  @ApiParam({ name: 'cedula', example: '1001667532' })
  @ApiOkResponse({ type: DeleteLegacyRecordGatewayResponse })
  public async delete(
    @Req() request: Request,
    @Param('cedula') cedula: string,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<DeleteLegacyRecordGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_CITIZEN_PATTERNS.DELETE,
            { cedula },
          ),
        );

      return new ApiResponse(
        'Legacy citizen deleted successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'delete', error);
    }
  }
}
