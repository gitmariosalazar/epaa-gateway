import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { environments } from '../../../../../../settings/environments/environments';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { UpdateSpecialReadingRequest } from '../../domain/schemas/dto/request/update-special-reading.request';
import { ReadingResponse } from '../../domain/schemas/dto/response/reading.response';
import { ReadingLegacyMapper } from '../../domain/services/reading-legacy.mapper';
import {
  IReadingLegacySyncPort,
  READING_LEGACY_SYNC_PORT,
} from '../ports/reading-legacy-sync.port';
import {
  IReadingRealtimeNotifierPort,
  READING_REALTIME_NOTIFIER_PORT,
} from '../ports/reading-realtime-notifier.port';

@Injectable()
export class UpdateSpecialReadingUseCase {
  constructor(
    @Inject(environments.READINGS_KAFKA_CLIENT)
    private readonly readingClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    @Inject(READING_LEGACY_SYNC_PORT)
    private readonly legacySync: IReadingLegacySyncPort,
    @Inject(READING_REALTIME_NOTIFIER_PORT)
    private readonly realtimeNotifier: IReadingRealtimeNotifierPort,
  ) {}

  async execute(
    readingId: string,
    readingRequest: UpdateSpecialReadingRequest,
    updateUserId: string | undefined,
    username: string | undefined,
    readingMonth?: string | null,
  ): Promise<ReadingResponse> {
    const response = await sendKafkaRequest<ReadingResponse>(
      this.kafkaProxy.send(
        this.readingClient,
        'reading.update-special-reading',
        { readingId, readingRequest, updateUserId },
      ),
    );

    const resolvedReadingMonth = this.resolveReadingMonth(
      readingMonth ?? readingRequest.readingMonth,
      response.readingDate,
    );

    const { request, params } =
      ReadingLegacyMapper.toUpdateReadingLegacyContext(
        response,
        resolvedReadingMonth,
        username,
        readingRequest.meterStatus ?? null,
      );
    this.legacySync.syncUpdateSpecialReadingLegacy(params, request);
    this.realtimeNotifier.notifyReadingUpdated(
      response.sector ?? 0,
      resolvedReadingMonth,
    );

    return response;
  }

  private resolveReadingMonth(
    requestedMonth: string | null | undefined,
    readingDate: Date | string | null | undefined,
  ): string {
    const normalized =
      typeof requestedMonth === 'string' ? requestedMonth.trim() : '';
    if (/^\d{4}-\d{1,2}$/.test(normalized)) {
      const [year, month] = normalized.split('-');
      return `${year}-${month.padStart(2, '0')}`;
    }

    if (readingDate) {
      const parsedDate = new Date(readingDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        return `${parsedDate.getUTCFullYear()}-${(parsedDate.getUTCMonth() + 1)
          .toString()
          .padStart(2, '0')}`;
      }
    }

    const now = new Date();
    return `${now.getFullYear()}-${(now.getMonth() + 1)
      .toString()
      .padStart(2, '0')}`;
  }
}
