import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { environments } from '../../../../../../settings/environments/environments';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { GetConnectionReadingDetailHistoryPayload } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';
import { IConnectionReadingDetailHistoryPort } from '../../application/ports/connection-reading-detail-history.port';

const CONNECTION_READING_DETAIL_HISTORY_PATTERN =
  'reading.get-connection-reading-detail-history';

/**
 * KafkaConnectionReadingDetailHistoryAdapter — Infrastructure adapter (DIP + OCP).
 * Translates the IConnectionReadingDetailHistoryPort contract into a typed
 * Kafka request/reply call to the Readings microservice.
 */
@Injectable()
export class KafkaConnectionReadingDetailHistoryAdapter
  implements IConnectionReadingDetailHistoryPort
{
  constructor(
    @Inject(environments.READINGS_KAFKA_CLIENT)
    private readonly readingClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  async getConnectionReadingDetailHistory(
    payload: GetConnectionReadingDetailHistoryPayload,
  ): Promise<ConnectionReadingDetailResponse[]> {
    return sendKafkaRequest<ConnectionReadingDetailResponse[]>(
      this.kafkaProxy.send<
        ConnectionReadingDetailResponse[],
        GetConnectionReadingDetailHistoryPayload
      >(
        this.readingClient,
        CONNECTION_READING_DETAIL_HISTORY_PATTERN,
        payload,
      ),
    );
  }
}
