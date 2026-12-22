import { of } from 'rxjs';
import { ClientKafka } from '@nestjs/microservices';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { GetConnectionReadingDetailHistoryPayload } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';

jest.mock('../../../../../../settings/environments/environments', () => ({
  environments: {
    READINGS_KAFKA_CLIENT: 'READINGS_KAFKA_CLIENT',
  },
}));

import { KafkaConnectionReadingDetailHistoryAdapter } from './kafka-connection-reading-detail-history.adapter';

describe('KafkaConnectionReadingDetailHistoryAdapter', () => {
  let adapter: KafkaConnectionReadingDetailHistoryAdapter;
  let mockKafkaClient: ClientKafka;
  let mockKafkaProxy: Pick<KafkaProxyService, 'send'>;

  beforeEach(() => {
    mockKafkaClient = {} as ClientKafka;
    mockKafkaProxy = {
      send: jest.fn(),
    };
    adapter = new KafkaConnectionReadingDetailHistoryAdapter(
      mockKafkaClient,
      mockKafkaProxy as KafkaProxyService,
    );
  });

  it('should send the typed payload over Kafka with the exact reading detail history pattern', async () => {
    const payload: GetConnectionReadingDetailHistoryPayload = {
      cadastralKey: '14-293',
      dateRange: {
        fromMonth: '2026-01',
        toMonth: '2026-06',
      },
    };

    const expectedResponse: ConnectionReadingDetailResponse[] = [
      {
        readingId: 10542,
        connectionId: '14-293',
        address: 'Av. Principal',
        readingCode: 'LEC-202606-14293',
        cardId: '1002345678',
        clientName: 'MARÍA GÓMEZ',
        meterNumber: 'MED-998877',
        readingYear: 2026,
        readingMonthName: 'JUNIO',
        readingMonth: '2026-06',
        readingDate: '2026-06-15T00:00:00.000Z',
        readingTime: '10:15:30',
        previousReading: 120,
        currentReading: 138,
        consumption: 18,
        observation: 'NORMAL',
        readingValue: 14.75,
        locationReading: null,
        createdBy: null,
        updatedBy: [],
        photos: [],
        observations: [],
        conceptDetails: [],
      },
    ];

    (mockKafkaProxy.send as jest.Mock).mockReturnValue(of(expectedResponse));

    const result = await adapter.getConnectionReadingDetailHistory(payload);

    expect(mockKafkaProxy.send).toHaveBeenCalledWith(
      mockKafkaClient,
      'reading.get-connection-reading-detail-history',
      payload,
    );
    expect(result).toEqual(expectedResponse);
  });
});
