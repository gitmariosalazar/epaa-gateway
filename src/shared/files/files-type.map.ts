import { join } from 'path';
import { environments } from '../../settings/environments/environments';

/**
 * Maps each valid file category (used as URL parameter `:type`)
 * to its corresponding physical directory on disk.
 *
 * To add support for a new file category, simply add a new entry here.
 */
export const FILE_TYPE_DIR_MAP: Record<string, string> = {
  // ── Readings ──────────────────────────────────────────────────────────────
  incidents: '/home/sigepaa/sigepaa/images/incidents',
  readings: '/home/sigepaa/sigepaa/images/readings',
  qrcodes: '/home/sigepaa/sigepaa/images/qrcodes',
  // ── Connections ───────────────────────────────────────────────────────────
  connections: '/home/sigepaa/sigepaa/images/connections',
  // ── Work Orders ───────────────────────────────────────────────────────────
  work_orders: '/home/sigepaa/sigepaa/images/work_orders',
  // ── Connection Documents (Receipts, etc) ──────────────────────────────────
  connection_documents:
    environments.CONNECTION_DOCUMENTS_UPLOAD_DIR ||
    '/home/sigepaa/sigepaa/documents/connection-documents',
  // ── Documents Microservice (owner-process, benefit-process, suspension-process) ──
  documents: join(
    environments.DOCUMENTS_STORAGE_PATH || '/home/sigepaa/sigepaa/documents',
    'sigepaa-documents',
  ),
};

/**
 * Explicit read-only category fallback map (OCP).
 * Allows shared flat-file references (e.g. an incident photo linked to a work order
 * without physical duplication) to be resolved securely if requested under `work_orders`.
 */
export const FILE_CATEGORY_FALLBACK_MAP: Readonly<
  Record<string, readonly string[]>
> = {
  work_orders: ['incidents'],
};
