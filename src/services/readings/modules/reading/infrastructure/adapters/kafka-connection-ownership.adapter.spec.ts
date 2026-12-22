jest.mock('../../../../../../settings/environments/environments', () => ({
  environments: {
    CONNECTION_KAFKA_CLIENT: 'CONNECTION_KAFKA_CLIENT',
  },
}));

import { of, throwError } from 'rxjs';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { KafkaConnectionOwnershipAdapter } from './kafka-connection-ownership.adapter';

describe('KafkaConnectionOwnershipAdapter', () => {
  let adapter: KafkaConnectionOwnershipAdapter;
  let mockKafkaClient: ClientKafka;
  let mockKafkaProxy: { send: jest.Mock };

  beforeEach(() => {
    mockKafkaClient = {} as ClientKafka;
    mockKafkaProxy = {
      send: jest.fn(),
    };
    adapter = new KafkaConnectionOwnershipAdapter(
      mockKafkaClient,
      mockKafkaProxy as unknown as KafkaProxyService,
    );
  });

  it('should return true when the connection clientId matches the requested clientId', async () => {
    mockKafkaProxy.send.mockReturnValue(
      of({ connectionId: '32-721', clientId: '1001667532' }),
    );

    const owned = await adapter.isConnectionOwnedByClient(
      ' 32-721 ',
      ' 1001667532 ',
    );

    expect(owned).toBe(true);
    expect(mockKafkaProxy.send).toHaveBeenCalledWith(
      mockKafkaClient,
      'connections.find-connection-with-property-by-cadastral-key',
      '32-721',
    );
  });

  it('should return false when the connection belongs to another client', async () => {
    mockKafkaProxy.send.mockReturnValue(
      of({ connectionId: '32-721', clientId: '9999999999' }),
    );

    const owned = await adapter.isConnectionOwnedByClient(
      '32-721',
      '1001667532',
    );

    expect(owned).toBe(false);
  });

  it('should return false when the connection microservice responds with 404 Not Found', async () => {
    mockKafkaProxy.send.mockReturnValue(
      throwError(
        () => new RpcException({ statusCode: 404, message: 'Not found' }),
      ),
    );

    const owned = await adapter.isConnectionOwnedByClient(
      '00-000',
      '1001667532',
    );

    expect(owned).toBe(false);
  });

  it('should return false without calling Kafka when cadastralKey or clientId is blank', async () => {
    expect(await adapter.isConnectionOwnedByClient('', '1001667532')).toBe(
      false,
    );
    expect(await adapter.isConnectionOwnedByClient('32-721', '   ')).toBe(
      false,
    );
    expect(mockKafkaProxy.send).not.toHaveBeenCalled();
  });

  it('should rethrow non-404 transport errors so outages are not masked as 403', async () => {
    const infraError = new RpcException({
      statusCode: 503,
      message: 'Service unavailable',
    });
    mockKafkaProxy.send.mockReturnValue(throwError(() => infraError));

    await expect(
      adapter.isConnectionOwnedByClient('32-721', '1001667532'),
    ).rejects.toThrow(RpcException);
  });
});
