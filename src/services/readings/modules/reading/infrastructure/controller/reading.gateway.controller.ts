import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  Inject,
  Logger,
  OnModuleInit,
  Param,
  ParseFloatPipe,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { renameSync } from 'fs';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UpdateReadingRequest } from '../../domain/schemas/dto/request/update-reading.request';
import { UpdateSpecialReadingRequest } from '../../domain/schemas/dto/request/update-special-reading.request';
import { CreateReadingRequest } from '../../domain/schemas/dto/request/create-reading.request';
import {
  CalculateReadingValueResponse,
  PendingReadingConnectionResponse,
  ReadingHistoryResponse,
  ReadingNoveltyResponse,
  ReadingResponse,
  TakenReadingConnectionResponse,
} from '../../domain/schemas/dto/response/reading.response';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';

import {
  ReadingBasicInfoResponse,
  ReadingDetailedResponse,
  ReadingInfoResponse,
} from '../../domain/schemas/dto/response/reading-basic.response';
import { NoveltyResponse } from '../../domain/schemas/dto/response/novelty.response';
import { RequireAppKey } from '../../../../../../auth/decorator/require-app-key.decorator';
import { AllowedUserTypes } from '../../../../../../auth/decorator/allowed-user-types.decorator';
import { CurrentUser } from '../../../../../../auth/decorator/current-user.decorator';
import { CreateReadingUseCase } from '../../application/use-cases/create-reading.use-case';
import { UpdateCurrentReadingUseCase } from '../../application/use-cases/update-current-reading.use-case';
import { UpdateSpecialReadingUseCase } from '../../application/use-cases/update-special-reading.use-case';
import { ApplyPaymentAgreementUseCase } from '../../application/use-cases/apply-payment-agreement.use-case';
import { DistributeEmelnorteTrashRateUseCase } from '../../application/use-cases/distribute-emelnorte-trash-rate.use-case';
import { AssignConnectionTrashRateUseCase } from '../../application/use-cases/assign-connection-trash-rate.use-case';
import { ApplyPaymentAgreementRequest } from '../../domain/schemas/dto/request/apply-payment-agreement.request';
import { DistributeEmelnorteTrashRateRequest } from '../../domain/schemas/dto/request/distribute-emelnorte-trash-rate.request';
import { AssignConnectionTrashRateRequest } from '../../domain/schemas/dto/request/assign-connection-trash-rate.request';
import { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import { LecturistLocationQueryDto } from '../../domain/schemas/dto/request/LecturistLocationQueryDto';
import { GetMovilePackConnectionsUseCase } from '../../application/use-cases/GetMovilePackConnectionsUseCase';
import { GetMovilePackConnectionsDto } from '../../domain/schemas/dto/request/filters.request';
import { GetConnectionReadingDetailHistoryUseCase } from '../../application/use-cases/get-connection-reading-detail-history.use-case';
import { GetConnectionReadingDetailHistoryQueryDto } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import {
  ConnectionReadingDetailHistoryApiResponse,
  ConnectionReadingDetailResponse,
} from '../../domain/schemas/dto/response/connection-reading-detail.response';
import { ReadingHistoryActor } from '../../domain/types/reading-history-actor';
import { statusCode } from '../../../../../../settings/environments/status-code';

const READINGS_IMAGES_DIR = '/home/sigepaa/sigepaa/images/readings';

@Controller('Readings')
@ApiTags('Readings')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class ReadingGatewayController {
  private readonly logger: Logger = new Logger(ReadingGatewayController.name);

  constructor(
    @Inject(environments.READINGS_KAFKA_CLIENT)
    private readonly readingClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    private readonly createReadingUseCase: CreateReadingUseCase,
    private readonly updateCurrentReadingUseCase: UpdateCurrentReadingUseCase,
    private readonly updateSpecialReadingUseCase: UpdateSpecialReadingUseCase,
    private readonly applyPaymentAgreementUseCase: ApplyPaymentAgreementUseCase,
    private readonly distributeEmelnorteTrashRateUseCase: DistributeEmelnorteTrashRateUseCase,
    private readonly assignConnectionTrashRateUseCase: AssignConnectionTrashRateUseCase,
    private readonly getMovilePackConnectionsUseCase: GetMovilePackConnectionsUseCase,
    private readonly getConnectionReadingDetailHistoryUseCase: GetConnectionReadingDetailHistoryUseCase,
  ) {}

  /** Extracts the authenticated user id set by AuthGuard onto the request. */
  private extractUserId(request: Request): string | undefined {
    const user: AccessTokenPayload = (request as any)[
      'user'
    ] as AccessTokenPayload;
    return user?.sub;
  }

  /** Extracts the username claim from the JWT payload (not the user id). */
  private extractUsername(request: Request): { username: string } {
    const user: AccessTokenPayload = (request as any)[
      'user'
    ] as AccessTokenPayload;
    return { username: user.username };
  }

  @Get('find-basic-reading/:catastralCode')
  @ApiOperation({
    summary: 'Method GET - Find Basic Data for readings by catastral code',
    description: 'The endpoint allows you to search a Data Basic for readings',
  })
  async findQRCodeByAcometidaId(
    @Param('catastralCode') catastralCode: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response: ReadingBasicInfoResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.find-basic-reading',
          catastralCode,
        ),
      );
      return new ApiResponse(
        `QR Code with acometida ID ${catastralCode} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error finding basic reading by catastral code ${catastralCode}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @RequireAppKey()
  @ApiSecurity('x-api-key')
  @ApiConsumes('multipart/form-data')
  @Get('find-reading-info/:cadastralKey')
  @ApiOperation({
    summary: 'Method GET - Find Reading Info by cadastral key',
    description:
      'The endpoint allows you to search Reading Info by cadastral key',
  })
  async findReadingInfoByCadastralKey(
    @Param('cadastralKey') cadastralKey: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response: ReadingInfoResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.find-reading-info',
          cadastralKey,
        ),
      );
      return new ApiResponse(
        `Reading info with cadastral key ${cadastralKey} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error finding reading info by cadastral key ${cadastralKey}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Get('find-reading-for-updated/:cadastralKey')
  @ApiOperation({
    summary: 'Method GET - Find Reading for Updated by cadastral key',
    description:
      'The endpoint allows you to search Reading for Updated by cadastral key',
  })
  async findReadingForUpdatedByCadastralKey(
    @Req() request: Request,
    @Param('cadastralKey') cadastralKey: string,
    @Query('yearAndMonth') yearAndMonth?: string,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Finding reading for updated with cadastral key ${cadastralKey} and yearAndMonth: ${yearAndMonth}`,
      );
      const response = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.find-reading-for-updated',
          { cadastralKey, yearAndMonth },
        ),
      );
      return new ApiResponse(
        `Reading for updated with cadastral key ${cadastralKey} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error finding reading for updated by cadastral key ${cadastralKey}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Put('update-current-reading/:readingId')
  @ApiOperation({
    summary: 'Method PUT - Update Current Reading by reading ID',
    description: 'The endpoint allows you to update a Current Reading',
  })
  async updateCurrentReading(
    @Param('readingId') readingId: string,
    @Body() readingRequest: UpdateReadingRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Updating current reading with reading ID ${readingId} and request: ${JSON.stringify(readingRequest)}`,
      );
      const updateUserId = this.extractUserId(request);
      const { username } = this.extractUsername(request);
      const response = await this.updateCurrentReadingUseCase.execute(
        readingId,
        readingRequest,
        updateUserId,
        username,
      );

      return new ApiResponse(
        `Current reading with reading ID ${readingId} updated successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error updating current reading with reading ID ${readingId}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Put('update-special-reading/:readingId')
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: diskStorage({
        destination: READINGS_IMAGES_DIR,
        filename: (_req, file, cb) => {
          const suffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `temp-${suffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) =>
        file.mimetype.startsWith('image/')
          ? cb(null, true)
          : cb(new Error('Only image files are allowed!'), false),
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Method PUT - Update Special Reading by reading ID',
    description:
      'The endpoint allows you to update a Reading with special justification. Requires elevated privileges (module_special_unlocked).',
  })
  async updateSpecialReading(
    @Param('readingId') readingId: string,
    @Body() body: Record<string, any>,
    @UploadedFiles() images: Express.Multer.File[],
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      this.logger.log(
        `Updating special reading with reading ID ${readingId} and request: ${JSON.stringify(body)}`,
      );
      const userPayload: AccessTokenPayload = (request as any)['user'];
      const readingRequest = this.buildSpecialReadingRequest(
        body,
        readingId,
        images,
      );

      // Verification of special unlocked module
      if (!userPayload?.module_special_unlocked) {
        throw new RpcException({
          statusCode: 403,
          message:
            'You do not have the elevated privileges required for special reading adjustments. Please unlock the module first with your PIN.',
        });
      }

      const updateUserId = userPayload?.sub;
      const username = userPayload?.username;
      const requestedMonth =
        typeof readingRequest.readingMonth === 'string' &&
        readingRequest.readingMonth.trim() !== ''
          ? readingRequest.readingMonth.trim()
          : undefined;

      const response = await this.updateSpecialReadingUseCase.execute(
        readingId,
        readingRequest,
        updateUserId,
        username,
        requestedMonth,
      );

      return new ApiResponse(
        `Special reading with reading ID ${readingId} updated successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error updating special reading with reading ID ${readingId}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Post('create-reading')
  @ApiOperation({
    summary: 'Method POST - Create a new Reading',
    description: 'The endpoint allows you to create a new Reading',
  })
  async createReading(
    @Body() readingRequest: CreateReadingRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const creatorUserId = this.extractUserId(request);
      const { username } = this.extractUsername(request);
      const response = await this.createReadingUseCase.execute(
        readingRequest,
        creatorUserId,
        username,
      );

      return new ApiResponse(
        `Reading created successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error creating reading legacy: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Get('reading-history/:cadastralKey/:limit/:offset')
  @ApiOperation({
    summary: 'Method GET - Find Reading History by cadastral key',
    description:
      'The endpoint allows you to search Reading History by cadastral key',
  })
  async findReadingHistoryByCadastralKey(
    @Param('cadastralKey') cadastralKey: string,
    @Param('limit', ParseIntPipe) limit: number,
    @Param('offset', ParseIntPipe) offset: number,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response: ReadingHistoryResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.find-reading-history',
          {
            cadastralKey,
            limit,
            offset,
          },
        ),
      );
      return new ApiResponse(
        `Reading history with cadastral key ${cadastralKey} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error finding reading history by cadastral key ${cadastralKey}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Get([
    'get-pending-readings-by-month/:month',
    'get-pending-readings-by-month/:month/:sector',
  ])
  @ApiOperation({
    summary: 'Method GET - Get Pending Readings by month',
    description:
      'The endpoint allows you to get Pending Readings by month sorted by proximity if coords provided',
  })
  @ApiParam({ name: 'month', required: true, type: String, example: '2026-10' })
  @ApiParam({ name: 'sector', required: false, type: Number, example: 5 })
  async getPendingReadingsByMonth(
    @Req() request: Request,
    @Param('month') month: string,
    @Param('sector', new ParseIntPipe({ optional: true })) sector?: number,
    @Query() locationDto?: LecturistLocationQueryDto,
  ): Promise<ApiResponse> {
    try {
      // Reconstruye el objeto solo si ambas coordenadas existen
      const lecturistLocation =
        locationDto?.lat != null && locationDto?.lng != null
          ? { lat: locationDto.lat, lng: locationDto.lng }
          : null;

      const response: PendingReadingConnectionResponse[] =
        await sendKafkaRequest(
          this.kafkaProxy.send(
            this.readingClient,
            'reading.get-pending-readings-by-month',
            {
              month,
              sector,
              lecturistLocation,
            },
          ),
        );

      return new ApiResponse(
        `Pending readings with month ${month} and sector ${sector || 'ALL'} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting pending readings by month ${month} and sector ${sector || 'ALL'}: ${err.message}`,
        err.stack,
      );
      // En el Gateway REST lanza HttpException o relanza el error capturado por tu ExceptionFilter
      throw error;
    }
  }

  @Get([
    'get-taken-reading-estimates-or-average/:month',
    'get-taken-reading-estimates-or-average/:month/:sector',
    'get-taken-reading-estimates-or-average/:month/:sector/:date',
    'get-taken-reading-estimates-or-average/:month/:sector/:userId',
    'get-taken-reading-estimates-or-average/:month/:sector/:userId/:date',
  ])
  @ApiOperation({
    summary: 'Method GET - Get Taken Reading Estimates or Average by month',
    description:
      'The endpoint allows you to get Taken Reading Estimates or Average by month',
  })
  @ApiParam({ name: 'sector', required: false, type: Number })
  async getTakenReadingEstimatesOrAverage(
    @Param('month') month: string,
    @Req() request: Request,
    @Param('sector', new ParseIntPipe({ optional: true })) sector?: number, // <-- 2. Opcional
    @Query('userId') userId?: string, // <-- changed to query
    @Query('date') date?: string, // <-- added date as query parameter
  ): Promise<ApiResponse> {
    try {
      const response: TakenReadingConnectionResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.get-taken-reading-estimates-or-average',
          { month, sector, userId, date },
        ),
      );
      return new ApiResponse(
        `Taken reading estimates or average with month ${month} and sector ${sector || 'ALL'} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting taken reading estimates or average by month ${month} and sector ${sector || 'ALL'}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  @Get([
    'get-taken-readings-by-month/:month',
    'get-taken-readings-by-month/:month/:sector',
    'get-taken-readings-by-month/:month/:sector/:date',
    'get-taken-readings-by-month/:month/:sector/:userId',
    'get-taken-readings-by-month/:month/:sector/:userId/:date',
  ])
  @ApiOperation({
    summary: 'Method GET - Get Taken Readings by month',
    description: 'The endpoint allows you to get Taken Readings by month',
  })
  @ApiParam({ name: 'sector', required: false, type: Number })
  async getTakenReadingsByMonth(
    @Param('month') month: string,
    @Req() request: Request,
    @Param('sector', new ParseIntPipe({ optional: true })) sector?: number, // <-- 2. Opcional
    @Query('userId') userId?: string, // <-- changed to query
    @Query('date') date?: string, // <-- added date as query parameter
    @Query('failed') failed?: boolean, // <-- added failed as query parameter
  ): Promise<ApiResponse> {
    try {
      const response: TakenReadingConnectionResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.get-taken-readings-by-month',
          {
            month,
            sector,
            userId,
            date,
            failed,
          },
        ),
      );
      return new ApiResponse(
        `Taken readings with month ${month} and sector ${sector || 'ALL'} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting taken readings by month ${month} and sector ${sector || 'ALL'}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err as string | object);
    }
  }

  // 1. Quitar el /:novelty de la ruta
  @Get('get-reading-by-novelty/:month')
  @ApiOperation({
    summary: 'Method GET - Get Reading by novelty',
    description:
      'The endpoint allows you to get Reading by novelty. The novelty and sector are optional filters.',
  })
  @ApiParam({ name: 'month', type: String, example: '2026-05' })
  @ApiQuery({
    name: 'novelty',
    type: String,
    example: 'NORMAL',
    description: 'The novelty to filter readings by (optional)',
    required: false,
  })
  @ApiQuery({
    name: 'sector',
    required: false,
    type: Number,
    description: 'Optional sector filter',
  })
  async getReadingByNovelty(
    @Param('month') month: string,
    @Req() request: Request,
    @Query('novelty') novelty?: string,
    @Query('sector', new ParseIntPipe({ optional: true })) sector?: number,
    @Query('userId') userId?: string,
  ): Promise<ApiResponse> {
    try {
      const response: ReadingNoveltyResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.get-reading-by-novelty',
          {
            novelty, // Si es undefined, Kafka recibirá undefined
            month,
            sector,
            userId,
          },
        ),
      );

      return new ApiResponse(
        `Reading with novelty ${novelty ?? 'ALL'}, month ${month} and sector ${sector ?? 'ALL'} found successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting reading by novelty ${novelty ?? 'ALL'}, month ${month} and sector ${sector ?? 'ALL'}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @Get('find-all-novelties')
  @ApiOperation({
    summary: 'Method GET - Find all novelties',
    description: 'The endpoint allows you to get all novelties.',
  })
  async findAllNovelties(@Req() request: Request): Promise<ApiResponse> {
    try {
      const response: NoveltyResponse[] = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.find-all-novelties',
          {},
        ),
      );
      return new ApiResponse(
        'All novelties found successfully!',
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error finding all novelties: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('get-map-geojson-by-day-and-by-user/:date')
  @ApiOperation({
    summary: 'Method GET - Get Map GeoJSON by day and by user',
    description:
      'The endpoint allows you to get Map GeoJSON data for readings on a specific day, optionally filtered by user ID.',
  })
  @ApiParam({ name: 'date', type: String, example: '2026-08-18' })
  @ApiQuery({
    name: 'userId',
    type: String,
    required: false,
    description: 'Optional user ID filter',
  })
  async getMapGeojsonByDayAndByUser(
    @Req() request: Request,
    @Param('date') date: string,
    @Query('userId') userId?: string,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.get-map-geojson-by-day-and-by-user',
          { date, userId },
        ),
      );
      return new ApiResponse(
        `Map GeoJSON data for date ${date} and user ID ${userId ?? 'ALL'} retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting Map GeoJSON by day ${date} and user ID ${userId ?? 'ALL'}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('get-detailed-reading-info-by-cadastral-key/:cadastralKey/:yearAndMonth')
  @ApiOperation({
    summary:
      'Method GET - Get Detailed Reading Info by cadastral key and year/month',
    description:
      'The endpoint allows you to get detailed reading information for a specific cadastral key and year/month.',
  })
  @ApiParam({ name: 'cadastralKey', type: String, example: '14-293' })
  @ApiParam({ name: 'yearAndMonth', type: String, example: '2026-08' })
  async getDetailedReadingInfoByCadastralKey(
    @Req() request: Request,
    @Param('cadastralKey') cadastralKey: string,
    @Param('yearAndMonth') yearAndMonth: string,
  ): Promise<ApiResponse> {
    try {
      const response: ReadingDetailedResponse | null = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.get-detailed-reading-info-by-cadastral-key',
          { cadastralKey, yearAndMonth },
        ),
      );
      return new ApiResponse(
        `Detailed reading info for cadastral key ${cadastralKey} and year/month ${yearAndMonth} retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting detailed reading info by cadastral key ${cadastralKey} and year/month ${yearAndMonth}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('get-reading-adjustment-history-by-reading-id/:readingId')
  @ApiOperation({
    summary: 'Method GET - Get Reading Adjustment History by reading ID',
    description:
      'The endpoint allows you to get the adjustment history for a specific reading by its ID.',
  })
  @ApiParam({ name: 'readingId', type: Number, example: 123 })
  async getReadingAdjustmentHistoryByReadingId(
    @Req() request: Request,
    @Param('readingId') readingId: number,
  ): Promise<ApiResponse> {
    try {
      const response = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.get-reading-adjustment-history-by-reading-id',
          { readingId },
        ),
      );
      return new ApiResponse(
        `Reading adjustment history for reading ID ${readingId} retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error getting reading adjustment history by reading ID ${readingId}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  // Multipart envía todo como string: se convierten los campos numéricos y
  // las imágenes se renombran a `${readingId}-...` generando su photoUrl.
  private buildSpecialReadingRequest(
    body: Record<string, any>,
    readingId: string,
    images: Express.Multer.File[] = [],
  ): UpdateSpecialReadingRequest {
    const num = (v: any) =>
      v === undefined || v === null || v === '' ? undefined : Number(v);

    const uploadedPhotos = images.map((image) => {
      const finalFilename = `${readingId}-${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(image.filename)}`;
      renameSync(image.path, join(READINGS_IMAGES_DIR, finalFilename));
      return {
        photoUrl: `$/images/readings/${finalFilename}`,
        description: body.description || undefined,
      };
    });

    let bodyPhotos: any[] = [];
    const rawPhotos = body.photos ?? body.evidencePhotos ?? body.images;
    if (rawPhotos) {
      if (typeof rawPhotos === 'string') {
        try {
          bodyPhotos = JSON.parse(rawPhotos);
        } catch {
          bodyPhotos = [rawPhotos];
        }
      } else if (Array.isArray(rawPhotos)) {
        bodyPhotos = rawPhotos;
      }
    }

    const sanitizedBodyPhotos = bodyPhotos.filter((item) => {
      const url = typeof item === 'string' ? item : item?.photoUrl;
      return url && typeof url === 'string' && !url.startsWith('data:image/');
    });

    const finalPhotos = [...uploadedPhotos, ...sanitizedBodyPhotos];

    return {
      ...body,
      tipoAjusteId: num(body.tipoAjusteId),
      previousReading: num(body.previousReading),
      currentReading: num(body.currentReading),
      averageConsumption: num(body.averageConsumption),
      photos: finalPhotos.length > 0 ? finalPhotos : undefined,
      evidencePhotos: finalPhotos.length > 0 ? finalPhotos : undefined,
      images: finalPhotos.length > 0 ? finalPhotos : undefined,
    } as UpdateSpecialReadingRequest;
  }

  @ApiBearerAuth()
  @Get('calculate-reading-value')
  @ApiQuery({ name: 'cadastralKey', required: true })
  @ApiQuery({ name: 'consumption', required: true })
  async calculateReadingValue(
    @Query('cadastralKey') cadastralKey: string,
    @Query('consumption', ParseFloatPipe) consumption: number,
    @Req() request: Request,
  ) {
    try {
      const data = { cadastralKey, consumption };
      console.log(
        `[calculateReadingValue] Parámetros recibidos → cadastralKey: "${data.cadastralKey}", consumption: ${data.consumption}`,
      );
      const response: CalculateReadingValueResponse = await sendKafkaRequest(
        this.kafkaProxy.send(
          this.readingClient,
          'reading.calculate-reading-value',
          data,
        ),
      );
      return new ApiResponse(
        `Reading value for cadastral key ${data.cadastralKey} calculated successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error calculating reading value for cadastral key ${cadastralKey}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @Post('apply-payment-agreement')
  @ApiOperation({
    summary: 'Method POST - Apply payment agreement (Convenio de Pago)',
    description:
      'Applies a payment agreement to selected reading invoices, setting trash rate or other designated concepts to 0.00 and tracking deferrals.',
  })
  async applyPaymentAgreement(
    @Body() body: ApplyPaymentAgreementRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.applyPaymentAgreementUseCase.execute(body);
      return new ApiResponse(
        `Payment agreement ${body.agreementCode} applied successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error applying payment agreement ${body?.agreementCode}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @Post('distribute-emelnorte-trash-rate')
  @ApiOperation({
    summary:
      'Method POST - Distribute EMELNORTE September trash rate among active connections',
    description:
      'Splits the September trash rate total proportionally with penny remainder balancing across active connections.',
  })
  async distributeEmelnorteTrashRate(
    @Body() body: DistributeEmelnorteTrashRateRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.distributeEmelnorteTrashRateUseCase.execute(body);
      return new ApiResponse(
        `EMELNORTE trash rate for client ${body.clientId} distributed successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error distributing EMELNORTE trash rate for client ${body?.clientId}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @Post('assign-connection-trash-rate')
  @ApiOperation({
    summary: 'Method POST - Assign individual trash rate to a connection',
    description:
      'Assigns a versioned trash rate to a new or reactivated connection based on category and tiered consumption table.',
  })
  async assignConnectionTrashRate(
    @Body() body: AssignConnectionTrashRateRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response =
        await this.assignConnectionTrashRateUseCase.execute(body);
      return new ApiResponse(
        `Trash rate for connection ${body.connectionId} assigned successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error assigning trash rate for connection ${body?.connectionId}: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @Post('get-movile-pack-connections-sync-offline-batch')
  @ApiOperation({
    summary: 'Method POST - Get Movile Pack connections',
    description: 'Retrieves Movile Pack connections based on provided filters.',
  })
  @ApiBody({
    type: GetMovilePackConnectionsDto,
    required: false,
    description:
      'Filtros opcionales. Puedes enviar {} o dejar vacío para traer todo.',
    examples: {
      sinFiltros: {
        summary: 'Sin filtros (traer todo)',
        value: {},
      },
      porSector: {
        summary: 'Filtrar por sector',
        value: { sector: 1 },
      },
      porClaves: {
        summary: 'Filtrar por claves catastrales',
        value: { cadastralKeys: ['1001001', '1001002'] },
      },
    },
  })
  async getMovilePackConnections(
    @Body() filters: GetMovilePackConnectionsDto = {},
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const response = await this.getMovilePackConnectionsUseCase.execute(
        filters ?? {},
      );
      return new ApiResponse(
        `Movile Pack connections retrieved successfully!`,
        response,
        request.url,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Error retrieving Movile Pack connections: ${err.message}`,
        err.stack,
      );
      throw new RpcException(err.message || err);
    }
  }

  @AllowedUserTypes('employee', 'customer')
  @Get('get-connection-reading-detail-history')
  @ApiOperation({
    summary: 'Method GET - Get Connection Reading Detail History',
    description:
      'Retrieves the detailed reading history for a connection by cadastral key within a YYYY-MM month range, including coordinates, creator, updaters, photos, and observations. Accessible by employees and by customers strictly for their own connections.',
  })
  @ApiOkResponse({
    description: 'Connection reading detail history retrieved successfully',
    type: ConnectionReadingDetailHistoryApiResponse,
  })
  @ApiBadRequestResponse({
    description:
      'Invalid cadastralKey or date range (expected YYYY-MM format and fromMonth <= toMonth)',
  })
  @ApiNotFoundResponse({
    description:
      'No reading details found for the given cadastral key and date range',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid Bearer JWT token',
  })
  @ApiForbiddenResponse({
    description:
      'Authenticated user does not have permission to access readings for this connection',
  })
  async getConnectionReadingDetailHistory(
    @Query() query: GetConnectionReadingDetailHistoryQueryDto,
    @Req() request: Request,
    @CurrentUser() user?: AccessTokenPayload,
  ): Promise<ApiResponse> {
    try {
      const actor = this.toReadingHistoryActor(user, request);
      const response: ConnectionReadingDetailResponse[] =
        await this.getConnectionReadingDetailHistoryUseCase.execute(
          query,
          actor,
        );

      return new ApiResponse(
        `Connection reading detail history for cadastral key ${query.cadastralKey} (${query.fromMonth} to ${query.toMonth}) retrieved successfully!`,
        response,
        request.url,
        statusCode.SUCCESS,
        response.length,
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : JSON.stringify(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(
        `Error retrieving connection reading detail history for cadastral key ${query?.cadastralKey}: ${errorMessage}`,
        errorStack,
      );

      if (error instanceof HttpException || error instanceof RpcException) {
        throw error;
      }

      if (typeof error === 'object' && error !== null) {
        throw new RpcException(error);
      }

      throw new RpcException(errorMessage);
    }
  }

  /**
   * Adapts the JWT payload attached by AuthGuard into the domain-level
   * ReadingHistoryActor (Infrastructure -> Domain translation).
   */
  private toReadingHistoryActor(
    user: AccessTokenPayload | undefined,
    request: Request,
  ): ReadingHistoryActor {
    const resolvedUser =
      user ?? ((request as unknown as { user?: AccessTokenPayload })?.user);

    if (!resolvedUser?.sub) {
      throw new ForbiddenException(
        'Authenticated user context is missing from the request.',
      );
    }

    const userType =
      resolvedUser.user_type === 'customer' ? 'customer' : 'employee';

    return {
      userType,
      userId: resolvedUser.sub,
      clientId: resolvedUser.cliente_id,
    };
  }
}
