jest.mock('../../../../../../settings/environments/environments', () => ({
  environments: {
    CONNECTION_KAFKA_CLIENT: 'CONNECTION_KAFKA_CLIENT',
    JWT_ACCESS_TOKEN_SECRET: 'test-jwt-secret',
  },
}));

import { of } from 'rxjs';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ClientKafka } from '@nestjs/microservices';
import { ConnectionGatewayController } from './connection.gateway.controller';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { IConnectionRealtimeNotifierPort } from '../../application/ports/connection-realtime-notifier.port';
import {
  AdvanceDashboardStatsQueryDto,
  DashboardUpdatedRecordsQueryDto,
} from '../../domain/schemas/dto/request/advance-dashboard-stats.query.dto';
import {
  DashboardAdvanceResponse,
  DashboardUpdatedRecordsResponse,
} from '../../domain/schemas/dto/response/dashboard.response';

describe('ConnectionGatewayController - Dashboard Stats & Updated Records', () => {
  const createMockDashboardResponse = (): DashboardAdvanceResponse => ({
    resumen: {
      total_universo: 100,
      total_completadas: 50,
      total_pendientes: 50,
      pct_progreso_total: 50,
      actualizaciones_hoy: 10,
      actualizaciones_en_rango: 10,
    },
    historico: [],
    distribucion: [],
    porZonas: [],
    distribucionTarifas: [],
    coberturaAlcantarillado: {
      con_alcantarillado: 80,
      sin_alcantarillado: 20,
    },
    calidadGps: { precision_promedio: 0.9 },
    instalacionesRecientesCoords: [],
    curvaCrecimiento: [],
    poblacionServida: { total_habitantes: 350 },
    coberturaMedidores: { con_medidor: 95, sin_medidor: 5 },
    estadoRed: { activas: 90, inactivas: 10 },
    embudo: [],
    porSectores: [],
    coberturaFachadas: {
      con_fachada: 60,
      sin_fachada: 40,
      porcentaje_fachada: 60,
    },
    actualizacionMedidores: {
      actualizados: 40,
      pendientes: 60,
      porcentaje_actualizados: 40,
      actualizados_en_fecha: 5,
      actualizados_en_rango: 5,
    },
    coberturaUbicacionRuta: {
      con_ubicacion_ruta: 75,
      sin_ubicacion_ruta: 25,
      porcentaje_ubicacion_ruta: 75,
    },
    distribucionTipoAcometida: [{ tipo: 'AGUA_POTABLE', cantidad: 100 }],
    avancePorFecha: {
      filtro: {
        fechaReferencia: '2026-11-17',
        fechaInicio: '2026-11-17',
        fechaFin: '2026-11-17',
        historicoInicio: '2026-10-19',
        historicoFin: '2026-11-17',
        sector: 14,
        zonaId: null,
      },
      enFecha: {
        acometidas: 10,
        ciudadanos: 4,
        empresas: 1,
        predios: 2,
        medidoresActualizados: 5,
        geolocalizaciones: 3,
        conFachadaActualizadas: 8,
        acometidasCompletas: 6,
        totalRegistrosActualizados: 17,
        desgloseOperacion: {
          acometida: { nuevos: 2, modificados: 8 },
          ciudadano: { nuevos: 1, modificados: 3 },
          empresa: { nuevos: 0, modificados: 1 },
          predio: { nuevos: 0, modificados: 2 },
        },
      },
      enRango: {
        acometidas: 10,
        ciudadanos: 4,
        empresas: 1,
        predios: 2,
        medidoresActualizados: 5,
        geolocalizaciones: 3,
        conFachadaActualizadas: 8,
        acometidasCompletas: 6,
        totalRegistrosActualizados: 17,
        desgloseOperacion: {
          acometida: { nuevos: 2, modificados: 8 },
          ciudadano: { nuevos: 1, modificados: 3 },
          empresa: { nuevos: 0, modificados: 1 },
          predio: { nuevos: 0, modificados: 2 },
        },
      },
      porTabla: {
        acometida: {
          total: 100,
          actualizadosEnFecha: 10,
          actualizadosEnRango: 10,
          nuevosEnFecha: 2,
          modificadosEnFecha: 8,
          nuevosEnRango: 2,
          modificadosEnRango: 8,
          ultimaActualizacion: '2026-11-17T15:55:42.949Z',
        },
        ciudadano: {
          total: 80,
          actualizadosEnFecha: 4,
          actualizadosEnRango: 4,
          nuevosEnFecha: 1,
          modificadosEnFecha: 3,
          nuevosEnRango: 1,
          modificadosEnRango: 3,
          ultimaActualizacion: null,
        },
        empresa: {
          total: 20,
          actualizadosEnFecha: 1,
          actualizadosEnRango: 1,
          nuevosEnFecha: 0,
          modificadosEnFecha: 1,
          nuevosEnRango: 0,
          modificadosEnRango: 1,
          ultimaActualizacion: null,
        },
        predio: {
          total: 90,
          actualizadosEnFecha: 2,
          actualizadosEnRango: 2,
          nuevosEnFecha: 0,
          modificadosEnFecha: 2,
          nuevosEnRango: 0,
          modificadosEnRango: 2,
          ultimaActualizacion: null,
        },
      },
      serieDiaria: [],
    },
  });

  it('forwards date, sector, and zoneId filters to connections.get-advance-dashboard-stats', async () => {
    const mockKafkaClient = {} as ClientKafka;
    const mockNotifier = {} as IConnectionRealtimeNotifierPort;
    const mockResponse = createMockDashboardResponse();
    const mockKafkaProxy = {
      send: jest.fn().mockReturnValue(of(mockResponse)),
    } as unknown as KafkaProxyService;

    const controller = new ConnectionGatewayController(
      mockKafkaClient,
      mockNotifier,
      mockKafkaProxy,
    );

    const request = {
      url: '/connections/dashboard/advancement-stats?date=2026-11-17&sector=14',
    } as unknown as Request;
    const query: AdvanceDashboardStatsQueryDto = {
      date: '2026-11-17',
      sector: 14,
    };

    const result = await controller.getAdvanceDashboardStats(request, query);

    expect(mockKafkaProxy.send).toHaveBeenCalledWith(
      mockKafkaClient,
      'connections.get-advance-dashboard-stats',
      { date: '2026-11-17', sector: 14 },
    );
    expect(result.data).toEqual(mockResponse);
  });

  it('forwards drill-down filters to connections.get-dashboard-updated-records', async () => {
    const mockKafkaClient = {} as ClientKafka;
    const mockNotifier = {} as IConnectionRealtimeNotifierPort;
    const mockRecordsResponse: DashboardUpdatedRecordsResponse = {
      items: [],
      total: 0,
      limit: 25,
      offset: 0,
      filtro: {
        fechaInicio: '2026-11-17',
        fechaFin: '2026-11-17',
        entity: 'acometida',
        sector: 14,
        hasFacade: 'no',
        search: null,
      },
    };
    const mockKafkaProxy = {
      send: jest.fn().mockReturnValue(of(mockRecordsResponse)),
    } as unknown as KafkaProxyService;

    const controller = new ConnectionGatewayController(
      mockKafkaClient,
      mockNotifier,
      mockKafkaProxy,
    );

    const request = {
      url: '/connections/dashboard/updated-records',
    } as unknown as Request;
    const query: DashboardUpdatedRecordsQueryDto = {
      date: '2026-11-17',
      entity: 'acometida',
      sector: 14,
      hasFacade: 'no',
      limit: 25,
      offset: 0,
    };

    const result = await controller.getDashboardUpdatedRecords(request, query);

    expect(mockKafkaProxy.send).toHaveBeenCalledWith(
      mockKafkaClient,
      'connections.get-dashboard-updated-records',
      {
        date: '2026-11-17',
        entity: 'acometida',
        sector: 14,
        hasFacade: 'no',
        limit: 25,
        offset: 0,
      },
    );
    expect(result.data).toEqual(mockRecordsResponse);
  });

  it('validates AdvanceDashboardStatsQueryDto and DashboardUpdatedRecordsQueryDto', async () => {
    const validStatsDto = plainToInstance(AdvanceDashboardStatsQueryDto, {
      date: '2026-11-17',
      sector: '14',
      zoneId: '1',
    });
    expect(await validate(validStatsDto)).toHaveLength(0);

    const validDrilldownDto = plainToInstance(DashboardUpdatedRecordsQueryDto, {
      startDate: '2026-11-01',
      endDate: '2026-11-17',
      entity: 'acometida',
      hasFacade: 'no',
      limit: '50',
      offset: '0',
    });
    expect(await validate(validDrilldownDto)).toHaveLength(0);

    const invalidDrilldownDto = plainToInstance(
      DashboardUpdatedRecordsQueryDto,
      {
        entity: 'invalid_table',
        limit: 999,
      },
    );
    const errors = await validate(invalidDrilldownDto);
    expect(errors.length).toBeGreaterThanOrEqual(2);
  });
});
