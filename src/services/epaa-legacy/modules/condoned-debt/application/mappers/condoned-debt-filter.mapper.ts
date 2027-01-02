import { BadRequestException } from '@nestjs/common';
import {
  CondonedDebtAccountsKafkaPayload,
  CondonedDebtAccountsQueryDto,
  CondonedDebtFilterKafkaPayload,
  CondonedDebtFilterQueryDto,
} from '../../domain/schemas/dto/request/condoned-debt-filter.request';

const DEFAULT_START_DATE = '2013-01-05';
const DEFAULT_END_DATE = '2018-03-30';
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const COMPACT_DATE_PATTERN = /^\d{8}$/;
const SAFE_IDENTIFIER_PATTERN = /^[A-Za-z0-9\-_. ]+$/;
const MAX_IDENTIFIER_LENGTH = 50;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 500;
const DEFAULT_PAGE = 1;
const VALID_SORT_BY: ReadonlyArray<CondonedDebtAccountsKafkaPayload['sortBy']> =
  [
    'monthsPastDue',
    'totalDebtAmount',
    'oldestEmissionDate',
    'cadastralKey',
    'clientId',
  ];

export class CondonedDebtFilterMapper {
  public static toFilterKafkaPayload(
    query: CondonedDebtFilterQueryDto,
    requireLookupIdentifier = false,
  ): CondonedDebtFilterKafkaPayload {
    const startDate = CondonedDebtFilterMapper.parseDate(
      query.startDate,
      DEFAULT_START_DATE,
      'startDate',
    );
    const endDate = CondonedDebtFilterMapper.parseDate(
      query.endDate,
      DEFAULT_END_DATE,
      'endDate',
    );

    if (startDate >= endDate) {
      throw new BadRequestException(
        'The "startDate" parameter must be strictly earlier than "endDate".',
      );
    }

    const cadastralKey = CondonedDebtFilterMapper.parseOptionalIdentifier(
      query.cadastralKey,
      'cadastralKey',
    );
    const clientId = CondonedDebtFilterMapper.parseOptionalIdentifier(
      query.clientId,
      'clientId',
    );
    const search = CondonedDebtFilterMapper.parseOptionalIdentifier(
      query.search,
      'search',
    );

    if (
      requireLookupIdentifier &&
      cadastralKey === undefined &&
      clientId === undefined &&
      search === undefined
    ) {
      throw new BadRequestException(
        'At least one lookup identifier ("cadastralKey", "clientId", or "search") is required.',
      );
    }

    const minMonths = CondonedDebtFilterMapper.parseOptionalPositiveInteger(
      query.minMonths,
      'minMonths',
    );
    const maxMonths = CondonedDebtFilterMapper.parseOptionalPositiveInteger(
      query.maxMonths,
      'maxMonths',
    );

    if (
      minMonths !== undefined &&
      maxMonths !== undefined &&
      minMonths > maxMonths
    ) {
      throw new BadRequestException(
        'The "minMonths" parameter cannot be greater than "maxMonths".',
      );
    }

    return {
      startDate,
      endDate,
      ...(cadastralKey !== undefined ? { cadastralKey } : {}),
      ...(clientId !== undefined ? { clientId } : {}),
      ...(search !== undefined ? { search } : {}),
      ...(minMonths !== undefined ? { minMonths } : {}),
      ...(maxMonths !== undefined ? { maxMonths } : {}),
    };
  }

  public static toAccountsKafkaPayload(
    query: CondonedDebtAccountsQueryDto,
  ): CondonedDebtAccountsKafkaPayload {
    const basePayload = CondonedDebtFilterMapper.toFilterKafkaPayload(
      query,
      false,
    );
    const limit = CondonedDebtFilterMapper.parseLimit(query.limit);
    const { offset, page } = CondonedDebtFilterMapper.parsePagination(
      query.offset,
      query.page,
      limit,
    );
    const sortBy = CondonedDebtFilterMapper.parseSortBy(query.sortBy);
    const sortOrder = CondonedDebtFilterMapper.parseSortOrder(query.sortOrder);

    return {
      ...basePayload,
      limit,
      offset,
      page,
      sortBy,
      sortOrder,
    };
  }

