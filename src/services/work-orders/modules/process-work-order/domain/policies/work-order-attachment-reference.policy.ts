import { BadRequestException } from '@nestjs/common';
import { resolveMimeType } from '../../../../../../shared/files/domain/value-objects/file-mime-type';

const ALLOWED_REFERENCE_CATEGORIES = new Set([
  'incidents',
  'work_orders',
  'readings',
  'connections',
]);

const DEFAULT_REFERENCE_CATEGORY = 'incidents';
const MAX_EXISTING_REFERENCES = 20;

export interface NormalizedWorkOrderAttachmentReference {
  readonly fileName: string;
  readonly fileType: string;
  readonly fileUrl: string;
  readonly category: string;
}

/**
 * Pure domain policy that parses, validates, and normalizes references to files
 * already stored on disk (for example, incident report/resolution photos) so they
 * can be registered in `work_orders.adjuntos_orden_trabajo` without duplicating
 * the physical file on disk.
 *
 * Clean Architecture & SOLID:
 * - SRP: Encapsulates parsing, security validation, and path normalization.
 * - Security: Strictly rejects path traversal (`..`, null bytes) and restricts
 *   references to whitelisted image categories.
 */
export class WorkOrderAttachmentReferencePolicy {
  static parseRawPaths(rawInput?: string | string[] | null): string[] {
    if (rawInput === undefined || rawInput === null) {
      return [];
    }

    const rawItems: unknown[] = [];

    if (Array.isArray(rawInput)) {
      for (const entry of rawInput) {
        rawItems.push(...this.parseSingleRawValue(entry));
      }
    } else if (typeof rawInput === 'string') {
      rawItems.push(...this.parseSingleRawValue(rawInput));
    }

    return rawItems
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  static normalizeMany(
    rawInput?: string | string[] | null,
  ): NormalizedWorkOrderAttachmentReference[] {
    const rawPaths = this.parseRawPaths(rawInput);
    if (rawPaths.length === 0) {
      return [];
    }

    if (rawPaths.length > MAX_EXISTING_REFERENCES) {
      throw new BadRequestException(
        `No se pueden referenciar más de ${MAX_EXISTING_REFERENCES} archivos existentes por solicitud.`,
      );
    }

    const seenUrls = new Set<string>();
    const normalized: NormalizedWorkOrderAttachmentReference[] = [];

    for (const rawPath of rawPaths) {
      const ref = this.normalizeSingle(rawPath);
      if (!seenUrls.has(ref.fileUrl)) {
        seenUrls.add(ref.fileUrl);
        normalized.push(ref);
      }
    }

    return normalized;
  }

  static normalizeSingle(
    rawPath: string,
  ): NormalizedWorkOrderAttachmentReference {
    const trimmed = (rawPath ?? '').trim();
    if (!trimmed || trimmed.includes('\0')) {
      throw new BadRequestException('Ruta de archivo existente inválida.');
    }

    const withoutQuery = trimmed.split('#')[0].split('?')[0].trim();
    const segments = withoutQuery
      .replace(/\\/g, '/')
      .split('/')
      .map((segment) => segment.trim())
      .filter((segment) => segment.length > 0);

    if (segments.some((segment) => segment === '.' || segment === '..')) {
      throw new BadRequestException(
        'Ruta de archivo existente no permitida (path traversal).',
      );
    }

    if (
      segments.length > 1 &&
      (segments[segments.length - 1].toLowerCase() === 'preview' ||
        segments[segments.length - 1].toLowerCase() === 'download')
    ) {
      segments.pop();
    }

    const fileName = segments[segments.length - 1] ?? '';
    if (!fileName || fileName === '.' || fileName === '..') {
      throw new BadRequestException(
        `No se pudo determinar el nombre del archivo en "${rawPath}".`,
      );
    }

    let category = DEFAULT_REFERENCE_CATEGORY;
    for (let i = segments.length - 2; i >= 0; i -= 1) {
      const candidate = segments[i].toLowerCase();
      if (ALLOWED_REFERENCE_CATEGORIES.has(candidate)) {
        category = candidate;
        break;
      }
    }

    return {
      fileName,
      fileType: resolveMimeType(fileName),
      fileUrl: `$/images/${category}/${fileName}`,
      category,
    };
  }

  private static parseSingleRawValue(value: unknown): unknown[] {
    if (typeof value !== 'string') {
      return [];
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return [];
    }

    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        throw new BadRequestException(
          'El campo "existingFilePaths" debe ser un arreglo JSON válido o una ruta de archivo.',
        );
      }
    }

    return [trimmed];
  }
}
