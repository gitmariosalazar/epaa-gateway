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
import {
  CondonedDebtAccountsKafkaPayload,
  CondonedDebtFilterKafkaPayload,
} from '../../domain/schemas/dto/request/condoned-debt-filter.request';
import {
  CondonedDebtAgingBucketGatewayResponse,
  CondonedDebtInvoiceGatewayResponse,
  CondonedDebtKpiSummaryGatewayResponse,
  CondonedDebtYearlyBreakdownGatewayResponse,
  PaginatedCondonedDebtAccountsGatewayResponse,
} from '../../domain/schemas/dto/response/condoned-debt.response';
import { CondonedDebtLegacyGatewayController } from '../../infrastructure/controllers/condoned-debt-legacy.gateway.controller';
import { CONDONED_DEBT_MESSAGE_PATTERNS } from '../constants/condoned-debt-patterns.constants';
import { CondonedDebtFilterMapper } from '../mappers/condoned-debt-filter.mapper';

type GatewayMockResponse =
  | CondonedDebtKpiSummaryGatewayResponse
  | PaginatedCondonedDebtAccountsGatewayResponse
  | CondonedDebtInvoiceGatewayResponse[]
  | CondonedDebtYearlyBreakdownGatewayResponse[]
  | CondonedDebtAgingBucketGatewayResponse[];

type GatewayKafkaPayload =
  | CondonedDebtFilterKafkaPayload
  | CondonedDebtAccountsKafkaPayload;

