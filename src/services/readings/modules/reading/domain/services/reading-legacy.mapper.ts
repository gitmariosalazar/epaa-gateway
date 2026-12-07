import { ReadingResponse } from '../schemas/dto/response/reading.response';
import { CreateReadingLegacyRequest } from '../../../../../epaa-legacy/modules/readings/domain/schemas/dto/request/create.reading-legacy.request';
import { UpdateReadingLegacyRequest } from '../../../../../epaa-legacy/modules/readings/domain/schemas/dto/request/update.reading.request';
import { FindCurrentReadingParams } from '../../../../../epaa-legacy/modules/readings/domain/schemas/dto/request/find-current-reading-params';
import { MONTHS } from '../../../../../../shared/consts/months';

/**
 * Pure mapping rules between the Reading bounded context and the legacy SIGAME
 * schema. No I/O, no framework dependencies — trivially unit-testable (SRP).
 */
export class ReadingLegacyMapper {
  private static resolveYearAndMonth(
    response: ReadingResponse,
    readingMonth?: string | null,
  ): { year: number; month: string } {
    const fallbackDate = response.readingDate
      ? new Date(response.readingDate)
      : new Date();
    const validFallbackDate = Number.isNaN(fallbackDate.getTime())
      ? new Date()
      : fallbackDate;

    const fallbackYear = validFallbackDate.getUTCFullYear();
    const fallbackMonth = MONTHS[validFallbackDate.getUTCMonth() + 1];

    if (readingMonth && readingMonth.includes('-')) {
      const [yearPart, monthPart] = readingMonth.trim().split('-');
      const parsedYear = parseInt(yearPart, 10);
      const parsedMonth = MONTHS[parseInt(monthPart, 10)];

      return {
        year: Number.isNaN(parsedYear) ? fallbackYear : parsedYear,
        month: parsedMonth ?? fallbackMonth,
      };
    }

    return {
      year: fallbackYear,
      month: fallbackMonth,
    };
  }

  static toCreateReadingLegacyRequest(
    response: ReadingResponse,
    username: string | undefined,
    meterStatus: string | null,
    readingMonth?: string | null,
  ): CreateReadingLegacyRequest {
    const reading = new CreateReadingLegacyRequest();
    reading.previousReading = parseFloat(response.previousReading!.toString());
    reading.currentReading = parseFloat(response.currentReading!.toString());
    reading.cadastralKey = response.cadastralKey!;
    reading.novelty = response.novelty!;
    reading.meterStatus = meterStatus;
    reading.account = parseInt(response.account!.toString());
    reading.sector = parseInt(response.sector!.toString());
    reading.rentalIncomeCode = null;
    reading.readingDate = response.readingDate!;
    reading.readingTime = response.readingTime!;
    reading.readingId = response.readingCode
      ? response.readingCode.toString()
      : response.readingId
        ? response.readingId.toString()
        : '';
    reading.username = username ?? '';

    const { year, month } = this.resolveYearAndMonth(response, readingMonth);
    reading.year = year;
    reading.month = month;

    reading.readingValue = null;
    return reading;
  }

  static toUpdateReadingLegacyContext(
    response: ReadingResponse,
    readingMonth: string | null | undefined,
    username: string | undefined,
    meterStatus: string | null = null,
  ): {
    request: UpdateReadingLegacyRequest;
    params: FindCurrentReadingParams;
  } {
    const { year, month } = this.resolveYearAndMonth(response, readingMonth);

    const request = new UpdateReadingLegacyRequest();
    request.sector = response.sector!;
    request.account = response.account!;
    request.year = year;
    request.month = month;
    request.incomeCode = response.rentalIncomeCode;
    request.currentReading = response.currentReading ?? 0;
    request.previousReading = response.previousReading ?? 0;
    request.novelty = response.novelty ?? 'SIN NOVEDAD';
    request.cadastralKey = response.cadastralKey ?? '';
    request.readingId = response.readingCode
      ? response.readingCode.toString()
      : response.readingId
        ? response.readingId.toString()
        : '';
    request.username = username ?? '';
    request.meterStatus = meterStatus;

    const params = new FindCurrentReadingParams();
    params.sector = request.sector!;
    params.account = request.account!;
    params.year = request.year!;
    params.month = request.month!;
    params.readingId = response.readingCode
      ? response.readingCode.toString()
      : response.readingId
        ? response.readingId.toString()
        : '';

    return { request, params };
  }
}
