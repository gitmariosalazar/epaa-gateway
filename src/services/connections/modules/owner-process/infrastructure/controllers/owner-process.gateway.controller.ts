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
  MAX_OWNER_DOCUMENT_SIZE_BYTES,
  OWNER_PROCESS_KAFKA_PATTERNS,
} from '../../domain/constants/owner-process.gateway.constants';
import { SubmitOwnerChangeGatewayRequest } from '../../domain/dto/request/submit-owner-change.gateway.request';
import { ValidateOwnerChangeDocumentsGatewayRequest } from '../../domain/dto/request/validate-owner-change-documents.gateway.request';
import { ResubmitOwnerChangeDocumentsGatewayRequest } from '../../domain/dto/request/resubmit-owner-change-documents.gateway.request';
import { UploadOwnerPaymentReceiptGatewayRequest } from '../../domain/dto/request/upload-owner-payment-receipt.gateway.request';
import { ValidateOwnerPaymentReceiptGatewayRequest } from '../../domain/dto/request/validate-owner-payment-receipt.gateway.request';
import { AdvanceOwnerChangeStatusGatewayRequest } from '../../domain/dto/request/advance-owner-change-status.gateway.request';
import { ExecuteDirectOwnerChangeGatewayRequest } from '../../domain/dto/request/execute-direct-owner-change.gateway.request';
import { OwnerRequirementGatewayResponse } from '../../domain/dto/response/owner-requirement.gateway.response';
import { CurrentOwnerGatewayResponse } from '../../domain/dto/response/current-owner.gateway.response';
import {
  OwnerHistoryEntryGatewayResponse,
  PaginatedOwnerHistoryGatewayResponse,
} from '../../domain/dto/response/owner-history.gateway.response';
import {
  AdvanceOwnerChangeStatusGatewayResponse,
  OwnerChangeRequestGatewayResponse,
  PaginatedOwnerChangeRequestsGatewayResponse,
  SubmitOwnerChangeGatewayResponse,
} from '../../domain/dto/response/owner-change-request.gateway.response';
import { ValidateOwnerChangeDocumentsGatewayResponse } from '../../domain/dto/response/validate-owner-change-documents.gateway.response';
import { ResubmitOwnerChangeDocumentsGatewayResponse } from '../../domain/dto/response/resubmit-owner-change-documents.gateway.response';
import {
  UploadOwnerPaymentReceiptGatewayResponse,
  ValidateOwnerPaymentReceiptGatewayResponse,
} from '../../domain/dto/response/owner-payment-receipt.gateway.response';
import { OwnerDocumentUploadGatewayService } from '../services/owner-document-upload.gateway.service';

