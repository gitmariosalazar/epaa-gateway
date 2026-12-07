jest.mock('../../../../../../settings/environments/environments', () => ({
  environments: {
    READINGS_KAFKA_CLIENT: 'READINGS_KAFKA_CLIENT',
  },
}));

import { of } from 'rxjs';
import { UpdateSpecialReadingUseCase } from './update-special-reading.use-case';
import { ReadingResponse } from '../../domain/schemas/dto/response/reading.response';
import { IReadingLegacySyncPort } from '../ports/reading-legacy-sync.port';
import { IReadingRealtimeNotifierPort } from '../ports/reading-realtime-notifier.port';

describe('UpdateSpecialReadingUseCase', () => {
  const baseResponse: ReadingResponse = {
    readingId: 2541243,
    connectionId: '14-293',
    readingDate: new Date('2026-10-15T12:00:00Z'),
    readingTime: '12:00:00',
    sector: 14,
    account: 293,
    cadastralKey: '14-293',
    readingValue: 18.4,
    sewerRate: 7.36,
    previousReading: 5180,
    currentReading: 5199,
    rentalIncomeCode: null,
    novelty: 'NORMAL',
    incomeCode: null,
    readingCode: 'L-EPAA-000002524580',
  };

  let kafkaProxy: { send: jest.Mock };
  let legacySync: jest.Mocked<IReadingLegacySyncPort>;
  let realtimeNotifier: jest.Mocked<IReadingRealtimeNotifierPort>;
  let useCase: UpdateSpecialReadingUseCase;

  beforeEach(() => {
    kafkaProxy = {
      send: jest.fn().mockReturnValue(of(baseResponse)),
    };
    legacySync = {
      syncCreateReadingLegacy: jest.fn(),
      syncUpdateReadingLegacy: jest.fn(),
      syncUpdateSpecialReadingLegacy: jest.fn(),
    };
    realtimeNotifier = {
      notifyReadingCreated: jest.fn(),
      notifyReadingUpdated: jest.fn(),
    };

    useCase = new UpdateSpecialReadingUseCase(
      {} as any,
      kafkaProxy as any,
      legacySync,
      realtimeNotifier,
    );
  });

  it('syncs legacy with OCTUBRE when readingMonth 2026-10 is passed', async () => {
    await useCase.execute(
      '2541243',
      {
        tipoAjusteId: 2,
        justificacion: 'hyh',
        previousReading: 5180,
        currentReading: 5199,
        meterStatus: 'NORMAL',
        cadastralKey: '14-293',
        averageConsumption: 18.4,
        readingMonth: '2026-10',
      },
      'user-uuid',
      'operador1',
      '2026-10',
    );

    expect(legacySync.syncUpdateSpecialReadingLegacy).toHaveBeenCalledWith(
      expect.objectContaining({
        sector: 14,
        account: 293,
        year: 2026,
        month: 'OCTUBRE',
        readingId: 'L-EPAA-000002524580',
      }),
      expect.objectContaining({
        year: 2026,
        month: 'OCTUBRE',
        previousReading: 5180,
        currentReading: 5199,
      }),
    );
    expect(realtimeNotifier.notifyReadingUpdated).toHaveBeenCalledWith(
      14,
      '2026-10',
    );
  });

  it('falls back to readingRequest.readingMonth when explicit argument is omitted', async () => {
    await useCase.execute(
      '2541243',
      {
        tipoAjusteId: 2,
        justificacion: 'hyh',
        previousReading: 5180,
        currentReading: 5199,
        meterStatus: 'NORMAL',
        cadastralKey: '14-293',
        averageConsumption: 18.4,
        readingMonth: '2026-10',
      },
      'user-uuid',
      'operador1',
      undefined,
    );

    expect(legacySync.syncUpdateSpecialReadingLegacy).toHaveBeenCalledWith(
      expect.objectContaining({
        year: 2026,
        month: 'OCTUBRE',
      }),
      expect.anything(),
    );
  });

  it('falls back to response.readingDate when no readingMonth is provided', async () => {
    await useCase.execute(
      '2541243',
      {
        tipoAjusteId: 2,
        justificacion: 'hyh',
        previousReading: 5180,
        currentReading: 5199,
        meterStatus: 'NORMAL',
        cadastralKey: '14-293',
        averageConsumption: 18.4,
      },
      'user-uuid',
      'operador1',
      undefined,
    );

    expect(legacySync.syncUpdateSpecialReadingLegacy).toHaveBeenCalledWith(
      expect.objectContaining({
        year: 2026,
        month: 'OCTUBRE',
      }),
      expect.anything(),
    );
    expect(realtimeNotifier.notifyReadingUpdated).toHaveBeenCalledWith(
      14,
      '2026-10',
    );
  });
});
