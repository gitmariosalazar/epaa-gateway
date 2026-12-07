import { Injectable, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createHash } from 'crypto';
import { environments } from '../../../../../../settings/environments/environments';
import { OWNER_DOCUMENT_ID_TO_CODE } from '../../domain/constants/owner-process.gateway.constants';

export interface UploadedOwnerDocumentReference {
  documentId: string;
  documentTypeCode: string;
  originalName: string;
  storagePath: string;
  hashSha256: string;
}

interface DocumentsUploadApiResponse {
  documento?: {
    documento_id?: string;
    storage_path?: string;
  };
  documento_id?: string;
  id?: string;
  uploadUrl?: string;
  downloadUrl?: string;
  storage_path?: string;
}

/**
 * OwnerDocumentUploadGatewayService — Servicio de infraestructura SRP en Gateway.
 * Sube binarios directamente al microservicio `documents` (MinIO + `documents.documento`)
 * evitando enviar archivos pesados por Kafka. Zero `any`.
 */
@Injectable()
export class OwnerDocumentUploadGatewayService {
  private readonly logger = new Logger(OwnerDocumentUploadGatewayService.name);

  private getDocumentsUploadUrl(): string {
    const host =
      process.env.DOCUMENTS_MICROSERVICE_HOST ||
      (environments.NODE_ENV === 'production'
        ? 'documents-service'
        : 'documents-service-dev');
    const port =
      Number(process.env.DOCUMENTS_MICROSERVICE_PORT) ||
      (environments.NODE_ENV === 'production' ? 3019 : 4019);
    return `http://${host}:${port}/documents/upload`;
  }

  public resolveDocumentTypeCode(rawCodeOrId?: string): string {
    const cleaned = rawCodeOrId?.trim();
    if (!cleaned) return 'ESCRITURA_PROPIEDAD';
    return OWNER_DOCUMENT_ID_TO_CODE[cleaned] ?? cleaned.toUpperCase();
  }

  async uploadFile(params: {
    file: Express.Multer.File;
    documentTypeCode: string;
    uploadedBy: string;
    entityType?: 'acometida' | 'solicitud';
    entityId?: string;
    extraMetadata?: Record<string, unknown>;
  }): Promise<UploadedOwnerDocumentReference> {
    const resolvedCode = this.resolveDocumentTypeCode(params.documentTypeCode);
    const hashSha256 = createHash('sha256')
      .update(params.file.buffer)
      .digest('hex');

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(params.file.buffer)], {
      type: params.file.mimetype || 'application/octet-stream',
    });

    formData.append('file', blob, params.file.originalname);
    formData.append('codigoTipoDocumento', resolvedCode);
    formData.append('fileHashSha256', hashSha256);
    formData.append('uploadedBy', params.uploadedBy);
    formData.append('nivelAcceso', 'PRIVADO');

    if (params.entityType && params.entityId) {
      formData.append('entityType', params.entityType);
      formData.append('entityId', params.entityId);
    }

    if (params.extraMetadata) {
      formData.append('metadatosExtras', JSON.stringify(params.extraMetadata));
    }

    const uploadUrl = this.getDocumentsUploadUrl();
    this.logger.log(
      `📤 [OWNER-PROCESS -> DOCUMENTS] Uploading "${params.file.originalname}" (${resolvedCode}) to ${uploadUrl}`,
    );

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(
        `❌ Documents service rejected upload (${response.status}): ${errorText}`,
      );
      throw new RpcException({
        statusCode: 502,
        message: `Error al almacenar documento "${params.file.originalname}" en documents-service: HTTP ${response.status}`,
      });
    }

    const payload = (await response.json()) as DocumentsUploadApiResponse;
    const documentId =
      payload.documento?.documento_id || payload.documento_id || payload.id;

    if (!documentId) {
      throw new RpcException({
        statusCode: 502,
        message: `documents-service no retornó documento_id para "${params.file.originalname}".`,
      });
    }

    const storagePath =
      payload.documento?.storage_path ||
      payload.storage_path ||
      payload.downloadUrl ||
      payload.uploadUrl ||
      '';

    return {
      documentId: String(documentId),
      documentTypeCode: resolvedCode,
      originalName: params.file.originalname,
      storagePath: String(storagePath),
      hashSha256,
    };
  }
}
