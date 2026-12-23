export const INSPECTION_REPORT_DOCUMENT_UPLOAD_PORT = Symbol(
  'INSPECTION_REPORT_DOCUMENT_UPLOAD_PORT',
);

export interface UploadSignedInspectionReportParams {
  readonly file: Express.Multer.File;
  readonly reportId: string;
  readonly uploadedBy: string;
  readonly solicitudId?: string;
  readonly documentTypeCode?: string;
}

export interface UploadedSignedInspectionReportReference {
  readonly documentId: string;
  readonly documentTypeCode: string;
  readonly originalName: string;
  readonly storagePath: string;
  readonly previewUrl: string;
  readonly hashSha256: string;
}

export interface IInspectionReportDocumentUploadPort {
  uploadSignedInspectionReport(
    params: UploadSignedInspectionReportParams,
  ): Promise<UploadedSignedInspectionReportReference>;
}
