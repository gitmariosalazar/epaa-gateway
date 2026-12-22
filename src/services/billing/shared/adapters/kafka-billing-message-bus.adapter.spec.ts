import { ClientKafka, RpcException } from '@nestjs/microservices';
import { of, throwError } from 'rxjs';
import { KafkaProxyService } from '../../../../shared/kafka/kafka-proxy.service';
import { KafkaBillingMessageBusAdapter } from './kafka-billing-message-bus.adapter';
import { BillingTopicProvisionerPort } from '../ports/billing-topic-provisioner.port';

describe('KafkaBillingMessageBusAdapter', () => {
  it('provisions billing topics and retries once when Kafka returns UNKNOWN_TOPIC_OR_PARTITION', async () => {
    const close = jest.fn().mockResolvedValue(undefined);
    const connect = jest.fn().mockResolvedValue(undefined);
    const fakeClient = {
      close,
      connect,
    } as unknown as ClientKafka;

    const send = jest
      .fn()
      .mockReturnValueOnce(
        throwError(() => ({
          type: 'UNKNOWN_TOPIC_OR_PARTITION',
          code: 3,
          message: 'This server does not host this topic-partition',
        })),
      )
      .mockReturnValueOnce(of({ invoiceTypes: ['AGUA_POTABLE'] }));

    const fakeProxy = {
      send,
    } as unknown as KafkaProxyService;

    const ensureTopics = jest.fn().mockResolvedValue(undefined);
    const provisioner: BillingTopicProvisionerPort = {
      ensureTopics,
    };

    const adapter = new KafkaBillingMessageBusAdapter(
      fakeClient,
      fakeProxy,
      provisioner,
    );

    const result = await adapter.send<
      { readonly invoiceTypes: readonly string[] },
      { readonly activeOnly: boolean }
    >('billing.catalogs.get-all', { activeOnly: true });

    expect(result).toEqual({ invoiceTypes: ['AGUA_POTABLE'] });
    expect(ensureTopics).toHaveBeenCalledTimes(2);
    expect(close).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('preserves structured RpcException errors without retrying non-topic failures', async () => {
    const close = jest.fn().mockResolvedValue(undefined);
    const fakeClient = { close } as unknown as ClientKafka;
    const send = jest
      .fn()
      .mockReturnValueOnce(
        throwError(() => ({ statusCode: 404, message: 'Invoice not found' })),
      );
    const fakeProxy = { send } as unknown as KafkaProxyService;
    const ensureTopics = jest.fn().mockResolvedValue(undefined);

    const adapter = new KafkaBillingMessageBusAdapter(fakeClient, fakeProxy, {
      ensureTopics,
    });

    await expect(
      adapter.send('billing.invoices.find-by-id', { invoiceId: 999 }),
    ).rejects.toBeInstanceOf(RpcException);

    expect(send).toHaveBeenCalledTimes(1);
    expect(close).not.toHaveBeenCalled();
  });
});
