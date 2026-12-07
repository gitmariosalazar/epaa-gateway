import type { ContractSignatureStatus } from '../constants/contracts.gateway.constants';

export const CONTRACT_DOCUMENT_UPLOAD_PORT = Symbol(
  'CONTRACT_DOCUMENT_UPLOAD_PORT',
);

export interface UploadSignedContractParams {
  readonly file: Express.Multer.File;
  readonly contractId: string;
  readonly signatureStatus: ContractSignatureStatus;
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
 * Abstracts physical storage of signed contract files so `ContractsGatewayController`
 * never couples directly to HTTP/MinIO/documents-service transport details.
 */
export interface IContractDocumentUploadPort {
  uploadSignedContract(
    params: UploadSignedContractParams,
  ): Promise<UploadedSignedContractReference>;
}
