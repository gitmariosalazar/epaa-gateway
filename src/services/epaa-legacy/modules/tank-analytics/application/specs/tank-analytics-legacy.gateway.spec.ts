jest.mock('../../../../../../auth/guard/auth.guard', () => ({
  AuthGuard: class MockAuthGuard {
    public canActivate(): boolean {
      return true;
    }
  },
}));

jest.mock('../../../../../../settings/environments/environments', () => ({
  environments: {
    EPAA_LEGACY_READINGS_KAFKA_CLIENT: 'EPAA_LEGACY_READINGS_KAFKA_CLIENT',
  },
}));

import { BadRequestException } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';
import { Observable, of } from 'rxjs';
import { AuthGuard } from '../../../../../../auth/guard/auth.guard';
import { environments } from '../../../../../../settings/environments/environments';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { TankAnalyticsKafkaPayload } from '../../domain/schemas/dto/request/tank-analytics-filter.request';
import { TankConnectionDetailGatewayResponse } from '../../domain/schemas/dto/response/tank-connection-detail.response';
import { TankMonthlySummaryGatewayResponse } from '../../domain/schemas/dto/response/tank-monthly-summary.response';
import {
  TANK_ANALYTICS_MESSAGE_PATTERNS,
  TankAnalyticsLegacyGatewayController,
} from '../../infrastructure/controllers/tank-analytics-legacy.gateway.controller';
import { TankAnalyticsFilterMapper } from '../mappers/tank-analytics-filter.mapper';

describe('TankAnalyticsLegacyGatewayModule', () => {
  let controller: TankAnalyticsLegacyGatewayController;

  const mockSummaryRow: TankMonthlySummaryGatewayResponse = {
    consumptionMonth: 'ENERO',
    connectionsRead: 420,
    totalConsumptionM3: 8950,
    averageConsumptionM3: 21.31,
    maxConsumptionM3: 185,
    zeroConsumptionReadings: 14,
    totalBilledWater: 4520.5,
    totalBilledThirdParties: 310.25,
    surchargesGenerated: 45.1,
    totalBilledInterest: 12.8,
    totalBilledMonth: 4888.65,
    collectedAmountMonth: 4100.0,
    paidBills: 365,
    overduePendingBills: 55,
    overdueBalanceMonth: 788.65,
  };

  const mockDetailRow: TankConnectionDetailGatewayResponse = {
    handle: 'H-001',
    sectorName: 'EL RANCHO',
    connectionId: '17-0142',
    ownerIdCard: '1002345678',
    ownerName: 'PEREZ JUAN',
    lastPreviousReading: 1200,
    lastCurrentReading: 1225,
    lastConsumptionM3: 25,
    lastNovelty: 'NORMAL',
    monthlyAverageM3: 20.5,
    deviationVsAverageM3: 4.5,
    accumulatedConsumptionM3: 225,
    monthsRead: 11,
    noveltiesCount: 1,
    overdueBillsCount: 2,
    oldestOverdueInvoiceDate: '2026-09-01T00:00:00.000Z',
    overdueWaterCapitalDebt: 32.4,
    overdueSurchargesAndInterestDebt: 3.6,
    totalOverdueDebt: 36.0,
  };

  const mockKafkaClient = {} as ClientKafka;
  const kafkaProxySendMock = jest.fn<
    Observable<
      | TankMonthlySummaryGatewayResponse[]
      | TankConnectionDetailGatewayResponse[]
    >,
    [ClientKafka, string, TankAnalyticsKafkaPayload]
  >();

  const mockRequest = {
    url: '/tank-analytics-legacy/monthly-summary?year=2026&tankCode=EL_RANCHO',
  } as Request;

  beforeEach(async () => {
    kafkaProxySendMock.mockReset();

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [TankAnalyticsLegacyGatewayController],
      providers: [
        {
          provide: environments.EPAA_LEGACY_READINGS_KAFKA_CLIENT,
          useValue: mockKafkaClient,
        },
        {
          provide: KafkaProxyService,
          useValue: {
            send: kafkaProxySendMock,
          },
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = moduleRef.get<TankAnalyticsLegacyGatewayController>(
      TankAnalyticsLegacyGatewayController,
    );
  });

  describe('TankAnalyticsFilterMapper', () => {
    it('should normalize English and Spanish query parameters', () => {
      const payload = TankAnalyticsFilterMapper.toKafkaPayload(
        { anio: '2026', codigoTanque: '  TQ-01  ', excludeDecember: 'false' },
        true,
      );

      expect(payload).toEqual({
        year: 2026,
        tankCode: 'TQ-01',
        excludeDecember: false,
      });
    });

    it('should throw BadRequestException for invalid year or unsafe tankCode', () => {
      expect(() =>
        TankAnalyticsFilterMapper.toKafkaPayload(
          { year: 1800, tankCode: 'TQ-01' },
          true,
        ),
      ).toThrow(BadRequestException);

      expect(() =>
        TankAnalyticsFilterMapper.toKafkaPayload(
          { year: 2026, tankCode: "TQ'; DROP TABLE X;--" },
          false,
        ),
      ).toThrow(BadRequestException);
    });
  });

  describe('TankAnalyticsLegacyGatewayController', () => {
    it('should send monthly-summary Kafka message pattern and return ApiResponse', async () => {
      kafkaProxySendMock.mockReturnValue(of([mockSummaryRow]));

      const response = await controller.getMonthlySummary(mockRequest, {
        year: 2026,
        tankCode: 'EL_RANCHO',
      });

      expect(kafkaProxySendMock).toHaveBeenCalledWith(
        mockKafkaClient,
        TANK_ANALYTICS_MESSAGE_PATTERNS.MONTHLY_SUMMARY,
        {
          year: 2026,
          tankCode: 'EL_RANCHO',
          excludeDecember: true,
        },
      );
      expect(response.status_code).toBe(200);
      expect(response.totalCount).toBe(1);
      expect(response.data).toEqual([mockSummaryRow]);
    });

    it('should send connections-detail Kafka message pattern and return ApiResponse', async () => {
      kafkaProxySendMock.mockReturnValue(of([mockDetailRow]));

      const detailRequest = {
        url: '/tank-analytics-legacy/connections-detail?year=2026&tankCode=EL_RANCHO',
      } as Request;

      const response = await controller.getConnectionsDetail(detailRequest, {
        anio: '2026',
        codigoTanque: 'EL_RANCHO',
      });

      expect(kafkaProxySendMock).toHaveBeenCalledWith(
        mockKafkaClient,
        TANK_ANALYTICS_MESSAGE_PATTERNS.CONNECTIONS_DETAIL,
        {
          year: 2026,
          tankCode: 'EL_RANCHO',
        },
      );
      expect(response.status_code).toBe(200);
      expect(response.totalCount).toBe(1);
      expect(response.data).toEqual([mockDetailRow]);
    });

    it('should propagate BadRequestException when required filters are missing', async () => {
      await expect(
        controller.getMonthlySummary(mockRequest, {}),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
