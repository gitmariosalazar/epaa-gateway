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
import { LEGACY_CONNECTION_PATTERNS } from '../../application/constants/legacy-registry-patterns.constants';
import { LegacyGatewayErrorHelper } from '../../application/helpers/legacy-gateway-error.helper';
import {
  CreateLegacyConnectionGatewayDto,
  FindLegacyConnectionsQueryDto,
  UpdateLegacyConnectionGatewayDto,
} from '../../domain/schemas/dto/request/legacy-connection.gateway.dto';
import {
  DeleteLegacyRecordGatewayResponse,
  LegacyConnectionGatewayResponse,
  PaginatedLegacyConnectionsGatewayResponse,
} from '../../domain/schemas/dto/response/legacy-registry.gateway.response';

@Controller('legacy-connections')
@ApiTags('Connections (AP_ACOMETIDAS) - Legacy (SQL Server 2000 & 2022)')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class LegacyConnectionGatewayController {
  private readonly logger = new Logger(LegacyConnectionGatewayController.name);

  constructor(
    @Inject(environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT)
    private readonly legacyClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'GET - List Connections (dbo.AP_ACOMETIDAS Legacy)',
    description:
      'Lista acometidas de dbo.AP_ACOMETIDAS con filtros opcionales y paginación.',
  })
  @ApiOkResponse({ type: PaginatedLegacyConnectionsGatewayResponse })
  public async findAll(
    @Req() request: Request,
    @Query() query: FindLegacyConnectionsQueryDto,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<PaginatedLegacyConnectionsGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_CONNECTION_PATTERNS.FIND_ALL,
            query ?? {},
          ),
        );

      return new ApiResponse(
        'Legacy connections retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.items.length,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findAll', error);
    }
  }

  @Get('by-citizen/:cedula')
  @ApiOperation({
    summary: 'GET - Find Connections by Citizen Cedula (Legacy)',
    description:
      'Lista todas las acometidas asociadas a una cédula en dbo.AP_ACOMETIDAS.',
  })
  @ApiParam({ name: 'cedula', example: '1001667532' })
  @ApiOkResponse({ type: LegacyConnectionGatewayResponse, isArray: true })
  public async findByCitizen(
    @Req() request: Request,
    @Param('cedula') cedula: string,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyConnectionGatewayResponse[]>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CONNECTION_PATTERNS.FIND_BY_CITIZEN,
          { cedula },
        ),
      );

      return new ApiResponse(
        'Legacy citizen connections retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findByCitizen', error);
    }
  }

  @Get(':claveCatastral')
  @ApiOperation({
    summary: 'GET - Find Connection by clave_catastral (Legacy)',
    description:
      'Obtiene una acometida específica por su clave_catastral en dbo.AP_ACOMETIDAS.',
  })
  @ApiParam({ name: 'claveCatastral', example: '14-293' })
  @ApiOkResponse({ type: LegacyConnectionGatewayResponse })
  public async findByKey(
    @Req() request: Request,
    @Param('claveCatastral') claveCatastral: string,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyConnectionGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CONNECTION_PATTERNS.FIND_BY_KEY,
          { claveCatastral },
        ),
      );

      return new ApiResponse(
        'Legacy connection retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findByKey', error);
    }
  }

  @Post()
  @ApiOperation({
    summary: 'POST - Create Connection (dbo.AP_ACOMETIDAS Legacy)',
    description:
      'Crea una nueva acometida en dbo.AP_ACOMETIDAS verificando existencia del ciudadano y unicidad de clave_catastral / (Sector, Cuenta).',
  })
  @ApiCreatedResponse({ type: LegacyConnectionGatewayResponse })
  public async create(
    @Req() request: Request,
    @Body() body: CreateLegacyConnectionGatewayDto,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyConnectionGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CONNECTION_PATTERNS.CREATE,
          body,
        ),
      );

      return new ApiResponse(
        'Legacy connection created successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'create', error);
    }
  }

  @Put(':claveCatastral')
  @ApiOperation({
    summary: 'PUT - Update Connection (dbo.AP_ACOMETIDAS Legacy)',
    description:
      'Actualiza parcialmente los campos enviados de una acometida en dbo.AP_ACOMETIDAS.',
  })
  @ApiParam({ name: 'claveCatastral', example: '14-293' })
  @ApiOkResponse({ type: LegacyConnectionGatewayResponse })
  public async update(
    @Req() request: Request,
    @Param('claveCatastral') claveCatastral: string,
    @Body() body: UpdateLegacyConnectionGatewayDto,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyConnectionGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_CONNECTION_PATTERNS.UPDATE,
          { claveCatastral, data: body },
        ),
      );

      return new ApiResponse(
        'Legacy connection updated successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'update', error);
    }
  }

  @Delete(':claveCatastral')
  @ApiOperation({
    summary: 'DELETE - Delete Connection (dbo.AP_ACOMETIDAS Legacy)',
    description:
      'Elimina una acometida en dbo.AP_ACOMETIDAS si no posee dependencias referenciales.',
  })
  @ApiParam({ name: 'claveCatastral', example: '14-293' })
  @ApiOkResponse({ type: DeleteLegacyRecordGatewayResponse })
  public async delete(
    @Req() request: Request,
    @Param('claveCatastral') claveCatastral: string,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<DeleteLegacyRecordGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_CONNECTION_PATTERNS.DELETE,
            { claveCatastral },
          ),
        );

      return new ApiResponse(
        'Legacy connection deleted successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'delete', error);
    }
  }
}
