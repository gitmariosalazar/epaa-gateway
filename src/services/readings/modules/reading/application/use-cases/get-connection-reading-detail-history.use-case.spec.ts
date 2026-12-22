import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { GetConnectionReadingDetailHistoryQueryDto } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';
import { ReadingHistoryActor } from '../../domain/types/reading-history-actor';
import { IConnectionOwnershipPort } from '../ports/connection-ownership.port';
import { IConnectionReadingDetailHistoryPort } from '../ports/connection-reading-detail-history.port';
import { GetConnectionReadingDetailHistoryUseCase } from './get-connection-reading-detail-history.use-case';

describe('GetConnectionReadingDetailHistoryUseCase', () => {
  let useCase: GetConnectionReadingDetailHistoryUseCase;
  let mockReadingPort: jest.Mocked<IConnectionReadingDetailHistoryPort>;
  let mockOwnershipPort: jest.Mocked<IConnectionOwnershipPort>;

  const employeeActor: ReadingHistoryActor = {
    userType: 'employee',
    userId: 'emp-uuid-1',
  };

  const customerActor: ReadingHistoryActor = {
    userType: 'customer',
    userId: 'cust-uuid-1',
    clientId: '1002345678',
  };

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
    updatedBy: [
      {
        userId: '550e8400-e29b-41d4-a716-446655440001',
        username: 'admin',
        fullName: 'Admin User',
        updatedAt: '2026-06-16T10:00:00.000Z',
      },
    ],
    photos: [],
    observations: [],
    conceptDetails: [],
  };

  beforeEach(() => {
    mockReadingPort = {
      getConnectionReadingDetailHistory: jest.fn(),
    };
    mockOwnershipPort = {
      isConnectionOwnedByClient: jest.fn(),
    };
    useCase = new GetConnectionReadingDetailHistoryUseCase(
      mockReadingPort,
      mockOwnershipPort,
    );
  });

  it('should normalize query params, bypass ownership check for employee, and return full records', async () => {
    mockReadingPort.getConnectionReadingDetailHistory.mockResolvedValue([
      sampleResponse,
    ]);

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: ' 14-293 ',
      fromMonth: ' 2026-01 ',
      toMonth: ' 2026-06 ',
    };

    const result = await useCase.execute(query, employeeActor);

    expect(mockOwnershipPort.isConnectionOwnedByClient).not.toHaveBeenCalled();
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).toHaveBeenCalledWith({
      cadastralKey: '14-293',
      dateRange: {
        fromMonth: '2026-01',
        toMonth: '2026-06',
      },
    });
    expect(result).toEqual([sampleResponse]);
  });

  it('should verify ownership for customer and redact internal audit fields (createdBy, updatedBy)', async () => {
    mockOwnershipPort.isConnectionOwnedByClient.mockResolvedValue(true);
    mockReadingPort.getConnectionReadingDetailHistory.mockResolvedValue([
      sampleResponse,
    ]);

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    const result = await useCase.execute(query, customerActor);

    expect(mockOwnershipPort.isConnectionOwnedByClient).toHaveBeenCalledWith(
      '14-293',
      '1002345678',
    );
    expect(result).toHaveLength(1);
    expect(result[0].createdBy).toBeNull();
    expect(result[0].updatedBy).toEqual([]);
    expect(result[0].readingId).toBe(sampleResponse.readingId);
    expect(result[0].consumption).toBe(sampleResponse.consumption);
  });

  it('should throw ForbiddenException when customer does not own the requested cadastralKey (prevents IDOR)', async () => {
    mockOwnershipPort.isConnectionOwnedByClient.mockResolvedValue(false);

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '99-999',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query, customerActor)).rejects.toThrow(
      ForbiddenException,
    );
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when customer token has no clientId', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    await expect(
      useCase.execute(query, { userType: 'customer', userId: 'cust-uuid-2' }),
    ).rejects.toThrow(ForbiddenException);
    expect(mockOwnershipPort.isConnectionOwnedByClient).not.toHaveBeenCalled();
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException as defense-in-depth if returned record cardId mismatches customer clientId', async () => {
    mockOwnershipPort.isConnectionOwnedByClient.mockResolvedValue(true);
    mockReadingPort.getConnectionReadingDetailHistory.mockResolvedValue([
      { ...sampleResponse, cardId: '9999999999' },
    ]);

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query, customerActor)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw BadRequestException when cadastralKey is blank', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '   ',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query, employeeActor)).rejects.toThrow(
      BadRequestException,
    );
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when fromMonth has invalid format', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-13',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query, employeeActor)).rejects.toThrow(
      BadRequestException,
    );
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when toMonth has invalid format', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '06-2026',
    };

    await expect(useCase.execute(query, employeeActor)).rejects.toThrow(
      BadRequestException,
    );
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when fromMonth is greater than toMonth', async () => {
    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-08',
      toMonth: '2026-06',
    };

    await expect(useCase.execute(query, employeeActor)).rejects.toThrow(
      BadRequestException,
    );
    expect(
      mockReadingPort.getConnectionReadingDetailHistory,
    ).not.toHaveBeenCalled();
  });
});
