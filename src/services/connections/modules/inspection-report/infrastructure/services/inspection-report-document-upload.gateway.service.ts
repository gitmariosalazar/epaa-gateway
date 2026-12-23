import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createHash } from 'crypto';
import { environments } from '../../../../../../settings/environments/environments';
import {
  ALLOWED_SIGNED_INSPECTION_REPORT_EXTENSIONS,
  SIGNED_INSPECTION_REPORT_DOCUMENT_TYPE_CODE,
} from '../../domain/constants/inspection-report.gateway.constants';
import type {
  IInspectionReportDocumentUploadPort,
  UploadSignedInspectionReportParams,
  UploadedSignedInspectionReportReference,
} from '../../domain/contracts/inspection-report-document-upload.port';

interface DocumentsUploadApiResponse {
  readonly documento?: {
    readonly documento_id?: string;
    readonly storage_path?: string;
  };
  readonly documento_id?: string;
  readonly id?: string;
  readonly storage_path?: string;
}

/**
 * InspectionReportDocumentUploadGatewayService — Infrastructure Adapter (SRP & DIP)
 *
 * Uploads physical signed inspection report PDFs directly to `documents-service`
 * (MinIO + `documents.documento`) so heavy binaries never traverse Kafka.
 */
@Injectable()
export class InspectionReportDocumentUploadGatewayService
  implements IInspectionReportDocumentUploadPort
{
  private readonly logger = new Logger(
    InspectionReportDocumentUploadGatewayService.name,
  );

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

  private validateFile(file: Express.Multer.File): void {
    if (!file || !file.buffer || file.size === 0) {
      throw new BadRequestException(
        'El archivo del informe técnico firmado está vacío o es inválido.',
      );
    }

    const extension = file.originalname.split('.').pop()?.toLowerCase() ?? '';
    const allowed: readonly string[] =
      ALLOWED_SIGNED_INSPECTION_REPORT_EXTENSIONS;
    if (!extension || !allowed.includes(extension)) {
      throw new BadRequestException(
        `Extensión ".${extension || 'desconocida'}" no permitida para el informe firmado. Formatos aceptados: ${allowed.map((ext) => ext.toUpperCase()).join(', ')}.`,
      );
    }
  }

  async uploadSignedInspectionReport(
    params: UploadSignedInspectionReportParams,
  ): Promise<UploadedSignedInspectionReportReference> {
    this.validateFile(params.file);

    const documentTypeCode =
      params.documentTypeCode?.trim().toUpperCase() ||
      SIGNED_INSPECTION_REPORT_DOCUMENT_TYPE_CODE;
    const hashSha256 = createHash('sha256')
      .update(params.file.buffer)
      .digest('hex');

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(params.file.buffer)], {
      type: params.file.mimetype || 'application/octet-stream',
    });

    formData.append('file', blob, params.file.originalname);
    formData.append('codigoTipoDocumento', documentTypeCode);
    formData.append('fileHashSha256', hashSha256);
    formData.append('uploadedBy', params.uploadedBy);
    formData.append('nivelAcceso', 'PRIVADO');

    const normalizedSolicitudId = params.solicitudId?.trim();
    if (normalizedSolicitudId) {
      formData.append('entityType', 'solicitud');
      formData.append('entityId', normalizedSolicitudId);
    }

    formData.append(
      'metadatosExtras',
      JSON.stringify({
        proceso: 'ACOMETIDA_INFORME_INSPECCION',
        etapa: 'INFORME_FIRMADO',
        reportId: params.reportId,
        solicitudId: normalizedSolicitudId ?? null,
      }),
    );

    const uploadUrl = this.getDocumentsUploadUrl();
    this.logger.log(
      `[INSPECTION-REPORT -> DOCUMENTS] Uploading "${params.file.originalname}" (${documentTypeCode}) for report ${params.reportId}`,
    );

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(
        `Documents service rejected signed inspection report upload (${response.status}): ${errorText}`,
      );
      throw new RpcException({
        statusCode: 502,
        message: `Error al almacenar el informe firmado "${params.file.originalname}" en documents-service: HTTP ${response.status}`,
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
      payload.documento?.storage_path || payload.storage_path || '';

    return {
      documentId,
      documentTypeCode,
      originalName: params.file.originalname,
      storagePath,
      previewUrl: `/Documents/${encodeURIComponent(documentId)}/preview`,
      hashSha256,
    };
  }
}
