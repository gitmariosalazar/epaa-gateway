export const CONTRACT_KAFKA_PATTERNS = {
  GENERATE: 'contracts.generate',
  ATTACH_GENERATED_DOCUMENTS: 'contracts.attach_generated_documents',
  SIGN: 'contracts.sign',
  REJECT_SIGNATURE: 'contracts.reject_signature',
  GET_BY_SOLICITUD: 'contracts.get_by_solicitud',
} as const;

export const SIGNED_CONTRACT_DOCUMENT_TYPE_CODE = 'CONTRATO_SERVICIO';
export const WATER_CONTRACT_DOCUMENT_TYPE_CODE = 'CONTRATO_AGUA_POTABLE';
export const SEWER_CONTRACT_DOCUMENT_TYPE_CODE = 'CONTRATO_CANALIZACION';

export const MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const ALLOWED_SIGNED_CONTRACT_EXTENSIONS = [
  'pdf',
  'jpg',
  'jpeg',
  'png',
] as const;

export type ContractSignatureStatus =
  | 'FIRMADO_USUARIO'
  | 'FIRMADO_EPAA'
  | 'COMPLETO';

export const VALID_CONTRACT_SIGNATURE_STATUSES: ReadonlySet<ContractSignatureStatus> =
  new Set<ContractSignatureStatus>([
    'FIRMADO_USUARIO',
    'FIRMADO_EPAA',
    'COMPLETO',
  ]);
