import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  Inject,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse as SwaggerApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { environments } from '../../../../../../settings/environments/environments';
import { ApiResponse } from '../../../../../../shared/errors/responses/ApiResponse';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { AllowedUserTypes } from '../../../../../../auth/decorator/allowed-user-types.decorator';
import { AccessTokenPayload } from '../../../../../../shared/utils/interfaces/user.payload';
import {
  BENEFIT_PROCESS_KAFKA_PATTERNS,
  MAX_BENEFIT_DOCUMENT_SIZE_BYTES,
} from '../../domain/constants/benefit-process.gateway.constants';
import {
  AdvanceBenefitStatusGatewayRequest,
  ExecuteDirectBenefitGatewayRequest,
  ResubmitBenefitDocumentsGatewayRequest,
  RevokeBenefitGatewayRequest,
  SubmitBenefitGatewayRequest,
  ValidateBenefitDocumentsGatewayRequest,
} from '../../domain/dto/request/benefit-process.gateway.requests';
import {
  AdvanceBenefitStatusGatewayResponse,
  BenefitConnectionStatusGatewayResponse,
  BenefitRecordGatewayResponse,
  BenefitRequestGatewayResponse,
  BenefitRequirementGatewayResponse,
  PaginatedBenefitRecordsGatewayResponse,
  PaginatedBenefitRequestsGatewayResponse,
  ResubmitBenefitDocumentsGatewayResponse,
  SubmitBenefitGatewayResponse,
  ValidateBenefitDocumentsGatewayResponse,
} from '../../domain/dto/response/benefit-process.gateway.responses';
import { BenefitDocumentUploadGatewayService } from '../services/benefit-document-upload.gateway.service';

@ApiTags('benefit-process')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('benefit-process')
export class BenefitProcessGatewayController {
  private readonly logger = new Logger(BenefitProcessGatewayController.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    private readonly documentUploadService: BenefitDocumentUploadGatewayService,
  ) {}

  private extractAuthenticatedUserId(request: Request): string {
    const rawUser = (
      request as unknown as {
        user?: AccessTokenPayload | Record<string, unknown>;
      }
    )?.user;
    const candidate = (
      rawUser?.['sub'] ??
      rawUser?.['userId'] ??
      rawUser?.['usuario_id'] ??
      rawUser?.['id']
    ) as string | undefined;

    if (!candidate?.trim()) {
      throw new BadRequestException(
        'No se pudo determinar el identificador del usuario autenticado desde el token JWT.',
      );
    }
    return candidate.trim();
  }

  private extractCustomerClientIdIfCustomer(
    request: Request,
  ): string | undefined {
    const rawUser = (
      request as unknown as {
        user?: AccessTokenPayload | Record<string, unknown>;
      }
    )?.user;
    const userType = String(rawUser?.['user_type'] ?? 'employee')
      .trim()
      .toLowerCase();
    if (userType !== 'customer') {
      return undefined;
    }
    const candidate = (
      rawUser?.['cliente_id'] ??
      rawUser?.['cardId'] ??
      rawUser?.['username']
    ) as string | undefined;
    return candidate?.trim() || undefined;
  }

