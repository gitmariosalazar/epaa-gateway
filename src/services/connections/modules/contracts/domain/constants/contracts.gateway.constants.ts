export const CONTRACT_KAFKA_PATTERNS = {
  GENERATE: 'contracts.generate',
  SIGN: 'contracts.sign',
} as const;

export const SIGNED_CONTRACT_DOCUMENT_TYPE_CODE = 'CONTRATO_SERVICIO';

export const MAX_SIGNED_CONTRACT_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const ALLOWED_SIGNED_CONTRACT_EXTENSIONS = [
  'pdf',
  'jpg',
  'jpeg',
  'png',
] as const;

export type ContractSignatureStatus =
  | 'FIRMADO_CLIENTE'
  | 'FIRMADO_EPAA'
  | 'COMPLETO';

export const VALID_CONTRACT_SIGNATURE_STATUSES: ReadonlySet<ContractSignatureStatus> =
  new Set<ContractSignatureStatus>([
    'FIRMADO_CLIENTE',
    'FIRMADO_EPAA',
    'COMPLETO',
  ]);
