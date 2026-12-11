import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import {
  GetConnectionReadingDetailHistoryPayload,
  GetConnectionReadingDetailHistoryQueryDto,
  YEAR_MONTH_PATTERN,
} from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';
import {
  CONNECTION_READING_DETAIL_HISTORY_PORT,
  IConnectionReadingDetailHistoryPort,
} from '../ports/connection-reading-detail-history.port';

/**
 * GetConnectionReadingDetailHistoryUseCase — Application Layer orchestrator (SRP + DIP + ISP).
 * Validates business query invariants, builds the microservice payload, and delegates
 * execution to the abstracted IConnectionReadingDetailHistoryPort.
 */
@Injectable()
export class GetConnectionReadingDetailHistoryUseCase {
  private readonly logger = new Logger(
    GetConnectionReadingDetailHistoryUseCase.name,
  );

  constructor(
    @Inject(CONNECTION_READING_DETAIL_HISTORY_PORT)
    private readonly readingDetailHistoryPort: IConnectionReadingDetailHistoryPort,
  ) {}

  async execute(
    query: GetConnectionReadingDetailHistoryQueryDto,
  ): Promise<ConnectionReadingDetailResponse[]> {
    const payload = this.buildValidatedPayload(query);

    this.logger.log(
      `Retrieving connection reading detail history for cadastralKey=${payload.cadastralKey} range=${payload.dateRange.fromMonth}..${payload.dateRange.toMonth}`,
    );

    return this.readingDetailHistoryPort.getConnectionReadingDetailHistory(
      payload,
    );
  }

  private buildValidatedPayload(
    query: GetConnectionReadingDetailHistoryQueryDto,
  ): GetConnectionReadingDetailHistoryPayload {
    const cadastralKey = query?.cadastralKey?.trim() ?? '';
    const fromMonth = query?.fromMonth?.trim() ?? '';
    const toMonth = query?.toMonth?.trim() ?? '';

    if (!cadastralKey) {
      throw new BadRequestException('cadastralKey is required');
    }

    if (!YEAR_MONTH_PATTERN.test(fromMonth)) {
      throw new BadRequestException(
        `Invalid fromMonth format "${fromMonth}". Expected YYYY-MM`,
      );
    }

    if (!YEAR_MONTH_PATTERN.test(toMonth)) {
      throw new BadRequestException(
        `Invalid toMonth format "${toMonth}". Expected YYYY-MM`,
      );
    }

    if (fromMonth > toMonth) {
      throw new BadRequestException(
        `fromMonth (${fromMonth}) cannot be greater than toMonth (${toMonth})`,
      );
    }

    return {
      cadastralKey,
      dateRange: {
        fromMonth,
        toMonth,
      },
    };
  }
}
