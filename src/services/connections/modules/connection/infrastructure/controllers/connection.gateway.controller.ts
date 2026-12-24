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
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import {
  FilesInterceptor,
  FileFieldsInterceptor,
} from '@nestjs/platform-express';
import { environments } from '../../../../../../settings/environments/environments';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { CreateConnectionRequest } from '../../domain/schemas/dto/request/create.connection.request';
import { MeterChangeDetail } from '../../domain/schemas/dto/request/change-meter.connection.request';
import {
  AdvanceDashboardStatsPayload,
  AdvanceDashboardStatsQueryDto,
  DashboardUpdatedRecordsPayload,
  DashboardUpdatedRecordsQueryDto,
} from '../../domain/schemas/dto/request/advance-dashboard-stats.query.dto';
import {
  DashboardAdvanceResponse,
  DashboardUpdatedRecordsResponse,
  LiveMapConnectionResponse,
} from '../../domain/schemas/dto/response/dashboard.response';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { AllowedUserTypes } from '../../../../../../auth/decorator/allowed-user-types.decorator';
import {
  ConnectionAndPropertyResponse,
  ConnectionResponse,
  MeterChangeResponse,
  PropertyWithClientResponse,
  UpdateConnectionBasicResponse,
} from '../../domain/schemas/dto/response/connection.response';
import {
  ClientDashboardResponse,
  ConnectionDashboardResponse,
} from '../../domain/schemas/dto/response/view-dashboard.response';
import { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import {
  CONNECTION_REALTIME_NOTIFIER_PORT,
  IConnectionRealtimeNotifierPort,
} from '../../application/ports/connection-realtime-notifier.port';

@Controller('connections')
@ApiTags('Connections Gateway')
//@ApiBearerAuth()
//@UseGuards(AuthGuard)
export class ConnectionGatewayController {
  private readonly logger: Logger = new Logger(
    ConnectionGatewayController.name,
  );

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly connectionKafkaClient: ClientKafka,
    @Inject(CONNECTION_REALTIME_NOTIFIER_PORT)
    private readonly connectionRealtimeNotifier: IConnectionRealtimeNotifierPort,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  @Get('dashboard/advancement-stats')
  @ApiOperation({
    summary: 'Method GET - Get advancement dashboard stats',
    description:
      'Retrieves consolidated stats for the connections advancement dashboard, including facade coverage, meter updates, route locations, sector/zone scoping, and date-filtered updates across acometida, ciudadano, empresa, and predio tables.',
  })
  async getAdvanceDashboardStats(
    @Req() request: Request,
    @Query() query: AdvanceDashboardStatsQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload: AdvanceDashboardStatsPayload = {
        ...(query.date ? { date: query.date } : {}),
        ...(query.startDate ? { startDate: query.startDate } : {}),
        ...(query.endDate ? { endDate: query.endDate } : {}),
        ...(query.sector !== undefined ? { sector: query.sector } : {}),
        ...(query.zoneId !== undefined ? { zoneId: query.zoneId } : {}),
      };
      this.logger.log(
        `Received request to get advancement dashboard stats with filter: ${JSON.stringify(payload)}`,
      );
      const response: DashboardAdvanceResponse =
        await sendKafkaRequest<DashboardAdvanceResponse>(
          this.kafkaProxy.send(
            this.connectionKafkaClient,
            'connections.get-advance-dashboard-stats',
            payload,
          ),
        );
      return new ApiResponse(
        `Dashboard stats retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error: unknown) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('dashboard/updated-records')
  @ApiOperation({
    summary: 'Method GET - List updated records for dashboard drill-down',
    description:
      'Retrieves paginated records updated on a given date or range across acometida, ciudadano, empresa, and predio tables, with optional sector, facade, and search filters.',
  })
  async getDashboardUpdatedRecords(
    @Req() request: Request,
    @Query() query: DashboardUpdatedRecordsQueryDto,
  ): Promise<ApiResponse> {
    try {
      const payload: DashboardUpdatedRecordsPayload = {
        ...(query.date ? { date: query.date } : {}),
        ...(query.startDate ? { startDate: query.startDate } : {}),
        ...(query.endDate ? { endDate: query.endDate } : {}),
        ...(query.entity ? { entity: query.entity } : {}),
        ...(query.sector !== undefined ? { sector: query.sector } : {}),
        ...(query.hasFacade ? { hasFacade: query.hasFacade } : {}),
        ...(query.search ? { search: query.search } : {}),
        ...(query.limit !== undefined ? { limit: query.limit } : {}),
        ...(query.offset !== undefined ? { offset: query.offset } : {}),
      };
      this.logger.log(
        `Received request to list dashboard updated records with filter: ${JSON.stringify(payload)}`,
      );
      const response: DashboardUpdatedRecordsResponse =
        await sendKafkaRequest<DashboardUpdatedRecordsResponse>(
          this.kafkaProxy.send(
            this.connectionKafkaClient,
            'connections.get-dashboard-updated-records',
            payload,
          ),
        );
      return new ApiResponse(
        `Dashboard updated records retrieved successfully!`,
        response,
        request.url,
        200,
        response.total,
      );
    } catch (error: unknown) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('get-customer-dashboard/:clientId')
  @ApiOperation({
    summary: 'Method GET - Get customer dashboard',
    description: 'Retrieves consolidated dashboard for a specific client',
  })
  async getCustomerDashboard(
    @Req() request: Request,
    @Param('clientId') clientId: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get customer dashboard for client ID: ${clientId}`,
      );
      const response: any = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-customer-dashboard',
          clientId,
        ),
      );
      return new ApiResponse(
        `Customer dashboard retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('live-update-map-connections')
  @ApiOperation({
    summary: 'Method GET - Get live update map connections',
    description: 'Retrieves live update map connections',
  })
  async getLiveUpdateMapConnections(
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(`Received request to get live update map connections`);
      const response: LiveMapConnectionResponse[] = await sendKafkaRequest<
        LiveMapConnectionResponse[]
      >(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-live-update-map-connections',
          {},
        ),
      );
      return new ApiResponse(
        `Live update map connections retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post('create-connection')
  @ApiOperation({
    summary: 'Method POST - Create a new connection',
    description:
      'The endpoint allows you to create a new connection in the system',
  })
  async createConnection(
    @Req() request: Request,
    @Body() connection: CreateConnectionRequest,
  ): Promise<ApiResponse> {
    try {
      const authUser: AccessTokenPayload =
        ((request as any)['user'] as AccessTokenPayload) ?? {};
      connection.userId = authUser?.sub;

      this.logger.log(
        `Received request to create connection: ${JSON.stringify(connection)}`,
      );
      const response: ConnectionResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.create-connection',
          connection,
        ),
      );
      this.connectionRealtimeNotifier.notifyConnectionCreated({
        connectionId: response.connectionId,
        sector: response.connectionSector,
        action: 'created',
      });
      return new ApiResponse(
        `Connection created successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Put('update-connection/:connectionId')
  @ApiOperation({
    summary: 'Method PUT - Update an existing connection',
    description:
      'The endpoint allows you to update an existing connection in the system',
  })
  async updateConnection(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
    @Body() connection: CreateConnectionRequest,
  ): Promise<ApiResponse> {
    try {
      const authUser: AccessTokenPayload =
        ((request as any)['user'] as AccessTokenPayload) ?? {};
      connection.userId = authUser?.sub;

      this.logger.log(
        `Received request to update connection ${connectionId}: ${JSON.stringify(connection)}`,
      );
      const response: ConnectionResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.update-connection',
          {
            connectionId,
            connection,
          },
        ),
      );

      this.connectionRealtimeNotifier.notifyConnectionUpdated({
        connectionId: response.connectionId,
        sector: response.connectionSector,
        action: 'updated',
      });

      return new ApiResponse(
        `Connection updated successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Put('update-connection-basic/:connectionId')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'photosFacade', maxCount: 10 },
      { name: 'photosMeter', maxCount: 10 },
    ]),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        meterNumber: {
          type: 'string',
          description: 'Nuevo número de medidor (opcional)',
          example: 'MTR-789012',
        },
        description: {
          type: 'string',
          description:
            'Observación del cambio (opcional). Se guarda como "observaciones" en el historial de medidores cuando meterNumber cambia.',
          example: 'Medidor nuevo',
        },
        photosFacadeDescriptions: {
          type: 'string',
          description:
            'JSON string con un array de descripciones alineado por índice a "photosFacade" (opcional). Ej: ["Fachada frontal"]',
        },
        photosMeterDescriptions: {
          type: 'string',
          description:
            'JSON string con un array de descripciones alineado por índice a "photosMeter" (opcional). Ej: ["Medidor instalado"]',
        },
        photosFacade: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Fotos de la fachada de la conexión (opcional, máx. 10)',
        },
        photosMeter: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Fotos del medidor (opcional, máx. 10)',
        },
      },
    },
  })
  @ApiOperation({
    summary:
      'Method PUT - Basic update of a connection (meter number + facade/meter photos)',
    description:
      'Actualiza opcionalmente el número de medidor de una acometida y adjunta fotos de fachada/medidor clasificadas por tipo_foto en foto_acometida. Si el número de medidor cambia, se registra automáticamente en historial_medidores (igual que change-meter), pero NO se guarda evidencia en foto_cambio_medidor (esa tabla es exclusiva del flujo de change-meter).',
  })
  async updateConnectionBasic(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
    @Body() body: Record<string, string>,
    @UploadedFiles()
    files: {
      photosFacade?: Express.Multer.File[];
      photosMeter?: Express.Multer.File[];
    },
  ): Promise<ApiResponse> {
    try {
      const buildPhotos = (
        list?: Express.Multer.File[],
        descriptionsRaw?: string,
      ) => {
        const descriptions: string[] = descriptionsRaw
          ? JSON.parse(descriptionsRaw)
          : [];
        return (list ?? []).map((file, index) => ({
          fileBase64: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
          originalName: file.originalname,
          mimeType: file.mimetype,
          description: descriptions[index] ?? null,
        }));
      };

      const photosFacade = buildPhotos(
        files?.photosFacade,
        body.photosFacadeDescriptions,
      );
      const photosMeter = buildPhotos(
        files?.photosMeter,
        body.photosMeterDescriptions,
      );

      const authUser: AccessTokenPayload =
        ((request as any)['user'] as AccessTokenPayload) ?? {};

      this.logger.log(
        `Received request to basic-update connection ${connectionId}`,
      );

      const response: UpdateConnectionBasicResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.update-connection-basic',
          {
            connectionId,
            meterNumber: body.meterNumber,
            description: body.description,
            photosFacade,
            photosMeter,
            userId: authUser?.sub,
          },
        ),
      );

      return new ApiResponse(
        `Connection ${connectionId} updated successfully (basic update)!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post('change-meter-by-reader/:connectionId')
  @UseInterceptors(FilesInterceptor('images', 10))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['changeDetail'],
      properties: {
        changeDetail: {
          type: 'string',
          description:
            'JSON string con MeterChangeDetail (clave_catastral, numero_medidor, serie, ubicacion, observaciones, medidor_anterior, medidor_nuevo). medidor_nuevo.numero_medidor es obligatorio.',
          example:
            '{"clave_catastral":"","numero_medidor":"","serie":"","ubicacion":"","observaciones":"","medidor_anterior":{"numero_medidor":"MTR-123456","ultima_lectura":1520,"fecha_ultima_lectura":"2026-07-15T00:00:00.000Z"},"medidor_nuevo":{"numero_medidor":"MTR-789012","lectura_anterior":1520,"lectura_actual":0,"fecha_ultima_lectura":"2026-08-17T00:00:00.000Z"}}',
        },
        imageDescriptions: {
          type: 'string',
          description:
            'JSON string con un array de descripciones alineado por índice a "images" (opcional). Ej: ["Medidor viejo dañado","Medidor nuevo instalado"]',
        },
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description:
            'Fotos/evidencias del cambio de medidor (opcional, máx. 10)',
        },
      },
    },
  })
  @ApiOperation({
    summary: 'Method POST - Change the meter of a connection',
    description:
      'Actualiza el número de medidor de una acometida, registra el cambio en el historial de medidores y adjunta evidencias fotográficas.',
  })
  async changeMeterByReader(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
    @Body() body: Record<string, string>,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<ApiResponse> {
    try {
      if (!body.changeDetail) {
        throw new BadRequestException('changeDetail es obligatorio');
      }

      const authUser: AccessTokenPayload =
        ((request as any)['user'] as AccessTokenPayload) ?? {};
      const userIdCreator = authUser?.sub;

      const changeDetail: MeterChangeDetail = JSON.parse(body.changeDetail);
      changeDetail.user_id = userIdCreator; // Asignar el user_id al detalle del cambio
      const descriptions: string[] = body.imageDescriptions
        ? JSON.parse(body.imageDescriptions)
        : [];

      const images = (files ?? []).map((file, index) => ({
        fileBase64: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
        originalName: file.originalname,
        mimeType: file.mimetype,
        description: descriptions[index] ?? null,
      }));

      this.logger.log(
        `Received request to change meter for connection ${connectionId}`,
      );

      const response: MeterChangeResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.update-meter-by-reader',
          {
            connectionId,
            changeDetail,
            images,
          },
        ),
      );

      this.connectionRealtimeNotifier.notifyConnectionUpdated({
        connectionId: response.connectionId,
        sector: Number(response.connectionId.split('-')[0]),
        action: 'updated',
      });

      return new ApiResponse(
        `Meter changed successfully for connection ${connectionId}!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post('change-meter/:connectionId')
  @UseInterceptors(FilesInterceptor('images', 10))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['changeDetail'],
      properties: {
        changeDetail: {
          type: 'string',
          description:
            'JSON string con MeterChangeDetail (clave_catastral, numero_medidor, serie, ubicacion, observaciones, medidor_anterior, medidor_nuevo). medidor_nuevo.numero_medidor es obligatorio.',
          example:
            '{"clave_catastral":"","numero_medidor":"","serie":"","ubicacion":"","observaciones":"","medidor_anterior":{"numero_medidor":"MTR-123456","ultima_lectura":1520,"fecha_ultima_lectura":"2026-07-15T00:00:00.000Z"},"medidor_nuevo":{"numero_medidor":"MTR-789012","lectura_anterior":1520,"lectura_actual":0,"fecha_ultima_lectura":"2026-08-17T00:00:00.000Z"}}',
        },
        imageDescriptions: {
          type: 'string',
          description:
            'JSON string con un array de descripciones alineado por índice a "images" (opcional). Ej: ["Medidor viejo dañado","Medidor nuevo instalado"]',
        },
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description:
            'Fotos/evidencias del cambio de medidor (opcional, máx. 10)',
        },
      },
    },
  })
  @ApiOperation({
    summary: 'Method POST - Change the meter of a connection',
    description:
      'Actualiza el número de medidor de una acometida, registra el cambio en el historial de medidores y adjunta evidencias fotográficas.',
  })
  async changeMeter(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
    @Body() body: Record<string, string>,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<ApiResponse> {
    try {
      if (!body.changeDetail) {
        throw new BadRequestException('changeDetail es obligatorio');
      }

      const authUser: AccessTokenPayload =
        ((request as any)['user'] as AccessTokenPayload) ?? {};
      const userIdCreator = authUser?.sub;

      const changeDetail: MeterChangeDetail = JSON.parse(body.changeDetail);
      changeDetail.user_id = userIdCreator; // Asignar el user_id al detalle del cambio
      const descriptions: string[] = body.imageDescriptions
        ? JSON.parse(body.imageDescriptions)
        : [];

      const images = (files ?? []).map((file, index) => ({
        fileBase64: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
        originalName: file.originalname,
        mimeType: file.mimetype,
        description: descriptions[index] ?? null,
      }));

      this.logger.log(
        `Received request to change meter for connection ${connectionId}`,
      );

      const response: MeterChangeResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.change-meter',
          {
            connectionId,
            changeDetail,
            images,
          },
        ),
      );

      this.connectionRealtimeNotifier.notifyConnectionUpdated({
        connectionId: response.connectionId,
        sector: Number(response.connectionId.split('-')[0]),
        action: 'updated',
      });

      return new ApiResponse(
        `Meter changed successfully for connection ${connectionId}!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('get-connection/:connectionId')
  @ApiOperation({
    summary: 'Method GET - Get connection by ID',
    description: 'The endpoint allows you to retrieve a connection by its ID',
  })
  async getConnectionById(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get connection by ID: ${connectionId}`,
      );
      const response: ConnectionResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-connection-by-id',
          connectionId,
        ),
      );
      return new ApiResponse(
        `Connection retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('find-connections-by-sector/:sector')
  @ApiOperation({
    summary: 'Method GET - Find connections by sector',
    description: 'The endpoint allows you to find connections by their sector',
  })
  async findConnectionsBySector(
    @Req() request: Request,
    @Param('sector') sector: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to find connections by sector: ${sector} with limit=${limit} and offset=${offset}`,
      );
      const response: ConnectionResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.find-connections-by-sector',
          {
            sector,
            limit,
            offset,
          },
        ),
      );
      return new ApiResponse(
        `Connections found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('find-connections-by-client-id/:clientId')
  @ApiOperation({
    summary: 'Method GET - Find connections by client ID',
    description:
      'The endpoint allows you to find connections by their client ID',
  })
  async findConnectionsByClientId(
    @Req() request: Request,
    @Param('clientId') clientId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to find connections by client ID: ${clientId} with limit=${limit} and offset=${offset}`,
      );
      const response: ConnectionResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.find-connections-by-client-id',
          {
            clientId,
            limit,
            offset,
          },
        ),
      );
      return new ApiResponse(
        `Connections found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('get-all-connections')
  @ApiOperation({
    summary: 'Method GET - Get all connections',
    description:
      'The endpoint allows you to retrieve all connections with pagination',
  })
  async getAllConnections(
    @Req() request: Request,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get all connections with limit=${limit} and offset=${offset}`,
      );
      const response: ConnectionResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-all-connections',
          {
            limit,
            offset,
          },
        ),
      );
      return new ApiResponse(
        `Connections retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Delete('delete-connection/:connectionId')
  @ApiOperation({
    summary: 'Method DELETE - Delete a connection',
    description: 'The endpoint allows you to delete a connection by its ID',
  })
  async deleteConnection(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(`Received request to delete connection: ${connectionId}`);
      const response: boolean = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.delete-connection',
          connectionId,
        ),
      );
      this.logger.log(
        `Connection deleted successfully: ${JSON.stringify(response)}`,
      );
      return new ApiResponse(
        `Connection deleted successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('verify-connection-exists/:connectionId')
  @ApiOperation({
    summary: 'Method GET - Verify if a connection exists',
    description:
      'The endpoint allows you to verify if a connection exists by its ID',
  })
  async verifyConnectionExists(
    @Req() request: Request,
    @Param('connectionId') connectionId: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to verify if connection exists: ${connectionId}`,
      );
      const response: boolean = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.verify-connection-exists',
          connectionId,
        ),
      );
      this.logger.log(
        `Connection existence verified successfully: ${JSON.stringify(response)}`,
      );
      return new ApiResponse(
        `Connection existence verified successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('find-connection-by-property-cadastral-key/:cadastralKey')
  @ApiOperation({
    summary: 'Method GET - Find connection and property by cadastral key',
    description:
      'The endpoint allows you to find a connection and its associated property using the property cadastral key',
  })
  async getConnectionByPropertyCadastralKey(
    @Req() request: Request,
    @Param('cadastralKey') cadastralKey: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to find connection and property by cadastral key: ${cadastralKey}`,
      );
      const response: ConnectionAndPropertyResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.find-connection-by-property-cadastral-key',
          cadastralKey,
        ),
      );
      return new ApiResponse(
        `Connection and property retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('find-connection-by-cadastral-key-or-card-id/:searchValue')
  @ApiOperation({
    summary:
      'Method GET - Find connection and property by cadastral key or card ID',
    description:
      'The endpoint allows you to find a connection and its associated property using either the cadastral key or the card ID',
  })
  async getConnectionByCadastralKeyOrCardId(
    @Req() request: Request,
    @Param('searchValue') searchValue: string,
    @Query('limit') limit: number,
    @Query('offset') offset: number,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to find connection and property by cadastral key or card ID: ${searchValue}`,
      );
      const response: ConnectionAndPropertyResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.find-connection-by-cadastral-key-or-card-id',
          {
            searchValue,
            limit,
            offset,
          },
        ),
      );
      return new ApiResponse(
        `Connection and property retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('find-connection-with-property-by-cadastral-key/:cadastralKey')
  @ApiOperation({
    summary: 'Method GET - Find connection with property by cadastral key',
    description:
      'The endpoint allows you to find a connection along with its associated property using the cadastral key',
  })
  async getConnectionWithPropertyByCadastralKey(
    @Req() request: Request,
    @Param('cadastralKey') cadastralKey: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to find connection with property by cadastral key: ${cadastralKey}`,
      );
      const response: ConnectionAndPropertyResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.find-connection-with-property-by-cadastral-key',
          cadastralKey,
        ),
      );
      return new ApiResponse(
        `Connection with property retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('get-all-connections-with-property')
  @ApiOperation({
    summary: 'Method GET - Get all connections with property',
    description:
      'The endpoint allows you to retrieve all connections along with their associated properties with pagination',
  })
  async getAllConnectionsWithProperty(
    @Req() request: Request,
    @Query('limit') limit: number,
    @Query('offset') offset: number,
    @Query('query') query?: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get all connections with property with limit=${limit} and offset=${offset} and query=${query}`,
      );
      const response: ConnectionAndPropertyResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-all-connections-with-property',
          {
            limit,
            offset,
            query,
          },
        ),
      );
      return new ApiResponse(
        `Connections with property retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get('get-connections-paginated')
  @ApiOperation({
    summary: 'Method GET - Get connections paginated with optional query',
    description:
      'The endpoint allows you to retrieve connections with pagination and an optional search query',
  })
  async getConnectionsPaginated(
    @Req() request: Request,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('query') query?: string,
    @Query('hasIncidents') hasIncidents?: string,
    @Query('hasCoordinates') hasCoordinates?: string,
    @Query('status') status?: string,
    @Query('sewerage') sewerage?: string,
    @Query('searchField') searchField?: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get connections paginated with limit=${limit}, offset=${offset}, query=${query}, hasIncidents=${hasIncidents}, hasCoordinates=${hasCoordinates}, status=${status}, sewerage=${sewerage}, searchField=${searchField}`,
      );
      const response: ConnectionResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-connections-paginated',
          {
            limit,
            offset,
            query,
            ...(hasIncidents ? { hasIncidents } : {}),
            ...(hasCoordinates ? { hasCoordinates } : {}),
            ...(status ? { status } : {}),
            ...(sewerage ? { sewerage } : {}),
            ...(searchField ? { searchField } : {}),
          },
        ),
      );
      return new ApiResponse(
        `Connections retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @Get(
    'find-property-with-client-by-cadastral-key-or-card-id-or-like-name/:searchValue',
  )
  @ApiOperation({
    summary:
      'Method GET - Find property with client by cadastral key, card ID or like name',
    description:
      'The endpoint allows you to find a property along with its associated client using either the cadastral key, card ID or a like name search',
  })
  async findPropertyWithClientByCadastralKeyOrCardIdOrLikeName(
    @Req() request: Request,
    @Param('searchValue') searchValue: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to find property with client by cadastral key, card ID or like name: ${searchValue} with limit=${limit} and offset=${offset}`,
      );
      const response: PropertyWithClientResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.find-property-with-client-by-cadastral-key-or-card-id-or-like-name',
          {
            searchValue,
            limit,
            offset,
          },
        ),
      );
      return new ApiResponse(
        `Property with client retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @AllowedUserTypes('employee', 'customer')
  @Get('get-dashboard-connections-by-client-id/:clientId')
  @ApiOperation({
    summary: 'Method GET - Get dashboard connections by client ID',
    description:
      'The endpoint allows you to retrieve dashboard connections for a client using the client ID',
  })
  async getDashboardConnectionsByClientId(
    @Req() request: Request,
    @Param('clientId') clientId: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get dashboard connections by client ID: ${clientId}`,
      );
      const response: ConnectionDashboardResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-dashboard-connections-by-client-id',
          clientId,
        ),
      );
      return new ApiResponse(
        `Dashboard connections retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @AllowedUserTypes('employee', 'customer')
  @Get('get-dashboard-global-client-id/:clientId')
  @ApiOperation({
    summary: 'Method GET - Get dashboard global client ID',
    description:
      'The endpoint allows you to retrieve dashboard global information for a client using the client ID',
  })
  async getDashboardGlobalClientId(
    @Req() request: Request,
    @Param('clientId') clientId: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Received request to get dashboard global information by client ID: ${clientId}`,
      );
      const response: ClientDashboardResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.connectionKafkaClient,
          'connections.get-dashboard-global-client-id',
          clientId,
        ),
      );
      return new ApiResponse(
        `Dashboard global information retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      throw new RpcException(error as string | object);
    }
  }
}
