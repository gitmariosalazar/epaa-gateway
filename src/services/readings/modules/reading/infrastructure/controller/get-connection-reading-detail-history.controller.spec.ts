import { BadRequestException } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

jest.mock('multer', () => {
  const multerMock = jest.fn(() => ({
    array: jest.fn(),
  }));
  return Object.assign(multerMock, {
    diskStorage: jest.fn(() => ({})),
  });
});

jest.mock('../../../../../../settings/environments/environments', () => ({
  environments: {
    READINGS_KAFKA_CLIENT: 'READINGS_KAFKA_CLIENT',
  },
}));

import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { statusCode } from '../../../../../../settings/environments/status-code';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { ApplyPaymentAgreementUseCase } from '../../application/use-cases/apply-payment-agreement.use-case';
import { AssignConnectionTrashRateUseCase } from '../../application/use-cases/assign-connection-trash-rate.use-case';
import { CreateReadingUseCase } from '../../application/use-cases/create-reading.use-case';
import { DistributeEmelnorteTrashRateUseCase } from '../../application/use-cases/distribute-emelnorte-trash-rate.use-case';
import { GetConnectionReadingDetailHistoryUseCase } from '../../application/use-cases/get-connection-reading-detail-history.use-case';
import { GetMovilePackConnectionsUseCase } from '../../application/use-cases/GetMovilePackConnectionsUseCase';
import { UpdateCurrentReadingUseCase } from '../../application/use-cases/update-current-reading.use-case';
import { UpdateSpecialReadingUseCase } from '../../application/use-cases/update-special-reading.use-case';
import { GetConnectionReadingDetailHistoryQueryDto } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';
import { ReadingGatewayController } from './reading.gateway.controller';

describe('ReadingGatewayController - getConnectionReadingDetailHistory', () => {
  let controller: ReadingGatewayController;
  let mockUseCase: {
    execute: jest.Mock<
      Promise<ConnectionReadingDetailResponse[]>,
      [GetConnectionReadingDetailHistoryQueryDto]
    >;
  };

  const sampleDetail: ConnectionReadingDetailResponse = {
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
    conceptDetails: [],
  };

  beforeEach(async () => {
    mockUseCase = {
      execute: jest.fn<
        Promise<ConnectionReadingDetailResponse[]>,
        [GetConnectionReadingDetailHistoryQueryDto]
      >(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReadingGatewayController],
      providers: [
        { provide: 'READINGS_KAFKA_CLIENT', useValue: {} },
        { provide: KafkaProxyService, useValue: {} },
        { provide: CreateReadingUseCase, useValue: {} },
        { provide: UpdateCurrentReadingUseCase, useValue: {} },
        { provide: UpdateSpecialReadingUseCase, useValue: {} },
        { provide: ApplyPaymentAgreementUseCase, useValue: {} },
        { provide: DistributeEmelnorteTrashRateUseCase, useValue: {} },
        { provide: AssignConnectionTrashRateUseCase, useValue: {} },
        { provide: GetMovilePackConnectionsUseCase, useValue: {} },
        {
          provide: GetConnectionReadingDetailHistoryUseCase,
          useValue: mockUseCase,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReadingGatewayController>(ReadingGatewayController);
  });

  const mockRequest = {
    url: '/Readings/get-connection-reading-detail-history?cadastralKey=14-293&fromMonth=2026-01&toMonth=2026-06',
  } as Request;

  it('should return ApiResponse with status_code 200 and totalCount on success', async () => {
    mockUseCase.execute.mockResolvedValue([sampleDetail]);

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    const result = await controller.getConnectionReadingDetailHistory(
      query,
      mockRequest,
    );

    expect(mockUseCase.execute).toHaveBeenCalledWith(query);
    expect(result.status_code).toBe(statusCode.SUCCESS);
    expect(result.totalCount).toBe(1);
    expect(result.data).toEqual([sampleDetail]);
    expect(result.url).toBe(mockRequest.url);
  });

  it('should rethrow BadRequestException without wrapping it as 500 RpcException', async () => {
    mockUseCase.execute.mockRejectedValue(
      new BadRequestException('fromMonth cannot be greater than toMonth'),
    );

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-08',
      toMonth: '2026-06',
    };

    await expect(
      controller.getConnectionReadingDetailHistory(query, mockRequest),
    ).rejects.toThrow(BadRequestException);
  });

  it('should preserve structured microservice errors inside RpcException', async () => {
    mockUseCase.execute.mockRejectedValue({
      statusCode: 404,
      message: 'No reading details found',
    });

    const query: GetConnectionReadingDetailHistoryQueryDto = {
      cadastralKey: '14-293',
      fromMonth: '2026-01',
      toMonth: '2026-06',
    };

    await expect(
      controller.getConnectionReadingDetailHistory(query, mockRequest),
    ).rejects.toMatchObject({
      error: {
        statusCode: 404,
        message: 'No reading details found',
      },
    });
    await expect(
      controller.getConnectionReadingDetailHistory(query, mockRequest),
    ).rejects.toBeInstanceOf(RpcException);
  });

  it('should validate GetConnectionReadingDetailHistoryQueryDto with class-validator', async () => {
    const validDto = plainToInstance(
      GetConnectionReadingDetailHistoryQueryDto,
      {
        cadastralKey: ' 14-293 ',
        fromMonth: '2026-01',
        toMonth: '2026-06',
      },
    );
    const validErrors = await validate(validDto);
    expect(validErrors).toHaveLength(0);
    expect(validDto.cadastralKey).toBe('14-293');

    const invalidDto = plainToInstance(
      GetConnectionReadingDetailHistoryQueryDto,
      {
        cadastralKey: '',
        fromMonth: '2026-99',
        toMonth: 'invalid',
      },
    );
    const invalidErrors = await validate(invalidDto);
    expect(invalidErrors).toHaveLength(3);
  });
});
