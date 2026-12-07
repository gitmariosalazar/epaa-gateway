export const BENEFIT_PROCESS_KAFKA_PATTERNS = {
  GET_REQUIREMENTS: 'benefit_process.get_requirements',
  SUBMIT_REQUEST: 'benefit_process.submit_request',
  VALIDATE_DOCUMENTS: 'benefit_process.validate_documents',
  RESUBMIT_DOCUMENTS: 'benefit_process.resubmit_documents',
  ADVANCE_STATUS: 'benefit_process.advance_status',
  EXECUTE_DIRECT_BENEFIT: 'benefit_process.execute_direct_benefit',
  REVOKE_BENEFIT: 'benefit_process.revoke_benefit',
  GET_CONNECTION_STATUS: 'benefit_process.get_connection_status',
  LIST_REQUESTS: 'benefit_process.list_requests',
  GET_REQUEST_DETAIL: 'benefit_process.get_request_detail',
  LIST_RECORDS: 'benefit_process.list_records',
  GET_RECORDS_BY_CONNECTION: 'benefit_process.get_records_by_connection',
} as const;

export const MAX_BENEFIT_DOCUMENT_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const BENEFIT_DOCUMENT_ID_TO_CODE: Readonly<Record<string, string>> = {
  '1': 'CEDULA',
  '2': 'PLANILLA_AGUA',
  '18': 'CARNET_DISCAPACIDAD',
  '26': 'FORMULARIO_BENEFICIO_TERCERA_EDAD',
  '27': 'FORMULARIO_BENEFICIO_DISCAPACIDAD',
};
