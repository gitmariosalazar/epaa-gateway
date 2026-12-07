export const OWNER_PROCESS_KAFKA_PATTERNS = {
  GET_REQUIREMENTS: 'owner_process.get_requirements',
  SUBMIT_REQUEST: 'owner_process.submit_request',
  VALIDATE_DOCUMENTS: 'owner_process.validate_documents',
  RESUBMIT_DOCUMENTS: 'owner_process.resubmit_documents',
  UPLOAD_PAYMENT_RECEIPT: 'owner_process.upload_payment_receipt',
  VALIDATE_PAYMENT_RECEIPT: 'owner_process.validate_payment_receipt',
  ADVANCE_STATUS: 'owner_process.advance_status',
  EXECUTE_DIRECT_CHANGE: 'owner_process.execute_direct_change',
  GET_CURRENT_OWNER: 'owner_process.get_current_owner',
  GET_HISTORY_BY_CONNECTION: 'owner_process.get_history_by_connection',
  GET_HISTORY_BY_CLIENT: 'owner_process.get_history_by_client',
  LIST_REQUESTS: 'owner_process.list_requests',
  GET_REQUEST_DETAIL: 'owner_process.get_request_detail',
} as const;

export const MAX_OWNER_DOCUMENT_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

/**
 * Homologación oficial ID -> Código de `documents.tipo_documento` para Cambio de Titularidad
 * (Sección 10.1 de propietario_acometida.md y documents.md).
 */
export const OWNER_DOCUMENT_ID_TO_CODE: Readonly<Record<string, string>> = {
  '1': 'CEDULA',
  '2': 'PLANILLA_AGUA',
  '3': 'ESCRITURA_PROPIEDAD',
  '7': 'COMPROBANTE_PAGO',
  '15': 'PAPELETA_VOTACION',
  '16': 'PAGO_PREDIAL',
  '17': 'CERTIFICADO_NO_ADEUDAR',
  '19': 'NOMBRAMIENTO_REPRESENTANTE',
  '20': 'AUTORIZACION_PROPIETARIO',
  '22': 'FORMULARIO_CAMBIO_TITULAR_PN',
  '23': 'FORMULARIO_CAMBIO_TITULAR_PJ',
};