  private parseOptionalNumber(raw?: number | string): number | null {
    if (raw === undefined || raw === null || raw === '') return null;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      throw new BadRequestException(`Valor numérico inválido: "${raw}"`);
    }
    return parsed;
  }

  private parseExistingDocumentIds(raw?: string | string[]): string[] {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      return raw.map((id) => String(id).trim()).filter(Boolean);
    }
    return raw
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
  }

  private parseAdditionalData(
    raw?: string | Record<string, unknown>,
  ): Record<string, unknown> {
    if (!raw) return {};
    if (typeof raw === 'object') return raw;
    try {
      const parsed = JSON.parse(raw) as unknown;
      return typeof parsed === 'object' && parsed !== null
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      throw new BadRequestException(
        'El campo additionalData debe ser un objeto JSON válido.',
      );
    }
  }

  private parseReplacementsJson(
    raw?:
      | string
      | Array<{ replacedDocumentId?: string | null; newDocumentId: string }>,
  ): Array<{ replacedDocumentId: string | null; newDocumentId: string }> {
    if (!raw) return [];
    let parsed: unknown = raw;
    if (typeof raw === 'string') {
      try {
        parsed = JSON.parse(raw) as unknown;
      } catch {
        throw new BadRequestException(
          'El campo replacements debe ser un arreglo JSON válido.',
        );
      }
    }
    if (!Array.isArray(parsed)) {
      throw new BadRequestException(
        'El campo replacements debe ser un arreglo de objetos { replacedDocumentId?, newDocumentId }.',
      );
    }
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' && item !== null,
      )
      .map((item) => ({
        replacedDocumentId:
          typeof item['replacedDocumentId'] === 'string' &&
          item['replacedDocumentId'].trim()
            ? item['replacedDocumentId'].trim()
            : null,
        newDocumentId:
          typeof item['newDocumentId'] === 'string'
            ? item['newDocumentId'].trim()
            : '',
      }))
      .filter((item) => Boolean(item.newDocumentId));
  }

  private rethrowGatewayError(error: unknown): never {
    if (error instanceof HttpException) {
      throw error;
    }
    const err = error instanceof RpcException ? error.getError() : error;
    throw new RpcException(err as string | object);
  }

  // ── 1. Catálogo oficial de requisitos (Trámites 5 y 6) ──────────────────

  @Get('requirements')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({
    name: 'benefitType',
    required: false,
    enum: ['TERCERA_EDAD', 'DISCAPACIDAD'],
  })
  @ApiOperation({
    summary:
      'Obtener requisitos oficiales de Beneficios Sociales (Tercera Edad / Discapacidad)',
  })
  @ApiOkResponse({ type: [BenefitRequirementGatewayResponse] })
  async getRequirements(
    @Req() request: Request,
    @Query('benefitType') benefitType?: string,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest<
        BenefitRequirementGatewayResponse[]
      >(
        this.kafkaProxy.send(
          this.kafkaClient,
          BENEFIT_PROCESS_KAFKA_PATTERNS.GET_REQUIREMENTS,
          { benefitType },
        ),
      );
      return new ApiResponse(
        'Requisitos de beneficios sociales obtenidos exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2. Enviar solicitud formal de Beneficio Social ──────────────────────

  @Post('requests/submit')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      limits: { fileSize: MAX_BENEFIT_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: SubmitBenefitGatewayRequest })
  @SwaggerApiResponse({ status: 201, type: SubmitBenefitGatewayResponse })
  @ApiOperation({
    summary:
      'Enviar solicitud de Beneficio Tercera Edad (Trámite 5) o Discapacidad (Trámite 6)',
  })
  async submitRequest(
    @Body() body: SubmitBenefitGatewayRequest,
    @Req() request: Request,
    @UploadedFiles() files?: Express.Multer.File[],
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const rawCodesOrIds = (body.documentTypeCodes || body.documentTypeIds || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      const defaultDocCode =
        body.benefitType === 'DISCAPACIDAD'
          ? 'FORMULARIO_BENEFICIO_DISCAPACIDAD'
          : 'FORMULARIO_BENEFICIO_TERCERA_EDAD';

      const uploadedReferences = await Promise.all(
        (files ?? []).map((file, idx) =>
          this.documentUploadService.uploadFile({
            file,
            documentTypeCode:
              rawCodesOrIds[idx] ?? rawCodesOrIds[0] ?? defaultDocCode,
            uploadedBy: userId,
            extraMetadata: {
              proceso: `BENEFICIO_${body.benefitType}`,
              tipoBeneficio: body.benefitType,
              acometidaId: body.connectionId,
            },
          }),
        ),
      );

      const existingIds = this.parseExistingDocumentIds(
        body.existingDocumentIds,
      );
      const allDocumentIds = [
        ...existingIds,
        ...uploadedReferences.map((ref) => ref.documentId),
      ];
      const uploadedDocumentCodes = uploadedReferences.map(
        (ref) => ref.documentTypeCode,
      );

      const payload = {
        connectionId: body.connectionId,
        userId,
        requesterClientId,
        beneficiaryClientId: body.beneficiaryClientId,
        benefitType: body.benefitType,
        personType: body.personType,
        address: body.address,
        cadastralKey: body.cadastralKey,
        channelCode: body.channelCode,
        conadisCard: body.conadisCard,
        disabilityPercentage: this.parseOptionalNumber(
          body.disabilityPercentage,
        ),
        expirationDate: body.expirationDate,
        observation: body.observation,
        additionalData: this.parseAdditionalData(body.additionalData),
        documentIds: allDocumentIds,
        uploadedDocumentCodes,
      };

      this.logger.log(
        `📤 [POST /benefit-process/requests/submit] connection=${payload.connectionId} | type=${payload.benefitType} | docs=${allDocumentIds.length}`,
      );

      const result = await sendKafkaRequest<SubmitBenefitGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          BENEFIT_PROCESS_KAFKA_PATTERNS.SUBMIT_REQUEST,
          payload,
        ),
      );

      return new ApiResponse(
        'Solicitud de beneficio social enviada exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 3. Validación documental por empleado ───────────────────────────────

  @Patch('requests/:requestId/validate-documents')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: ValidateBenefitDocumentsGatewayRequest })
  @ApiOkResponse({ type: ValidateBenefitDocumentsGatewayResponse })
  @ApiOperation({
    summary: 'Validar documentos individuales de una solicitud de Beneficio',
  })
  async validateDocuments(
    @Param('requestId') requestId: string,
    @Body() body: ValidateBenefitDocumentsGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const validatorId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<ValidateBenefitDocumentsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            BENEFIT_PROCESS_KAFKA_PATTERNS.VALIDATE_DOCUMENTS,
            {
              requestId,
              validatorId,
              decisions: body.decisions,
              generalComment: body.generalComment,
            },
          ),
        );

      return new ApiResponse(
        result.statusTransitioned
          ? `Validación documental completada. La solicitud pasó a estado ${result.newStatus}.`
          : 'Decisiones documentales guardadas parcialmente.',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 4. Subsanación / reenvío de documentos rechazados ───────────────────

  @Post('requests/:requestId/resubmit-documents')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      limits: { fileSize: MAX_BENEFIT_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: ResubmitBenefitDocumentsGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: ResubmitBenefitDocumentsGatewayResponse,
  })
  @ApiOperation({
    summary: 'Reenviar documentos corregidos tras rechazo documental',
  })
  async resubmitDocuments(
    @Param('requestId') requestId: string,
    @Body() body: ResubmitBenefitDocumentsGatewayRequest,
    @Req() request: Request,
    @UploadedFiles() files?: Express.Multer.File[],
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const rawReplacedIds = (body.replacedDocumentIds || '')
        .split(',')
        .map((item) => item.trim());
      const rawCodesOrIds = (body.documentTypeCodes || body.documentTypeIds || '')
        .split(',')
        .map((item) => item.trim());

      const uploadedReplacements = await Promise.all(
        (files ?? []).map(async (file, idx) => {
          const uploaded = await this.documentUploadService.uploadFile({
            file,
            documentTypeCode:
              rawCodesOrIds[idx] || rawCodesOrIds[0] || 'CEDULA',
            uploadedBy: userId,
            entityType: 'solicitud',
            entityId: requestId,
            extraMetadata: {
              proceso: 'BENEFICIO_SOCIAL',
              esSubsanacion: true,
              solicitudId: requestId,
            },
          });
          const rawTarget = rawReplacedIds[idx] ?? '';
          const replacedDocumentId =
            rawTarget && rawTarget.toUpperCase() !== 'NONE' ? rawTarget : null;
          return {
            replacedDocumentId,
            newDocumentId: uploaded.documentId,
          };
        }),
      );

      const jsonReplacements = this.parseReplacementsJson(body.replacements);
      const allReplacements = [...jsonReplacements, ...uploadedReplacements];

      if (allReplacements.length === 0) {
        throw new BadRequestException(
          'Debe adjuntar al menos un archivo corregido.',
        );
      }

      const result =
        await sendKafkaRequest<ResubmitBenefitDocumentsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            BENEFIT_PROCESS_KAFKA_PATTERNS.RESUBMIT_DOCUMENTS,
            {
              requestId,
              userId,
              requesterClientId,
              replacements: allReplacements,
              observation: body.observation,
            },
          ),
        );

      return new ApiResponse(
        result.transitionedToSubmitted
          ? 'Documentos corregidos enviados. La solicitud volvió a revisión documental (DOCS_SUBMITTED).'
          : `Documentos cargados. Quedan ${result.remainingRejectedCount} documento(s) rechazado(s).`,
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 5. Avanzar estado (SUMINISTRO_ACTIVO inserta en acometida_beneficio) ─

  @Patch('requests/:requestId/status')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: AdvanceBenefitStatusGatewayRequest })
  @ApiOkResponse({ type: AdvanceBenefitStatusGatewayResponse })
  @ApiOperation({
    summary:
      'Avanzar estado de solicitud de Beneficio (SUMINISTRO_ACTIVO activa el descuento en public.acometida_beneficio)',
  })
  async advanceStatus(
    @Param('requestId') requestId: string,
    @Body() body: AdvanceBenefitStatusGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<AdvanceBenefitStatusGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            BENEFIT_PROCESS_KAFKA_PATTERNS.ADVANCE_STATUS,
            {
              requestId,
              targetStatus: body.targetStatus,
              userId,
              comment: body.comment,
              rejectionReason: body.rejectionReason,
              conadisCard: body.conadisCard,
              disabilityPercentage: this.parseOptionalNumber(
                body.disabilityPercentage,
              ),
              expirationDate: body.expirationDate,
              extraData: body.extraData,
            },
          ),
        );

      return new ApiResponse(
        result.benefitApplied
          ? 'Trámite finalizado y beneficio activado en public.acometida_beneficio exitosamente'
          : `Estado de solicitud actualizado a ${result.newStatus}`,
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 6. Aplicación directa de beneficio desde ventanilla ─────────────────

  @Post('connections/:connectionId/apply')
  @AllowedUserTypes('employee')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_BENEFIT_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'connectionId', type: String, example: '14-293' })
  @ApiBody({ type: ExecuteDirectBenefitGatewayRequest })
  @SwaggerApiResponse({ status: 201, type: BenefitRecordGatewayResponse })
  @ApiOperation({
    summary:
      'Aplicar Beneficio Directo (Tercera Edad / Discapacidad) en public.acometida_beneficio',
  })
  async executeDirectBenefit(
    @Param('connectionId') connectionId: string,
    @Body() body: ExecuteDirectBenefitGatewayRequest,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      let documentId = body.documentId?.trim() || undefined;

      if (file) {
        const defaultCode =
          body.benefitType === 'DISCAPACIDAD'
            ? 'CARNET_DISCAPACIDAD'
            : 'FORMULARIO_BENEFICIO_TERCERA_EDAD';
        const uploaded = await this.documentUploadService.uploadFile({
          file,
          documentTypeCode: body.documentTypeCode || defaultCode,
          uploadedBy: userId,
          entityType: 'acometida',
          entityId: connectionId,
          extraMetadata: {
            proceso: 'BENEFICIO_DIRECTO',
            tipoBeneficio: body.benefitType,
            acometidaId: connectionId,
          },
        });
        documentId = uploaded.documentId;
      }

      const result = await sendKafkaRequest<BenefitRecordGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          BENEFIT_PROCESS_KAFKA_PATTERNS.EXECUTE_DIRECT_BENEFIT,
          {
            connectionId,
            beneficiaryClientId: body.beneficiaryClientId,
            benefitType: body.benefitType,
            userId,
            resolutionNumber: body.resolutionNumber,
            conadisCard: body.conadisCard,
            disabilityPercentage: this.parseOptionalNumber(
              body.disabilityPercentage,
            ),
            startDate: body.startDate,
            expirationDate: body.expirationDate,
            requestId: body.requestId,
            documentId,
          },
        ),
      );

      return new ApiResponse(
        'Beneficio social aplicado y activado exitosamente en catastro',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 7. Revocar beneficio activo (empleado) ──────────────────────────────

  @Patch('records/:benefitId/revoke')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'benefitId', type: String })
  @ApiBody({ type: RevokeBenefitGatewayRequest })
  @ApiOkResponse({ type: BenefitRecordGatewayResponse })
  @ApiOperation({
    summary: 'Revocar un beneficio social activo en public.acometida_beneficio',
  })
  async revokeBenefit(
    @Param('benefitId') benefitId: string,
    @Body() body: RevokeBenefitGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const result = await sendKafkaRequest<BenefitRecordGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          BENEFIT_PROCESS_KAFKA_PATTERNS.REVOKE_BENEFIT,
          {
            benefitId,
            terminationReason: body.terminationReason,
            userId,
          },
        ),
      );
      return new ApiResponse(
        'Beneficio social revocado exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 8. Consultar estado de beneficio de una acometida ───────────────────

  @Get('connections/:connectionId/status')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'connectionId', type: String })
  @ApiOkResponse({ type: BenefitConnectionStatusGatewayResponse })
  @ApiOperation({
    summary: 'Consultar elegibilidad y beneficio activo de una acometida',
  })
  async getConnectionStatus(
    @Param('connectionId') connectionId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const customerClientId = this.extractCustomerClientIdIfCustomer(request);
      const result =
        await sendKafkaRequest<BenefitConnectionStatusGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            BENEFIT_PROCESS_KAFKA_PATTERNS.GET_CONNECTION_STATUS,
            { connectionId },
          ),
        );

      if (
        customerClientId &&
        result.clientId.trim() !== customerClientId &&
        result.activeBenefit?.clientId?.trim() !== customerClientId
      ) {
        throw new ForbiddenException(
          'No tiene permisos para consultar el beneficio de una acometida que no le pertenece.',
        );
      }

      return new ApiResponse(
        'Estado de beneficio de acometida obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 9. Listar solicitudes de beneficios ─────────────────────────────────

  @Get('requests')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'benefitType', required: false })
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'analystId', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'offset', required: false })
  @ApiOkResponse({ type: PaginatedBenefitRequestsGatewayResponse })
  @ApiOperation({
    summary: 'Listar solicitudes de Beneficios Sociales (Trámites 5 y 6)',
  })
  async listRequests(
    @Req() request: Request,
    @Query('status') status?: string,
    @Query('benefitType') benefitType?: string,
    @Query('connectionId') connectionId?: string,
    @Query('clientId') clientId?: string,
    @Query('analystId') analystId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<ApiResponse> {
    try {
      const customerClientId = this.extractCustomerClientIdIfCustomer(request);
      const effectiveClientId = customerClientId ?? clientId;

      const result =
        await sendKafkaRequest<PaginatedBenefitRequestsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            BENEFIT_PROCESS_KAFKA_PATTERNS.LIST_REQUESTS,
            {
              status,
              benefitType,
              connectionId,
              clientId: effectiveClientId,
              analystId,
              limit: limit ? Number(limit) : 20,
              offset: offset ? Number(offset) : 0,
            },
          ),
        );

      return new ApiResponse(
        'Solicitudes de beneficios obtenidas exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 10. Detalle completo de una solicitud de beneficio ──────────────────

  @Get('requests/:requestId')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'requestId', type: String })
  @ApiOkResponse({ type: BenefitRequestGatewayResponse })
  @ApiOperation({
    summary: 'Obtener detalle completo de una solicitud de Beneficio Social',
  })
  async getRequestDetail(
    @Param('requestId') requestId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const customerClientId = this.extractCustomerClientIdIfCustomer(request);
      const result = await sendKafkaRequest<BenefitRequestGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          BENEFIT_PROCESS_KAFKA_PATTERNS.GET_REQUEST_DETAIL,
          { requestId },
        ),
      );

      if (customerClientId && result.clientId.trim() !== customerClientId) {
        throw new ForbiddenException(
          'No tiene permisos para ver una solicitud de beneficio que no le pertenece.',
        );
      }

      return new ApiResponse(
        'Detalle de solicitud de beneficio obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 11. Padrón / Kardex de beneficios aplicados ─────────────────────────

  @Get('records')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'benefitType', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'offset', required: false })
  @ApiOkResponse({ type: PaginatedBenefitRecordsGatewayResponse })
  @ApiOperation({
    summary:
      'Listar padrón e historial de beneficios en public.acometida_beneficio',
  })
  async listRecords(
    @Req() request: Request,
    @Query('connectionId') connectionId?: string,
    @Query('clientId') clientId?: string,
    @Query('benefitType') benefitType?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<ApiResponse> {
    try {
      const customerClientId = this.extractCustomerClientIdIfCustomer(request);
      const effectiveClientId = customerClientId ?? clientId;

      const result =
        await sendKafkaRequest<PaginatedBenefitRecordsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            BENEFIT_PROCESS_KAFKA_PATTERNS.LIST_RECORDS,
            {
              connectionId,
              clientId: effectiveClientId,
              benefitType,
              status,
              limit: limit ? Number(limit) : 20,
              offset: offset ? Number(offset) : 0,
            },
          ),
        );

      return new ApiResponse(
        'Registro de beneficios sociales obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 12. Historial de beneficios por acometida ───────────────────────────

  @Get('connections/:connectionId/records')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'connectionId', type: String })
  @ApiOkResponse({ type: [BenefitRecordGatewayResponse] })
  @ApiOperation({
    summary: 'Obtener historial de beneficios de una acometida',
  })
  async getRecordsByConnection(
    @Param('connectionId') connectionId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const customerClientId = this.extractCustomerClientIdIfCustomer(request);
      if (customerClientId) {
        const status =
          await sendKafkaRequest<BenefitConnectionStatusGatewayResponse>(
            this.kafkaProxy.send(
              this.kafkaClient,
              BENEFIT_PROCESS_KAFKA_PATTERNS.GET_CONNECTION_STATUS,
              { connectionId },
            ),
          );
        if (
          status.clientId.trim() !== customerClientId &&
          status.activeBenefit?.clientId?.trim() !== customerClientId
        ) {
          throw new ForbiddenException(
            'No tiene permisos para consultar el historial de beneficios de esta acometida.',
          );
        }
      }

      const result = await sendKafkaRequest<BenefitRecordGatewayResponse[]>(
        this.kafkaProxy.send(
          this.kafkaClient,
          BENEFIT_PROCESS_KAFKA_PATTERNS.GET_RECORDS_BY_CONNECTION,
          { connectionId },
        ),
      );

      return new ApiResponse(
        'Historial de beneficios de la acometida obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }
}
