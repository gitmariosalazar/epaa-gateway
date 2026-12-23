import type { ContractSignatureStatus } from '../constants/contracts.gateway.constants';

export const CONTRACT_DOCUMENT_UPLOAD_PORT = Symbol(
  'CONTRACT_DOCUMENT_UPLOAD_PORT',
);

export type ContractUploadStage = 'CONTRATO_GENERADO' | 'CONTRATO_FIRMADO';

export interface UploadSignedContractParams {
  readonly file: Express.Multer.File;
  readonly contractId: string;
  readonly signatureStatus?: ContractSignatureStatus | 'PENDIENTE';
  readonly stage?: ContractUploadStage;
  readonly uploadedBy: string;
  readonly solicitudId?: string;
  readonly documentTypeCode?: string;
}

export interface UploadedSignedContractReference {
  readonly documentId: string;
  readonly documentTypeCode: string;
  readonly originalName: string;
  readonly storagePath: string;
  readonly previewUrl: string;
  readonly hashSha256: string;
}

/**
 * IContractDocumentUploadPort — Domain Port (DIP & ISP)
 *
 * Abstracts physical storage of generated and signed contract PDFs so
 * `ContractsGatewayController` never couples to HTTP/MinIO transport details.
 */
export interface IContractDocumentUploadPort {
  uploadSignedContract(
    params: UploadSignedContractParams,
  ): Promise<UploadedSignedContractReference>;
}
