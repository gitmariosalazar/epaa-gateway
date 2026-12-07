import { extname } from 'path';

/**
 * MIME type map covering images, documents, spreadsheets, presentations,
 * archives, and structured data formats.
 * Fallback: 'application/octet-stream'.
 */
export const MIME_TYPE_MAP: Readonly<Record<string, string>> = {
  // ── Images ────────────────────────────────────────────────────────────────
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.tiff': 'image/tiff',
  '.tif': 'image/tiff',
  // ── Documents ─────────────────────────────────────────────────────────────
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx':
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.odt': 'application/vnd.oasis.opendocument.text',
  '.txt': 'text/plain',
  '.rtf': 'application/rtf',
  // ── Spreadsheets ──────────────────────────────────────────────────────────
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.csv': 'text/csv',
  '.ods': 'application/vnd.oasis.opendocument.spreadsheet',
  // ── Presentations ─────────────────────────────────────────────────────────
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx':
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  // ── Archives ──────────────────────────────────────────────────────────────
  '.zip': 'application/zip',
  '.rar': 'application/vnd.rar',
  '.7z': 'application/x-7z-compressed',
  '.tar': 'application/x-tar',
  '.gz': 'application/gzip',
  // ── Data ──────────────────────────────────────────────────────────────────
  '.json': 'application/json',
  '.xml': 'application/xml',
};

export const DEFAULT_MIME_TYPE = 'application/octet-stream';

export function resolveMimeType(
  fileName: string,
  mimeTypeOverride?: string,
): string {
  const override = mimeTypeOverride?.trim();
  if (override) {
    return override;
  }
  const ext = extname(fileName).toLowerCase();
  return MIME_TYPE_MAP[ext] ?? DEFAULT_MIME_TYPE;
}
