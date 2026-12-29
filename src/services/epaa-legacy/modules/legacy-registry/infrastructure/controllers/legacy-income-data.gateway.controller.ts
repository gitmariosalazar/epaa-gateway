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
import { LEGACY_INCOME_DATA_PATTERNS } from '../../application/constants/legacy-registry-patterns.constants';
import { LegacyGatewayErrorHelper } from '../../application/helpers/legacy-gateway-error.helper';
import {
  CreateLegacyIncomeDataGatewayDto,
  FindLegacyIncomeDataQueryDto,
  UpdateLegacyIncomeDataGatewayDto,
} from '../../domain/schemas/dto/request/legacy-income-data.gateway.dto';
import {
  LegacyIncomeDataGatewayResponse,
  PaginatedLegacyIncomeDataGatewayResponse,
} from '../../domain/schemas/dto/response/legacy-income-data.gateway.response';
import { DeleteLegacyRecordGatewayResponse } from '../../domain/schemas/dto/response/legacy-registry.gateway.response';

@Controller('legacy-income-data')
@ApiTags('Income Data (Datos_ingreso) - Legacy (SQL Server 2000 & 2022)')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class LegacyIncomeDataGatewayController {
  private readonly logger = new Logger(LegacyIncomeDataGatewayController.name);

  constructor(
    @Inject(environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT)
    private readonly legacyClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'GET - List Income Data (dbo.Datos_ingreso Legacy)',
    description:
      'Lista registros de dbo.Datos_ingreso con filtros opcionales (cliente, título, clave catastral, estado, rango de fechas) y paginación.',
  })
  @ApiOkResponse({ type: PaginatedLegacyIncomeDataGatewayResponse })
  public async findAll(
    @Req() request: Request,
    @Query() query: FindLegacyIncomeDataQueryDto,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<PaginatedLegacyIncomeDataGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_INCOME_DATA_PATTERNS.FIND_ALL,
            query ?? {},
          ),
        );

      return new ApiResponse(
        'Legacy income data retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.items.length,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findAll', error);
    }
  }

  @Get('by-client/:codClienteIngreso')
  @ApiOperation({
    summary: 'GET - List Income Data by Client ID (dbo.Datos_ingreso Legacy)',
    description:
      'Lista registros de dbo.Datos_ingreso filtrados por CodCliente_Ingreso con filtros opcionales de fechas/título/estado.',
  })
  @ApiParam({ name: 'codClienteIngreso', example: '1002413738' })
  @ApiOkResponse({ type: PaginatedLegacyIncomeDataGatewayResponse })
  public async findByClient(
    @Req() request: Request,
    @Param('codClienteIngreso') codClienteIngreso: string,
    @Query() query: FindLegacyIncomeDataQueryDto,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<PaginatedLegacyIncomeDataGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_INCOME_DATA_PATTERNS.FIND_BY_CLIENT,
            { ...(query ?? {}), codClienteIngreso },
          ),
        );

      return new ApiResponse(
        'Legacy income data by client retrieved successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
        response.items.length,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'findByClient', error);
    }
  }

  @Get(':codIngreso')
  @ApiOperation({
    summary: 'GET - Find Income Data by Cod_Ingreso (Legacy)',
    description: 'Obtiene un registro de dbo.Datos_ingreso por su Cod_Ingreso.',
  })
  @ApiParam({ name: 'codIngreso', example: '3095500' })
  @ApiOkResponse({ type: LegacyIncomeDataGatewayResponse })
  public async findById(
    @Req() request: Request,
    @Param('codIngreso') codIngreso: string,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyIncomeDataGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_INCOME_DATA_PATTERNS.FIND_BY_ID,
          { codIngreso },
        ),
      );

      return new ApiResponse(
        'Legacy income data record retrieved successfully!',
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
    summary: 'POST - Create Income Data (dbo.Datos_ingreso Legacy)',
    description:
      'Crea un nuevo registro en dbo.Datos_ingreso (SQL Server 2000 / 2022). La columna computada Recargo es calculada automáticamente por SQL Server.',
  })
  @ApiCreatedResponse({ type: LegacyIncomeDataGatewayResponse })
  public async create(
    @Req() request: Request,
    @Body() body: CreateLegacyIncomeDataGatewayDto,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyIncomeDataGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_INCOME_DATA_PATTERNS.CREATE,
          body,
        ),
      );

      return new ApiResponse(
        'Legacy income data created successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'create', error);
    }
  }

  @Put(':codIngreso')
  @ApiOperation({
    summary: 'PUT - Update Income Data (dbo.Datos_ingreso Legacy)',
    description:
      'Actualiza parcialmente un registro de dbo.Datos_ingreso por Cod_Ingreso (SQL Server 2000 / 2022).',
  })
  @ApiParam({ name: 'codIngreso', example: '3095500' })
  @ApiOkResponse({ type: LegacyIncomeDataGatewayResponse })
  public async update(
    @Req() request: Request,
    @Param('codIngreso') codIngreso: string,
    @Body() body: UpdateLegacyIncomeDataGatewayDto,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest<LegacyIncomeDataGatewayResponse>(
        this.kafkaProxy.send(
          this.legacyClient,
          LEGACY_INCOME_DATA_PATTERNS.UPDATE,
          { codIngreso, data: body },
        ),
      );

      return new ApiResponse(
        'Legacy income data updated successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'update', error);
    }
  }

  @Delete(':codIngreso')
  @ApiOperation({
    summary: 'DELETE - Delete Income Data (dbo.Datos_ingreso Legacy)',
    description:
      'Elimina un registro de dbo.Datos_ingreso por Cod_Ingreso si no tiene dependencias referenciales.',
  })
  @ApiParam({ name: 'codIngreso', example: '3095500' })
  @ApiOkResponse({ type: DeleteLegacyRecordGatewayResponse })
  public async delete(
    @Req() request: Request,
    @Param('codIngreso') codIngreso: string,
  ): Promise<ApiResponse> {
    try {
      const response =
        await sendKafkaRequest<DeleteLegacyRecordGatewayResponse>(
          this.kafkaProxy.send(
            this.legacyClient,
            LEGACY_INCOME_DATA_PATTERNS.DELETE,
            { codIngreso },
          ),
        );

      return new ApiResponse(
        'Legacy income data deleted successfully!',
        response,
        request.url,
        statusCode.SUCCESS,
      );
    } catch (error: unknown) {
      LegacyGatewayErrorHelper.handle(this.logger, 'delete', error);
    }
  }
}
