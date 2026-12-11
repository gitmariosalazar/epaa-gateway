import { BadRequestException } from '@nestjs/common';
import { GetConnectionReadingDetailHistoryQueryDto } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';
import { IConnectionReadingDetailHistoryPort } from '../ports/connection-reading-detail-history.port';
import { GetConnectionReadingDetailHistoryUseCase } from './get-connection-reading-detail-history.use-case';

describe('GetConnectionReadingDetailHistoryUseCase', () => {
  let useCase: GetConnectionReadingDetailHistoryUseCase;
  let mockPort: jest.Mocked<IConnectionReadingDetailHistoryPort>;

  const sampleResponse: ConnectionReadingDetailResponse = {
    readingId: 10542,
    connectionId: '14-293',
    address: 'Av. Principal y Calle 2',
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
    locationReading: { lat: 0.3303998, lng: -78.2187507 },
    createdBy: {
      userId: '550e8400-e29b-41d4-a716-446655440000',
      username: 'jdoe',
      fullName: 'Juan Pérez',
    },
    updatedBy: [],
    photos: [],
    observations: [],
  };

  beforeEach(() => {
    mockPort = {
      getConnectionReadingDetailHistory: jest.fn(),
    };
    useCase = new GetConnectionReadingDetailHistoryUseCase(mockPort);
  });

  it('should normalize query params, map to dateRange payload, and delegate to port', async () => {
    mockPort.getConnectionReadingDetailHistory.mockResolvedValue([
      sampleResponse,
    ]);

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: ' 14-293 ',
      fromMonth: ' 2026-01 ',
      toMonth: ' 2026-06 ',
    };

    const result = await useCase.execute(query);

    expect(mockPort.getConnectionReadingDetailHistory).toHaveBeenCalledWith({
      cadastralKey: '14-293',
      dateRange: {
        fromMonth: '2026-01',
        toMonth: '2026-06',
      },
    });
    expect(result).toEqual([sampleResponse]);
  });

  it('should throw BadRequestException when cadastralKey is blank', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '   ',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query)).rejects.toThrow(BadRequestException);
    expect(mockPort.getConnectionReadingDetailHistory).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when fromMonth has invalid format', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-13',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query)).rejects.toThrow(BadRequestException);
    expect(mockPort.getConnectionReadingDetailHistory).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when toMonth has invalid format', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '06-2026',
    };

    await expect(useCase.execute(query)).rejects.toThrow(BadRequestException);
    expect(mockPort.getConnectionReadingDetailHistory).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when fromMonth is greater than toMonth', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-08',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query)).rejects.toThrow(BadRequestException);
    expect(mockPort.getConnectionReadingDetailHistory).not.toHaveBeenCalled();
  });
});