describe('CondonedDebtLegacyGatewayModule', () => {
  let controller: CondonedDebtLegacyGatewayController;

  const mockKpiSummary: CondonedDebtKpiSummaryGatewayResponse = {
    totalClients: 120,
    totalCadastralKeys: 135,
    totalAccounts: 140,
    totalOverdueBills: 820,
    totalEpaaValue: 14500.75,
    totalThirdPartyValue: 1250.5,
    totalOldImprovementsInterest: 310.25,
    totalSurcharge: 480.1,
    totalOldSurcharge: 90.0,
    totalDebtAmount: 15291.1,
    averageMonthsPastDue: 5.86,
    minMonthsPastDue: 1,
    maxMonthsPastDue: 48,
    averageDebtPerAccount: 109.22,
    maxDebtPerAccount: 1850.0,
    accountsWithSingleMonth: 28,
    accountsOver6Months: 45,
    accountsOver12Months: 22,
    accountsOver24Months: 8,
    oldestEmissionDate: '2013-01-10T00:00:00.000Z',
    newestEmissionDate: '2018-03-20T00:00:00.000Z',
    oldestDueDate: '2013-02-10T00:00:00.000Z',
    newestDueDate: '2018-04-20T00:00:00.000Z',
    maxDaysSinceDue: 5000,
    maxDaysSinceEmission: 5030,
  };

  const mockPaginatedAccounts: PaginatedCondonedDebtAccountsGatewayResponse = {
    items: [
      {
        cadastralKey: '17-0142',
        clientId: '1002345678',
        name: 'PEREZ JUAN',
        monthsPastDue: 1,
        totalEpaaValue: 18.5,
        totalThirdPartyValue: 2.0,
        totalOldImprovementsInterest: 0,
        totalSurcharge: 1.5,
        totalOldSurcharge: 0,
        totalDebtAmount: 20.0,
        oldestEmissionDate: '2016-05-01T00:00:00.000Z',
        newestEmissionDate: '2016-05-01T00:00:00.000Z',
        oldestDueDate: '2016-06-01T00:00:00.000Z',
        newestDueDate: '2016-06-01T00:00:00.000Z',
        daysSinceDue: 3866,
        daysSinceEmission: 3897,
      },
    ],
    total: 1,
    limit: 50,
    offset: 0,
    page: 1,
    totalPages: 1,
  };

  const mockInvoices: CondonedDebtInvoiceGatewayResponse[] = [
    {
      incomeCode: 987654,
      cadastralKey: '17-0142',
      clientId: '1002345678',
      name: 'PEREZ JUAN',
      address: 'AV. PRINCIPAL 123',
      titleCode: 'AGP',
      emissionDate: '2016-05-01T00:00:00.000Z',
      dueDate: '2016-06-01T00:00:00.000Z',
      emissionUser: 'ADMIN',
      condonedFlag: '1',
      epaaValue: 18.5,
      thirdPartyValue: 2.0,
      oldImprovementsInterest: 0,
      surcharge: 1.5,
      oldSurcharge: 0,
      totalDebtAmount: 20.0,
      daysSinceDue: 3866,
      daysSinceEmission: 3897,
    },
  ];

  const mockYearlyBreakdown: CondonedDebtYearlyBreakdownGatewayResponse[] = [
    {
      year: 2016,
      totalClients: 30,
      totalCadastralKeys: 32,
      totalOverdueBills: 180,
      totalEpaaValue: 3200.0,
      totalThirdPartyValue: 240.0,
      totalOldImprovementsInterest: 50.0,
      totalSurcharge: 100.0,
      totalOldSurcharge: 10.0,
      totalDebtAmount: 3350.0,
      oldestEmissionDate: '2016-01-05T00:00:00.000Z',
      newestEmissionDate: '2016-12-20T00:00:00.000Z',
    },
  ];

  const mockAgingBuckets: CondonedDebtAgingBucketGatewayResponse[] = [
    {
      bucketOrder: 1,
      bucketCode: '1_MONTH',
      bucketLabel: '1 month',
      accountsCount: 28,
      clientsCount: 26,
      totalOverdueBills: 28,
      totalEpaaValue: 500.0,
      totalThirdPartyValue: 40.0,
      totalOldImprovementsInterest: 5.0,
      totalSurcharge: 20.0,
      totalDebtAmount: 525.0,
      averageDebtPerAccount: 18.75,
    },
  ];

  const mockKafkaClient = {} as ClientKafka;
  const kafkaProxySendMock = jest.fn<
    Observable<GatewayMockResponse>,
    [ClientKafka, string, GatewayKafkaPayload]
  >();

  beforeEach(async () => {
    kafkaProxySendMock.mockReset();

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [CondonedDebtLegacyGatewayController],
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

    controller = moduleRef.get<CondonedDebtLegacyGatewayController>(
      CondonedDebtLegacyGatewayController,
    );
  });

  describe('CondonedDebtFilterMapper', () => {
    it('should apply default condoned range and normalize pagination', () => {
      const payload = CondonedDebtFilterMapper.toAccountsKafkaPayload({
        search: '  17-0142 ',
        page: '2',
        limit: '25',
      });

      expect(payload).toEqual({
        startDate: '2013-01-05',
        endDate: '2018-03-30',
        search: '17-0142',
        limit: 25,
        offset: 25,
        page: 2,
        sortBy: 'monthsPastDue',
        sortOrder: 'DESC',
      });
    });

    it('should throw BadRequestException when lookup identifier is missing for invoices', () => {
      expect(() =>
        CondonedDebtFilterMapper.toFilterKafkaPayload({}, true),
      ).toThrow(BadRequestException);
    });

    it('should reject invalid dates and unsafe characters', () => {
      expect(() =>
        CondonedDebtFilterMapper.toFilterKafkaPayload({
          startDate: '2018-03-30',
          endDate: '2013-01-05',
        }),
      ).toThrow(BadRequestException);

      expect(() =>
        CondonedDebtFilterMapper.toFilterKafkaPayload({
          cadastralKey: "17-0142'; DROP TABLE x;--",
        }),
      ).toThrow(BadRequestException);
    });
  });

  describe('CondonedDebtLegacyGatewayController', () => {
    it('should retrieve KPI summary via Kafka', async () => {
      kafkaProxySendMock.mockReturnValue(of(mockKpiSummary));
      const request = { url: '/condoned-debt-legacy/kpi-summary' } as Request;

      const response = await controller.getKpiSummary(request, {});

      expect(kafkaProxySendMock).toHaveBeenCalledWith(
        mockKafkaClient,
        CONDONED_DEBT_MESSAGE_PATTERNS.KPI_SUMMARY,
        {
          startDate: '2013-01-05',
          endDate: '2018-03-30',
        },
      );
      expect(response.status_code).toBe(200);
      expect(response.data).toEqual(mockKpiSummary);
    });

    it('should search accounts by cadastralKey or clientId via Kafka', async () => {
      kafkaProxySendMock.mockReturnValue(of(mockPaginatedAccounts));
      const request = {
        url: '/condoned-debt-legacy/accounts?cadastralKey=17-0142',
      } as Request;

      const response = await controller.getAccounts(request, {
        cadastralKey: '17-0142',
      });

      expect(kafkaProxySendMock).toHaveBeenCalledWith(
        mockKafkaClient,
        CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNTS,
        {
          startDate: '2013-01-05',
          endDate: '2018-03-30',
          cadastralKey: '17-0142',
          limit: 50,
          offset: 0,
          page: 1,
          sortBy: 'monthsPastDue',
          sortOrder: 'DESC',
        },
      );
      expect(response.status_code).toBe(200);
      expect(response.totalCount).toBe(1);
    });

    it('should retrieve itemized account invoices and require lookup identifier', async () => {
      kafkaProxySendMock.mockReturnValue(of(mockInvoices));
      const request = {
        url: '/condoned-debt-legacy/account-invoices?clientId=1002345678',
      } as Request;

      const response = await controller.getAccountInvoices(request, {
        clientId: '1002345678',
      });

      expect(kafkaProxySendMock).toHaveBeenCalledWith(
        mockKafkaClient,
        CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNT_INVOICES,
        {
          startDate: '2013-01-05',
          endDate: '2018-03-30',
          clientId: '1002345678',
        },
      );
      expect(response.status_code).toBe(200);
      expect(response.totalCount).toBe(1);

      await expect(controller.getAccountInvoices(request, {})).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should retrieve yearly breakdown and aging buckets via Kafka', async () => {
      kafkaProxySendMock.mockReturnValueOnce(of(mockYearlyBreakdown));
      const yearlyResponse = await controller.getYearlyBreakdown(
        { url: '/condoned-debt-legacy/yearly-breakdown' } as Request,
        {},
      );
      expect(yearlyResponse.status_code).toBe(200);
      expect(yearlyResponse.totalCount).toBe(1);

      kafkaProxySendMock.mockReturnValueOnce(of(mockAgingBuckets));
      const bucketsResponse = await controller.getAgingBuckets(
        { url: '/condoned-debt-legacy/aging-buckets' } as Request,
        {},
      );
      expect(bucketsResponse.status_code).toBe(200);
      expect(bucketsResponse.totalCount).toBe(1);
    });
  });
});