  private static parseDate(
    rawValue: string | undefined,
    fallback: string,
    fieldName: string,
  ): string {
    if (rawValue === undefined || rawValue === null || rawValue.trim() === '') {
      return fallback;
    }

    const trimmed = rawValue.trim();
    let normalized = trimmed;

    if (COMPACT_DATE_PATTERN.test(trimmed)) {
      normalized = `${trimmed.slice(0, 4)}-${trimmed.slice(4, 6)}-${trimmed.slice(6, 8)}`;
    } else if (!ISO_DATE_PATTERN.test(trimmed)) {
      throw new BadRequestException(
        `The "${fieldName}" parameter must follow YYYY-MM-DD or YYYYMMDD format.`,
      );
    }

    const [yearText, monthText, dayText] = normalized.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const candidate = new Date(Date.UTC(year, month - 1, day));

    if (
      Number.isNaN(candidate.getTime()) ||
      candidate.getUTCFullYear() !== year ||
      candidate.getUTCMonth() !== month - 1 ||
      candidate.getUTCDate() !== day
    ) {
      throw new BadRequestException(
        `The "${fieldName}" parameter is not a valid calendar date.`,
      );
    }

    return normalized;
  }

  private static parseOptionalIdentifier(
    rawValue: string | undefined,
    fieldName: string,
  ): string | undefined {
    if (rawValue === undefined || rawValue === null) {
      return undefined;
    }

    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return undefined;
    }

    if (trimmed.length > MAX_IDENTIFIER_LENGTH) {
      throw new BadRequestException(
        `The "${fieldName}" parameter cannot exceed ${MAX_IDENTIFIER_LENGTH} characters.`,
      );
    }

    if (!SAFE_IDENTIFIER_PATTERN.test(trimmed)) {
      throw new BadRequestException(
        `The "${fieldName}" parameter contains invalid characters.`,
      );
    }

    return trimmed;
  }

  private static parseOptionalPositiveInteger(
    rawValue: number | string | undefined,
    fieldName: string,
  ): number | undefined {
    if (
      rawValue === undefined ||
      rawValue === null ||
      String(rawValue).trim() === ''
    ) {
      return undefined;
    }

    const parsed =
      typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());

    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(
        `The "${fieldName}" parameter must be an integer greater than or equal to 1.`,
      );
    }

    return parsed;
  }

  private static parseLimit(rawLimit: number | string | undefined): number {
    if (
      rawLimit === undefined ||
      rawLimit === null ||
      String(rawLimit).trim() === ''
    ) {
      return DEFAULT_LIMIT;
    }

    const parsed =
      typeof rawLimit === 'number' ? rawLimit : Number(String(rawLimit).trim());

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_LIMIT) {
      throw new BadRequestException(
        `The "limit" parameter must be an integer between 1 and ${MAX_LIMIT}.`,
      );
    }

    return parsed;
  }

  private static parsePagination(
    rawOffset: number | string | undefined,
    rawPage: number | string | undefined,
    limit: number,
  ): { readonly offset: number; readonly page: number } {
    const hasOffset =
      rawOffset !== undefined &&
      rawOffset !== null &&
      String(rawOffset).trim() !== '';

    if (hasOffset) {
      const parsedOffset =
        typeof rawOffset === 'number'
          ? rawOffset
          : Number(String(rawOffset).trim());

      if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
        throw new BadRequestException(
          'The "offset" parameter must be an integer greater than or equal to 0.',
        );
      }

      return {
        offset: parsedOffset,
        page: Math.floor(parsedOffset / limit) + 1,
      };
    }

    const hasPage =
      rawPage !== undefined &&
      rawPage !== null &&
      String(rawPage).trim() !== '';

    if (hasPage) {
      const parsedPage =
        typeof rawPage === 'number' ? rawPage : Number(String(rawPage).trim());

      if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        throw new BadRequestException(
          'The "page" parameter must be an integer greater than or equal to 1.',
        );
      }

      return { offset: (parsedPage - 1) * limit, page: parsedPage };
    }

    return { offset: 0, page: DEFAULT_PAGE };
  }

  private static parseSortBy(
    rawSortBy: string | undefined,
  ): CondonedDebtAccountsKafkaPayload['sortBy'] {
    if (
      rawSortBy === undefined ||
      rawSortBy === null ||
      rawSortBy.trim() === ''
    ) {
      return 'monthsPastDue';
    }

    const trimmed =
      rawSortBy.trim() as CondonedDebtAccountsKafkaPayload['sortBy'];
    if (!VALID_SORT_BY.includes(trimmed)) {
      throw new BadRequestException(
        `The "sortBy" parameter must be one of: ${VALID_SORT_BY.join(', ')}.`,
      );
    }

    return trimmed;
  }

  private static parseSortOrder(
    rawSortOrder: string | undefined,
  ): 'ASC' | 'DESC' {
    if (
      rawSortOrder === undefined ||
      rawSortOrder === null ||
      rawSortOrder.trim() === ''
    ) {
      return 'DESC';
    }

    const normalized = rawSortOrder.trim().toUpperCase();
    if (normalized !== 'ASC' && normalized !== 'DESC') {
      throw new BadRequestException(
        'The "sortOrder" parameter must be either "ASC" or "DESC".',
      );
    }

    return normalized;
  }
}
