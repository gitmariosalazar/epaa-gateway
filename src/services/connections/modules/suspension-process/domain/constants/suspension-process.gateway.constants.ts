export const SUSPENSION_PROCESS_KAFKA_PATTERNS = {
  GET_REQUIREMENTS: 'suspension_process.get_requirements',
  SUBMIT_REQUEST: 'suspension_process.submit_request',
  VALIDATE_DOCUMENTS: 'suspension_process.validate_documents',
  RESUBMIT_DOCUMENTS: 'suspension_process.resubmit_documents',
  UPLOAD_PAYMENT_RECEIPT: 'suspension_process.upload_payment_receipt',
  VALIDATE_PAYMENT_RECEIPT: 'suspension_process.validate_payment_receipt',
  ISSUE_CUT_ORDER: 'suspension_process.issue_cut_order',
  UPLOAD_FIELD_EVIDENCE: 'suspension_process.upload_field_evidence',
  ADVANCE_STATUS: 'suspension_process.advance_status',
  EXECUTE_DIRECT_SUSPENSION: 'suspension_process.execute_direct_suspension',
  GET_CONNECTION_STATUS: 'suspension_process.get_connection_status',
  GET_SUSPENSION_HISTORY: 'suspension_process.get_suspension_history',
  GET_HISTORY_BY_CONNECTION: 'suspension_process.get_history_by_connection',
  LIST_REQUESTS: 'suspension_process.list_requests',
  GET_REQUEST_DETAIL: 'suspension_process.get_request_detail',
} as const;

export const MAX_SUSPENSION_DOCUMENT_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const SUSPENSION_DOCUMENT_ID_TO_CODE: Readonly<Record<string, string>> =
  {
    '1': 'CEDULA',
    '2': 'PLANILLA_AGUA',
    '7': 'COMPROBANTE_PAGO',
    '9': 'EVIDENCIA_SUSPENSION',
    '15': 'PAPELETA_VOTACION',
    '24': 'FORMULARIO_SUSPENSION_SERVICIO',
    '25': 'COMPROBANTE_TASA_SUSPENSION',
  };
