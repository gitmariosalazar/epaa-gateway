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
  MAX_SUSPENSION_DOCUMENT_SIZE_BYTES,
  SUSPENSION_PROCESS_KAFKA_PATTERNS,
} from '../../domain/constants/suspension-process.gateway.constants';
import {
  AdvanceSuspensionStatusGatewayRequest,
  ExecuteDirectSuspensionGatewayRequest,
  IssueSuspensionCutOrderGatewayRequest,
  ResubmitSuspensionDocumentsGatewayRequest,
  SubmitSuspensionGatewayRequest,
  UploadSuspensionFieldEvidenceGatewayRequest,
  UploadSuspensionPaymentReceiptGatewayRequest,
  ValidateSuspensionDocumentsGatewayRequest,
  ValidateSuspensionPaymentReceiptGatewayRequest,
} from '../../domain/dto/request/suspension-process.gateway.requests';
import {
  AdvanceSuspensionStatusGatewayResponse,
  IssueSuspensionCutOrderGatewayResponse,
  PaginatedSuspensionHistoryGatewayResponse,
  PaginatedSuspensionRequestsGatewayResponse,
  ResubmitSuspensionDocumentsGatewayResponse,
  SubmitSuspensionGatewayResponse,
  SuspensionConnectionStatusGatewayResponse,
  SuspensionHistoryEntryGatewayResponse,
  SuspensionRequestGatewayResponse,
  SuspensionRequirementGatewayResponse,
  UploadSuspensionFieldEvidenceGatewayResponse,
  UploadSuspensionPaymentReceiptGatewayResponse,
  ValidateSuspensionDocumentsGatewayResponse,
  ValidateSuspensionPaymentReceiptGatewayResponse,
} from '../../domain/dto/response/suspension-process.gateway.responses';
import { SuspensionDocumentUploadGatewayService } from '../services/suspension-document-upload.gateway.service';