@ApiTags('owner-process')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('owner-process')
export class OwnerProcessGatewayController {
  private readonly logger = new Logger(OwnerProcessGatewayController.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    private readonly documentUploadService: OwnerDocumentUploadGatewayService,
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

  /**
   * Si el token JWT corresponde a un cliente (`user_type === 'customer'`),
   * retorna su identificador de cliente (cédula/RUC) para aplicar blindaje de titularidad.
   * Para empleados (`employee`), retorna `undefined` preservando el flujo completo de ventanilla.
   */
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
      throw new BadRequestException(
        `Valor numérico inválido para lectura de corte: "${raw}"`,
      );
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

  // ── 1. Catálogo dinámico de requisitos del Trámite 3 ────────────────────

  @Get('requirements')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({
    name: 'personType',
    required: false,
    enum: ['NATURAL', 'JURIDICA'],
    description: 'Filtra requisitos aplicables según persona natural o jurídica',
  })
  @ApiOperation({
    summary: 'Obtener requisitos oficiales del trámite Cambio de Propietario',
    description:
      'Consulta tramites.tramite_requisito homologado con documents.tipo_documento para el Trámite 3 (CAMBIO_TITULAR).',
  })
  @ApiOkResponse({ type: [OwnerRequirementGatewayResponse] })
  async getRequirements(
    @Query('personType') personType: string | undefined,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest<OwnerRequirementGatewayResponse[]>(
        this.kafkaProxy.send(
          this.kafkaClient,
          OWNER_PROCESS_KAFKA_PATTERNS.GET_REQUIREMENTS,
          { personType },
        ),
      );
      return new ApiResponse(
        'Requisitos de cambio de propietario obtenidos exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2. Solicitud formal de Cambio de Propietario con documentos ─────────

  @Post('requests/submit')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FilesInterceptor('files', 15, {
      limits: { fileSize: MAX_OWNER_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiOperation({
    summary: 'Enviar solicitud de Cambio de Propietario con documentos (Atómico)',
    description:
      'Sube los archivos del expediente a documents-service (MinIO + documents.documento), crea la solicitud tipo 3 en tramites.solicitud, vincula documents.relacion_solicitud, asigna analista y transiciona a DOCS_SUBMITTED.',
  })
  @ApiBody({ type: SubmitOwnerChangeGatewayRequest })
  @SwaggerApiResponse({ status: 201, type: SubmitOwnerChangeGatewayResponse })
  async submitOwnerChangeRequest(
    @Body() body: SubmitOwnerChangeGatewayRequest,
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
            documentTypeCode: rawCodesOrIds[idx] ?? rawCodesOrIds[0] ?? 'ESCRITURA_PROPIEDAD',
            uploadedBy: userId,
            extraMetadata: {
              proceso: 'CAMBIO_TITULAR',
              acometidaId: body.connectionId,
              nuevoClienteId: body.newClientId,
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
        newClientId: body.newClientId,
        userId,
        requesterClientId,
        personType: body.personType,
        address: body.address,
        cadastralKey: body.cadastralKey,
        channelCode: body.channelCode,
        supportDocument: body.supportDocument,
        cutoffReading: this.parseOptionalNumber(body.cutoffReading),
        observation: body.observation,
        additionalData: this.parseAdditionalData(body.additionalData),
        documentIds: allDocumentIds,
        uploadedDocumentCodes,
      };

      this.logger.log(
        `📤 [POST /owner-process/requests/submit] connection=${payload.connectionId} -> newClient=${payload.newClientId} | docs=${allDocumentIds.length}`,
      );

      const result = await sendKafkaRequest<SubmitOwnerChangeGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          OWNER_PROCESS_KAFKA_PATTERNS.SUBMIT_REQUEST,
          payload,
        ),
      );

      return new ApiResponse(
        'Solicitud de cambio de propietario enviada exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2.B. Validación documental por empleado (DOCS_APPROVED / DOCS_REJECTED) ─

  @Patch('requests/:requestId/validate-documents')
  @AllowedUserTypes('employee')
  @ApiParam({
    name: 'requestId',
    type: String,
    description: 'UUID de tramites.solicitud (Trámite 3)',
  })
  @ApiBody({ type: ValidateOwnerChangeDocumentsGatewayRequest })
  @ApiOperation({
    summary: 'Validar documentos individuales de una solicitud de Cambio de Propietario',
    description:
      'Permite al analista aprobar o rechazar cada archivo en documents.documento con trazabilidad de auditoría. Transiciona automáticamente la solicitud a DOCS_APPROVED (si todos aprobados) o DOCS_REJECTED (si hay algún rechazo) y notifica al cliente.',
  })
  @ApiOkResponse({ type: ValidateOwnerChangeDocumentsGatewayResponse })
  async validateDocuments(
    @Param('requestId') requestId: string,
    @Body() body: ValidateOwnerChangeDocumentsGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const validatorId = this.extractAuthenticatedUserId(request);
      this.logger.log(
        `🔎 [PATCH /owner-process/requests/${requestId}/validate-documents] validator=${validatorId} | decisions=${body.decisions.length}`,
      );

      const result =
        await sendKafkaRequest<ValidateOwnerChangeDocumentsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.VALIDATE_DOCUMENTS,
            {
              requestId,
              validatorId,
              decisions: body.decisions,
              generalComment: body.generalComment,
            },
          ),
        );

      return new ApiResponse(
        result.statusChanged
          ? `Documentos validados exitosamente. Solicitud actualizada a ${result.newStatus}`
          : 'Decisiones documentales registradas exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2.C. Subsanación / Reenvío de documentos rechazados por el cliente ────

  @Post('requests/:requestId/resubmit-documents')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FilesInterceptor('files', 15, {
      limits: { fileSize: MAX_OWNER_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({
    name: 'requestId',
    type: String,
    description: 'UUID de tramites.solicitud en estado DOCS_REJECTED',
  })
  @ApiBody({ type: ResubmitOwnerChangeDocumentsGatewayRequest })
  @ApiOperation({
    summary: 'Reenviar / corregir documentos rechazados de Cambio de Propietario',
    description:
      'Sube los archivos corregidos a documents-service, marca los documentos rechazados previos como EXPIRADO (preservando historial legal), vincula los nuevos archivos en documents.relacion_solicitud y, cuando ya no quedan documentos rechazados, devuelve la solicitud a DOCS_SUBMITTED notificando al analista.',
  })
  @SwaggerApiResponse({
    status: 201,
    type: ResubmitOwnerChangeDocumentsGatewayResponse,
  })
  async resubmitRejectedDocuments(
    @Param('requestId') requestId: string,
    @Body() body: ResubmitOwnerChangeDocumentsGatewayRequest,
    @Req() request: Request,
    @UploadedFiles() files?: Express.Multer.File[],
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);

      const rawCodesOrIds = (body.documentTypeCodes || body.documentTypeIds || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      const rawReplacedIds = (body.replacedDocumentIds || '')
        .split(',')
        .map((item) => item.trim());

      const uploadedReplacements = await Promise.all(
        (files ?? []).map(async (file, idx) => {
          const uploaded = await this.documentUploadService.uploadFile({
            file,
            documentTypeCode:
              rawCodesOrIds[idx] ?? rawCodesOrIds[0] ?? 'ESCRITURA_PROPIEDAD',
            uploadedBy: userId,
            extraMetadata: {
              proceso: 'CAMBIO_TITULAR_SUBSANACION',
              solicitudId: requestId,
            },
          });

          const rawReplaced = rawReplacedIds[idx] ?? '';
          const replacedDocumentId =
            rawReplaced && rawReplaced.toUpperCase() !== 'NONE'
              ? rawReplaced
              : null;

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
          'Debe adjuntar al menos un archivo en `files` o indicar reemplazos válidos en `replacements`.',
        );
      }

      this.logger.log(
        `🔁 [POST /owner-process/requests/${requestId}/resubmit-documents] user=${userId} | items=${allReplacements.length}`,
      );

      const result =
        await sendKafkaRequest<ResubmitOwnerChangeDocumentsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.RESUBMIT_DOCUMENTS,
            {
              requestId,
              userId,
              replacements: allReplacements,
              observation: body.observation,
            },
          ),
        );

      return new ApiResponse(
        result.transitionedToSubmitted
          ? 'Documentos corregidos enviados exitosamente. La solicitud volvió a revisión documental (DOCS_SUBMITTED).'
          : `Documentos corregidos cargados. Aún quedan ${result.remainingRejectedCount} documento(s) rechazado(s) por subsanar.`,
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2.D. Subir / reemplazar comprobante de pago (cliente o empleado) ────

  @Post('requests/:requestId/payment-receipt')
  @AllowedUserTypes('employee', 'customer')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({
    name: 'requestId',
    type: String,
    description: 'UUID de tramites.solicitud (Trámite 3 en PAGO_PENDIENTE)',
  })
  @ApiBody({ type: UploadOwnerPaymentReceiptGatewayRequest })
  @SwaggerApiResponse({
    status: 201,
    type: UploadOwnerPaymentReceiptGatewayResponse,
  })
  @ApiOperation({
    summary: 'Subir o reemplazar comprobante de pago de Cambio de Propietario',
    description:
      'Permite tanto al ciudadano como al empleado adjuntar el comprobante de pago/depósito (COMPROBANTE_PAGO) cuando la solicitud está en PAGO_PENDIENTE. Si existía un comprobante rechazado o previo, lo marca como EXPIRADO y vincula el nuevo.',
  })
  async uploadPaymentReceipt(
    @Param('requestId') requestId: string,
    @Body() body: UploadOwnerPaymentReceiptGatewayRequest,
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
          documentTypeCode: 'COMPROBANTE_PAGO',
          uploadedBy: userId,
          entityType: 'solicitud',
          entityId: requestId,
          extraMetadata: {
            proceso: 'CAMBIO_TITULAR',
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

      this.logger.log(
        `💳 [POST /owner-process/requests/${requestId}/payment-receipt] user=${userId} | doc=${resolvedDocumentId}`,
      );

      const result =
        await sendKafkaRequest<UploadOwnerPaymentReceiptGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.UPLOAD_PAYMENT_RECEIPT,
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
          ? 'Nuevo comprobante de pago cargado exitosamente para verificación.'
          : 'Comprobante de pago cargado exitosamente para verificación.',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 2.E. Validar o rechazar comprobante de pago (empleado) ──────────────

  @Patch('requests/:requestId/validate-payment-receipt')
  @AllowedUserTypes('employee')
  @ApiParam({
    name: 'requestId',
    type: String,
    description: 'UUID de tramites.solicitud (Trámite 3 en PAGO_PENDIENTE)',
  })
  @ApiBody({ type: ValidateOwnerPaymentReceiptGatewayRequest })
  @ApiOperation({
    summary: 'Validar o rechazar el comprobante de pago de Cambio de Propietario',
    description:
      'Si el empleado APRUEBA el comprobante, la solicitud avanza automáticamente de PAGO_PENDIENTE a PAGO_CONFIRMADO y se notifica al cliente. Si lo RECHAZA (con motivo obligatorio), permanece en PAGO_PENDIENTE y notifica al cliente para cargar un nuevo comprobante.',
  })
  @ApiOkResponse({ type: ValidateOwnerPaymentReceiptGatewayResponse })
  async validatePaymentReceipt(
    @Param('requestId') requestId: string,
    @Body() body: ValidateOwnerPaymentReceiptGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const validatorId = this.extractAuthenticatedUserId(request);
      this.logger.log(
        `🔎 [PATCH /owner-process/requests/${requestId}/validate-payment-receipt] validator=${validatorId} | decision=${body.decision}`,
      );

      const result =
        await sendKafkaRequest<ValidateOwnerPaymentReceiptGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.VALIDATE_PAYMENT_RECEIPT,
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
          ? 'Comprobante de pago aprobado y pago confirmado (PAGO_CONFIRMADO).'
          : 'Comprobante de pago rechazado. El cliente fue notificado para subir un nuevo comprobante.',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 3. Listar solicitudes de Cambio de Propietario ──────────────────────

  @Get('requests')
  @AllowedUserTypes('employee', 'customer')
  @ApiQuery({ name: 'status', required: false, example: 'DOCS_SUBMITTED' })
  @ApiQuery({ name: 'connectionId', required: false, example: '14-293' })
  @ApiQuery({ name: 'clientId', required: false, example: '1102548963' })
  @ApiQuery({ name: 'analystId', required: false })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiOperation({
    summary: 'Listar solicitudes de Cambio de Propietario (Trámite 3)',
  })
  @ApiOkResponse({ type: PaginatedOwnerChangeRequestsGatewayResponse })
  async listRequests(
    @Query('status') status: string | undefined,
    @Query('connectionId') connectionId: string | undefined,
    @Query('clientId') clientId: string | undefined,
    @Query('analystId') analystId: string | undefined,
    @Query('limit') limit: number | undefined,
    @Query('offset') offset: number | undefined,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result =
        await sendKafkaRequest<PaginatedOwnerChangeRequestsGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.LIST_REQUESTS,
            { status, connectionId, clientId, analystId, limit, offset },
          ),
        );
      return new ApiResponse(
        'Solicitudes de cambio de propietario obtenidas exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 4. Detalle completo de una solicitud de Cambio de Propietario ───────

  @Get('requests/:requestId')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'requestId', type: String, description: 'UUID de tramites.solicitud' })
  @ApiOperation({
    summary: 'Obtener detalle completo de un expediente de Cambio de Propietario',
    description:
      'Retorna datos de la solicitud, titular anterior y nuevo, documentos del expediente, historial de estados y stepper del Trámite 3.',
  })
  @ApiOkResponse({ type: OwnerChangeRequestGatewayResponse })
  async getRequestDetail(
    @Param('requestId') requestId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest<OwnerChangeRequestGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          OWNER_PROCESS_KAFKA_PATTERNS.GET_REQUEST_DETAIL,
          { requestId },
        ),
      );
      return new ApiResponse(
        'Detalle de solicitud de cambio de propietario obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 5. Avanzar estado de solicitud (y ejecutar traspaso al finalizar) ───

  @Patch('requests/:requestId/status')
  @AllowedUserTypes('employee')
  @ApiParam({ name: 'requestId', type: String, description: 'UUID de tramites.solicitud' })
  @ApiBody({ type: AdvanceOwnerChangeStatusGatewayRequest })
  @ApiOperation({
    summary: 'Avanzar estado de una solicitud de Cambio de Propietario',
    description:
      'Valida la máquina de estados del Trámite 3. Al transicionar a SUMINISTRO_ACTIVO dispara automáticamente public.fn_cambiar_propietario_acometida transfiriendo titularidad y replicando documentos a documents.relacion_acometida.',
  })
  @ApiOkResponse({ type: AdvanceOwnerChangeStatusGatewayResponse })
  async advanceRequestStatus(
    @Param('requestId') requestId: string,
    @Body() body: AdvanceOwnerChangeStatusGatewayRequest,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      const result =
        await sendKafkaRequest<AdvanceOwnerChangeStatusGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.ADVANCE_STATUS,
            {
              requestId,
              targetStatus: body.targetStatus,
              userId,
              comment: body.comment,
              rejectionReason: body.rejectionReason,
              cutoffReading: this.parseOptionalNumber(body.cutoffReading),
              supportDocument: body.supportDocument,
              paymentReference: body.paymentReference,
              extraData: body.extraData,
            },
          ),
        );

      return new ApiResponse(
        result.ownershipTransferred
          ? 'Trámite finalizado y titularidad transferida exitosamente'
          : `Estado de solicitud actualizado a ${result.newStatus}`,
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 6. Cambio Directo de Propietario (Ventanilla / Administración) ──────

  @Post('connections/:connectionId/change-owner')
  @AllowedUserTypes('employee')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_OWNER_DOCUMENT_SIZE_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'connectionId', type: String, example: '14-293' })
  @ApiBody({ type: ExecuteDirectOwnerChangeGatewayRequest })
  @ApiOperation({
    summary: 'Ejecutar Cambio Directo de Propietario de una Acometida (Atómico)',
    description:
      'Invoca directamente public.fn_cambiar_propietario_acometida con bloqueo pesimista FOR UPDATE, cerrando el titular anterior, creando el registro en public.propietario_acometida y actualizando public.acometida.cliente_id. Acepta archivo de respaldo opcional.',
  })
  @SwaggerApiResponse({ status: 201, type: OwnerHistoryEntryGatewayResponse })
  async executeDirectOwnerChange(
    @Param('connectionId') connectionId: string,
    @Body() body: ExecuteDirectOwnerChangeGatewayRequest,
    @Req() request: Request,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ApiResponse> {
    try {
      const userId = this.extractAuthenticatedUserId(request);
      let documentId = body.documentId?.trim();

      if (file) {
        const uploaded = await this.documentUploadService.uploadFile({
          file,
          documentTypeCode: body.documentTypeCode || 'ESCRITURA_PROPIEDAD',
          uploadedBy: userId,
          entityType: 'acometida',
          entityId: connectionId.trim(),
          extraMetadata: {
            proceso: 'CAMBIO_TITULAR_DIRECTO',
            nuevoClienteId: body.newClientId,
            numeroTramite: body.procedureNumber ?? null,
          },
        });
        documentId = uploaded.documentId;
      }

      const result = await sendKafkaRequest<OwnerHistoryEntryGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          OWNER_PROCESS_KAFKA_PATTERNS.EXECUTE_DIRECT_CHANGE,
          {
            connectionId,
            newClientId: body.newClientId,
            userId,
            procedureNumber: body.procedureNumber,
            supportDocument: body.supportDocument,
            cutoffReading: this.parseOptionalNumber(body.cutoffReading),
            observation: body.observation,
            documentId,
            requestId: body.requestId,
          },
        ),
      );

      return new ApiResponse(
        'Cambio de propietario ejecutado exitosamente',
        result,
        request.url,
        201,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 7. Consultar titular actual de una acometida ────────────────────────

  @Get('connections/:connectionId/current-owner')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'connectionId', type: String, example: '14-293' })
  @ApiOperation({
    summary: 'Obtener ficha del titular vigente de una acometida',
  })
  @ApiOkResponse({ type: CurrentOwnerGatewayResponse })
  async getCurrentOwner(
    @Param('connectionId') connectionId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const requesterClientId = this.extractCustomerClientIdIfCustomer(request);
      const result = await sendKafkaRequest<CurrentOwnerGatewayResponse>(
        this.kafkaProxy.send(
          this.kafkaClient,
          OWNER_PROCESS_KAFKA_PATTERNS.GET_CURRENT_OWNER,
          { connectionId },
        ),
      );
      if (
        requesterClientId &&
        result.currentClientId.trim() !== requesterClientId
      ) {
        throw new ForbiddenException(
          'Solo puede consultar acometidas registradas a su nombre.',
        );
      }
      return new ApiResponse(
        'Titular actual obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 8. Consultar Kardex / Historial completo de propietarios ────────────

  @Get('connections/:connectionId/history')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'connectionId', type: String, example: '14-293' })
  @ApiOperation({
    summary: 'Obtener Kardex histórico de propietarios de una acometida',
    description:
      'Retorna la línea de tiempo completa de titularidad desde public.propietario_acometida con nombres y enlaces al documento de respaldo en documents.documento.',
  })
  @ApiOkResponse({ type: [OwnerHistoryEntryGatewayResponse] })
  async getOwnerHistoryByConnection(
    @Param('connectionId') connectionId: string,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result = await sendKafkaRequest<OwnerHistoryEntryGatewayResponse[]>(
        this.kafkaProxy.send(
          this.kafkaClient,
          OWNER_PROCESS_KAFKA_PATTERNS.GET_HISTORY_BY_CONNECTION,
          { connectionId },
        ),
      );
      return new ApiResponse(
        'Historial de propietarios obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }

  // ── 9. Consultar historial de titularidades por cliente ─────────────────

  @Get('clients/:clientId/history')
  @AllowedUserTypes('employee', 'customer')
  @ApiParam({ name: 'clientId', type: String, example: '1102548963' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiOperation({
    summary: 'Obtener historial de acometidas asociadas a un cliente (actual o histórico)',
  })
  @ApiOkResponse({ type: PaginatedOwnerHistoryGatewayResponse })
  async getOwnerHistoryByClient(
    @Param('clientId') clientId: string,
    @Query('limit') limit: number | undefined,
    @Query('offset') offset: number | undefined,
    @Req() request: Request,
  ): Promise<ApiResponse> {
    try {
      const result =
        await sendKafkaRequest<PaginatedOwnerHistoryGatewayResponse>(
          this.kafkaProxy.send(
            this.kafkaClient,
            OWNER_PROCESS_KAFKA_PATTERNS.GET_HISTORY_BY_CLIENT,
            { clientId, limit, offset },
          ),
        );
      return new ApiResponse(
        'Historial de titularidad del cliente obtenido exitosamente',
        result,
        request.url,
      );
    } catch (error) {
      this.rethrowGatewayError(error);
    }
  }
}
