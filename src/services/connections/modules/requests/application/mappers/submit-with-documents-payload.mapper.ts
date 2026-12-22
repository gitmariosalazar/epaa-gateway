import { BadRequestException } from '@nestjs/common';
import { SolicitudAdditionalInfoDto } from '../../domain/schemas/dto/request/submit-with-documents.request';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Pure Application Mapper (SRP):
 * Parses and normalizes multipart/form-data fields (`additionalInfo` and `documentDescriptions`)
 * into strongly-typed DTO structures without any `any`.
 */
export class SubmitWithDocumentsPayloadMapper {
  public static parseAdditionalInfo(
    raw?: string | SolicitudAdditionalInfoDto,
  ): SolicitudAdditionalInfoDto {
    if (!raw) {
      return {};
    }

    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
        return {};
      }
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (!isRecord(parsed)) {
          throw new BadRequestException(
            'El campo additionalInfo debe ser un objeto JSON válido.',
          );
        }
        return parsed as SolicitudAdditionalInfoDto;
      } catch (error: unknown) {
        if (error instanceof BadRequestException) {
          throw error;
        }
        throw new BadRequestException(
          'El campo additionalInfo contiene JSON inválido.',
        );
      }
    }

    return isRecord(raw) ? (raw as SolicitudAdditionalInfoDto) : {};
  }

  public static parseDocumentDescriptions(
    raw?: string | readonly string[],
  ): string[] {
    if (!raw) {
      return [];
    }

    if (Array.isArray(raw)) {
      return raw.map((item) => (typeof item === 'string' ? item.trim() : ''));
    }

    if (typeof raw !== 'string') {
      return [];
    }

    const trimmed = raw.trim();
    if (!trimmed) {
      return [];
    }

    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) =>
            typeof item === 'string' ? item.trim() : '',
          );
        }
      } catch {
        // Fallback to delimited string below
      }
    }

    if (trimmed.includes('||')) {
      return trimmed.split('||').map((item) => item.trim());
    }

    return trimmed.split('|').map((item) => item.trim());
  }
}