@ApiTags('suspension-process')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('suspension-process')
export class SuspensionProcessGatewayController {
  private readonly logger = new Logger(SuspensionProcessGatewayController.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    private readonly documentUploadService: SuspensionDocumentUploadGatewayService,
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

  private parseOptionalBoolean(raw?: boolean | string): boolean {
    if (raw === undefined || raw === null || raw === '') return true;
    if (typeof raw === 'boolean') return raw;
    return raw.toLowerCase() !== 'false' && raw !== '0';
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

  // ── 1. Catálogo oficial de requisitos del Trámite 7 ─────────────────────

  @Get('requirements')
  @AllowedUserTypes('employee', 'customer')
  @ApiOperation({
    summary: 'Obtener requisitos oficiales del trámite Suspensión de Servicio',
  })
  @ApiOkResponse({ type: [SuspensionRequirementGatewayResponse] })
  async getRequirements(@Req() request: Request): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest<
        SuspensionRequirementGatewayResponse[]
      >(
        this.kafkaProxy.send(
          this.kafkaClient,
          SUSPENSION_PROCESS_KAFKA_PATTERNS.GET_REQUIREMENTS,
          {},
        ),
      );
      return new ApiResponse(
        'Requisitos de suspensión de servicio obtenidos exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2. Enviar solicitud formal de Suspensión (Temporal o Definitiva) ────

  @Post('requests/submit')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      limits: { fileSize: MAX_SUSPENSION_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: SubmitSuspensionGatewayRequest })
  @SwaggerApiResponse({ status: 201, type: SubmitSuspensionGatewayResponse })
  @ApiOperation({
    summary: 'Enviar solicitud de Suspensión Temporal o Definitiva (Atómico)',
  })
  async submitRequest(
    @Body() body: SubmitSuspensionGatewayRequest,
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

      const uploadedReferences = await Promise.all(
        (files ?? []).map((file, idx) =>
          this.documentUploadService.uploadFile({
            file,
            documentTypeCode:
              rawCodesOrIds[idx] ??
              rawCodesOrIds[0] ??
              'FORMULARIO_SUSPENSION_SERVICIO',
            uploadedBy: userId,
            extraMetadata: {
              proceso: 'SUSPENSION_SERVICIO',
              tipoSuspension: body.suspensionType,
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
        suspensionType: body.suspensionType,
        reason: body.reason,
        personType: body.personType,
        address: body.address,
        cadastralKey: body.cadastralKey,
        channelCode: body.channelCode,
        observation: body.observation,
        additionalData: this.parseAdditionalData(body.additionalData),
        documentIds: allDocumentIds,
        uploadedDocumentCodes,
      };

      this.logger.log(
        `📤 [POST /suspension-process/requests/submit] connection=${payload.connectionId} | type=${payload.suspensionType} | docs=${allDocumentIds.length}`,
      );

      const result = await sendKafkaRequest<SubmitSuspensionGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          SUSPENSION_PROCESS_KAFKA_PATTERNS.SUBMIT_REQUEST,
          payload,
        ),
      );

      return new ApiResponse(
        'Solicitud de suspensión de servicio enviada exitosamente',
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
  @ApiBody({ type: ValidateSuspensionDocumentsGatewayRequest })
  @ApiOkResponse({ type: ValidateSuspensionDocumentsGatewayResponse })
  @ApiOperation({
    summary: 'Validar documentos individuales de una solicitud de Suspensión',
  })
  async validateDocuments(
    @Param('requestId') requestId: string,
    @Body() body: ValidateSuspensionDocumentsGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const validatorId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<ValidateSuspensionDocumentsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.VALIDATE_DOCUMENTS,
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
      limits: { fileSize: MAX_SUSPENSION_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: ResubmitSuspensionDocumentsGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: ResubmitSuspensionDocumentsGatewayResponse,
  })
  @ApiOperation({
    summary: 'Reenviar documentos corregidos tras rechazo documental',
  })
  async resubmitDocuments(
    @Param('requestId') requestId: string,
    @Body() body: ResubmitSuspensionDocumentsGatewayRequest,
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
              rawCodesOrIds[idx] ||
              rawCodesOrIds[0] ||
              'FORMULARIO_SUSPENSION_SERVICIO',
            uploadedBy: userId,
            entityType: 'solicitud',
            entityId: requestId,
            extraMetadata: {
              proceso: 'SUSPENSION_SERVICIO',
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
        await sendKafkaRequest<ResubmitSuspensionDocumentsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.RESUBMIT_DOCUMENTS,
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

  // ── 5. Subir / reemplazar comprobante de pago de tasa ($25.00) ──────────

  @Post('requests/:requestId/payment-receipt')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: UploadSuspensionPaymentReceiptGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: UploadSuspensionPaymentReceiptGatewayResponse,
  })
  @ApiOperation({
    summary: 'Subir o reemplazar comprobante de pago de tasa de suspensión ($25.00)',
  })
  async uploadPaymentReceipt(
    @Param('requestId') requestId: string,
    @Body() body: UploadSuspensionPaymentReceiptGatewayRequest,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      let resolvedDocumentId = body.documentId?.trim() || '';

      if (file) {
        const uploaded = await this.documentUploadService.uploadFile({
          file,
          documentTypeCode: 'COMPROBANTE_TASA_SUSPENSION',
          uploadedBy: userId,
          entityType: 'solicitud',
          entityId: requestId,
          extraMetadata: {
            proceso: 'SUSPENSION_SERVICIO',
            etapa: 'PAGO_PENDIENTE',
            solicitudId: requestId,
            referenciaPago: body.paymentReference?.trim() || null,
          },
        });
        resolvedDocumentId = uploaded.documentId;
      }

      if (!resolvedDocumentId) {
        throw new BadRequestException(
          'Debe adjuntar el archivo del comprobante de pago en `file` o indicar un `documentId` válido.',
        );
      }

      const result =
        await sendKafkaRequest<UploadSuspensionPaymentReceiptGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.UPLOAD_PAYMENT_RECEIPT,
            {
              requestId,
              userId,
              requesterClientId,
              documentId: resolvedDocumentId,
              paymentReference: body.paymentReference,
              observation: body.observation,
            },
          ),
        );

      return new ApiResponse(
        result.replacedPreviousReceipt
          ? 'Nuevo comprobante de tasa cargado exitosamente.'
          : 'Comprobante de tasa cargado exitosamente para verificación.',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 6. Validar o rechazar comprobante de pago de tasa (empleado) ────────

  @Patch('requests/:requestId/validate-payment-receipt')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: ValidateSuspensionPaymentReceiptGatewayRequest })
  @ApiOkResponse({ type: ValidateSuspensionPaymentReceiptGatewayResponse })
  @ApiOperation({
    summary: 'Validar o rechazar comprobante de pago de tasa de suspensión',
  })
  async validatePaymentReceipt(
    @Param('requestId') requestId: string,
    @Body() body: ValidateSuspensionPaymentReceiptGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const validatorId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<ValidateSuspensionPaymentReceiptGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.VALIDATE_PAYMENT_RECEIPT,
            {
              requestId,
              validatorId,
              decision: body.decision,
              documentId: body.documentId,
              observation: body.observation,
              paymentReference: body.paymentReference,
            },
          ),
        );

      return new ApiResponse(
        result.paymentConfirmed
          ? 'Comprobante de tasa aprobado y pago confirmado (PAGO_CONFIRMADO).'
          : 'Comprobante de tasa rechazado. El cliente fue notificado.',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 6b. Emitir Orden de Corte a Cuadrilla (genera OT en work_orders) ────

  @Post('requests/:requestId/issue-cut-order')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: IssueSuspensionCutOrderGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: IssueSuspensionCutOrderGatewayResponse,
  })
  @ApiOperation({
    summary:
      'Emitir Orden de Corte a Cuadrilla (genera Orden de Trabajo real en work_orders y avanza a OT_INSTALACION_EMITIDA)',
  })
  async issueCutOrder(
    @Param('requestId') requestId: string,
    @Body() body: IssueSuspensionCutOrderGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const creatorId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<IssueSuspensionCutOrderGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.ISSUE_CUT_ORDER,
            {
              requestId,
              creatorId,
              technicianId: body.technicianId ?? null,
              priorityId: body.priorityId,
              scheduledDate: body.scheduledDate ?? null,
              description: body.description,
            },
          ),
        );

      return new ApiResponse(
        `Orden de Trabajo ${result.workOrderCode} (${result.workTypeName}) generada y asignada exitosamente.`,
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 7. Subir evidencia técnica de campo (Acta / Foto de corte ID 9) ─────

  @Post('requests/:requestId/field-evidence')
  @AllowedUserTypes('employee')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: UploadSuspensionFieldEvidenceGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: UploadSuspensionFieldEvidenceGatewayResponse,
  })
  @ApiOperation({
    summary: 'Adjuntar Acta o Fotografía de Suspensión en campo (EVIDENCIA_SUSPENSION)',
  })
  async uploadFieldEvidence(
    @Param('requestId') requestId: string,
    @Body() body: UploadSuspensionFieldEvidenceGatewayRequest,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      let resolvedDocumentId = body.documentId?.trim() || '';

      if (file) {
        const uploaded = await this.documentUploadService.uploadFile({
          file,
          documentTypeCode: 'EVIDENCIA_SUSPENSION',
          uploadedBy: userId,
          entityType: 'solicitud',
          entityId: requestId,
          extraMetadata: {
            proceso: 'SUSPENSION_SERVICIO',
            etapa: 'CORTE_CAMPO',
            solicitudId: requestId,
            numeroSello: body.sealNumber?.trim() || null,
          },
        });
        resolvedDocumentId = uploaded.documentId;
      }

      if (!resolvedDocumentId) {
        throw new BadRequestException(
          'Debe adjuntar el archivo de acta/fotografía de suspensión en `file` o indicar un `documentId` válido.',
        );
      }

      const result =
        await sendKafkaRequest<UploadSuspensionFieldEvidenceGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.UPLOAD_FIELD_EVIDENCE,
            {
              requestId,
              userId,
              documentId: resolvedDocumentId,
              sealNumber: body.sealNumber,
              cutoffReading: this.parseOptionalNumber(body.cutoffReading),
              observation: body.observation,
              markFieldCompleted: this.parseOptionalBoolean(
                body.markFieldCompleted,
              ),
            },
          ),
        );

      return new ApiResponse(
        result.transitionedToCompleted
          ? 'Evidencia de campo registrada y corte marcado como completado (INSTALACION_COMPLETADA).'
          : 'Evidencia de campo registrada exitosamente.',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 8. Avanzar estado de solicitud (SUMINISTRO_ACTIVO aplica suspensión) ─

  @Patch('requests/:requestId/status')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'requestId', type: String })
  @ApiBody({ type: AdvanceSuspensionStatusGatewayRequest })
  @ApiOkResponse({ type: AdvanceSuspensionStatusGatewayResponse })
  @ApiOperation({
    summary: 'Avanzar estado de solicitud de Suspensión (Trámite 7)',
  })
  async advanceStatus(
    @Param('requestId') requestId: string,
    @Body() body: AdvanceSuspensionStatusGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<AdvanceSuspensionStatusGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.ADVANCE_STATUS,
            {
              requestId,
              targetStatus: body.targetStatus,
              userId,
              comment: body.comment,
              rejectionReason: body.rejectionReason,
              paymentReference: body.paymentReference,
              sealNumber: body.sealNumber,
              cutoffReading: this.parseOptionalNumber(body.cutoffReading),
              extraData: body.extraData,
            },
          ),
        );

      return new ApiResponse(
        result.suspensionApplied
          ? 'Trámite finalizado y suspensión aplicada en catastro exitosamente'
          : `Estado de solicitud actualizado a ${result.newStatus}`,
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 9. Suspensión directa desde ventanilla / administración ─────────────

  @Post('connections/:connectionId/suspend')
  @AllowedUserTypes('employee')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_SUSPENSION_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'connectionId', type: String, example: '14-293' })
  @ApiBody({ type: ExecuteDirectSuspensionGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: SuspensionHistoryEntryGatewayResponse,
  })
  @ApiOperation({
    summary:
      'Ejecutar Suspensión Directa Temporal o Definitiva (fn_suspender_servicio_acometida)',
  })
  async executeDirectSuspension(
    @Param('connectionId') connectionId: string,
    @Body() body: ExecuteDirectSuspensionGatewayRequest,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      let documentId = body.documentId?.trim() || undefined;

      if (file) {
        const uploaded = await this.documentUploadService.uploadFile({
          file,
          documentTypeCode:
            body.documentTypeCode || 'EVIDENCIA_SUSPENSION',
          uploadedBy: userId,
          entityType: 'acometida',
          entityId: connectionId,
          extraMetadata: {
            proceso: 'SUSPENSION_DIRECTA',
            tipoSuspension: body.suspensionType,
            acometidaId: connectionId,
          },
        });
        documentId = uploaded.documentId;
      }

      const result =
        await sendKafkaRequest<SuspensionHistoryEntryGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.EXECUTE_DIRECT_SUSPENSION,
            {
              connectionId,
              suspensionType: body.suspensionType,
              userId,
              reason: body.reason,
              procedureNumber: body.procedureNumber,
              observations: body.observations,
              requestId: body.requestId,
              documentId,
              effectiveDate: body.effectiveDate,
            },
          ),
        );

      return new ApiResponse(
        'Suspensión de acometida ejecutada exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 10. Consultar estado y elegibilidad de suspensión de acometida ──────

  @Get('connections/:connectionId/status')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'connectionId', type: String })
  @ApiOkResponse({ type: SuspensionConnectionStatusGatewayResponse })
  @ApiOperation({
    summary:
      'Consultar estado actual de una acometida y elegibilidad para suspensión temporal o definitiva',
  })
  async getConnectionStatus(
    @Param('connectionId') connectionId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const result =
        await sendKafkaRequest<SuspensionConnectionStatusGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.GET_CONNECTION_STATUS,
            { connectionId },
          ),
        );

      if (
        requesterClientId &&
        result.clientId.trim() !== requesterClientId
      ) {
        throw new ForbiddenException(
          'Solo puede consultar el estado de acometidas registradas a su nombre.',
        );
      }

      return new ApiResponse(
        'Estado de acometida obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 11. Listar solicitudes de suspensión ────────────────────────────────

  @Get('requests')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'suspensionType', required: false, enum: ['TEMPORAL', 'DEFINITIVA'] })
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'analystId', required: false })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiOkResponse({ type: PaginatedSuspensionRequestsGatewayResponse })
  async listRequests(
    @Req() request: Request,
    @Query('status') status?: string,
    @Query('suspensionType') suspensionType?: string,
    @Query('connectionId') connectionId?: string,
    @Query('clientId') clientId?: string,
    @Query('analystId') analystId?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ApiResponse> {
    try {
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const effectiveClientId = requesterClientId || clientId;

      const result =
        await sendKafkaRequest<PaginatedSuspensionRequestsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.LIST_REQUESTS,
            {
              status,
              suspensionType,
              connectionId,
              clientId: effectiveClientId,
              analystId: requesterClientId ? undefined : analystId,
              limit,
              offset,
            },
          ),
        );

      return new ApiResponse(
        'Listado de solicitudes de suspensión obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 12. Detalle completo de una solicitud de suspensión ─────────────────

  @Get('requests/:requestId')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'requestId', type: String })
  @ApiOkResponse({ type: SuspensionRequestGatewayResponse })
  async getRequestDetail(
    @Param('requestId') requestId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const result = await sendKafkaRequest<SuspensionRequestGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          SUSPENSION_PROCESS_KAFKA_PATTERNS.GET_REQUEST_DETAIL,
          { requestId },
        ),
      );

      if (
        requesterClientId &&
        result.clientId.trim() !== requesterClientId
      ) {
        throw new ForbiddenException(
          'No tiene permisos para ver una solicitud de suspensión que no le pertenece.',
        );
      }

      return new ApiResponse(
        'Detalle de solicitud de suspensión obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 13. Kardex global / por cliente de suspensiones ─────────────────────

  @Get('history')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({ name: 'connectionId', required: false })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'suspensionType', required: false, enum: ['TEMPORAL', 'DEFINITIVA'] })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiOkResponse({ type: PaginatedSuspensionHistoryGatewayResponse })
  async getSuspensionHistory(
    @Req() request: Request,
    @Query('connectionId') connectionId?: string,
    @Query('clientId') clientId?: string,
    @Query('suspensionType') suspensionType?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ApiResponse> {
    try {
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const effectiveClientId = requesterClientId || clientId;

      const result =
        await sendKafkaRequest<PaginatedSuspensionHistoryGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            SUSPENSION_PROCESS_KAFKA_PATTERNS.GET_SUSPENSION_HISTORY,
            {
              connectionId,
              clientId: effectiveClientId,
              suspensionType,
              limit,
              offset,
            },
          ),
        );

      return new ApiResponse(
        'Kardex de suspensiones obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 14. Historial de suspensiones de una acometida ──────────────────────

  @Get('connections/:connectionId/history')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'connectionId', type: String })
  @ApiOkResponse({ type: [SuspensionHistoryEntryGatewayResponse] })
  async getHistoryByConnection(
    @Param('connectionId') connectionId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const result = await sendKafkaRequest<
        SuspensionHistoryEntryGatewayResponse[]
      >(
        this.kafkaProxy.send(
          this.kafkaClient,
          SUSPENSION_PROCESS_KAFKA_PATTERNS.GET_HISTORY_BY_CONNECTION,
          { connectionId },
        ),
      );

      if (
        requesterClientId &&
        result.some((item) => item.clientId.trim() !== requesterClientId)
      ) {
        throw new ForbiddenException(
          'Solo puede consultar el historial de suspensiones de sus propias acometidas.',
        );
      }

      return new ApiResponse(
        'Historial de suspensiones de la acometida obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }
}
