export const INSPECTION_REPORT_KAFKA_PATTERNS = {
  SUBMIT: 'inspection_report.submit',
  UPLOAD_SIGNED_DOCUMENT: 'inspection_report.upload_signed_document',
  APPROVE: 'inspection_report.approve',
  GET: 'inspection_report.get',
  GET_BY_ORDER_OR_REQUEST:
    'inspection_report.get-by-order-code-or-request-number',
} as const;

export const SIGNED_INSPECTION_REPORT_DOCUMENT_TYPE_CODE =
  'INFORME_INSPECCION_FIRMADO';

export const MAX_SIGNED_INSPECTION_REPORT_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const ALLOWED_SIGNED_INSPECTION_REPORT_EXTENSIONS = [
  'pdf',
  'jpg',
  'jpeg',
  'png',
] as const;
