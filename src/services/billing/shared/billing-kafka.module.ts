import { Module } from '@nestjs/common';
import { environments } from '../../../settings/environments/environments';
import { provideContextualKafkaClient } from '../../../shared/kafka/provide-contextual-kafka';
import { KafkaBillingMessageBusAdapter } from './adapters/kafka-billing-message-bus.adapter';
import { KafkaJsBillingTopicProvisionerAdapter } from './adapters/kafkajs-billing-topic-provisioner.adapter';
import {
  BILLING_KAFKA_CLIENT_TOKEN,
  BILLING_MESSAGE_BUS_PORT,
} from './ports/billing-message-bus.port';
import {
  BILLING_TOPIC_PROVISIONER_CONFIG,
  BILLING_TOPIC_PROVISIONER_PORT,
} from './ports/billing-topic-provisioner.port';

@Module({
  providers: [
    provideContextualKafkaClient(environments.GATEWAY_BILLING_KAFKA_CLIENT, {
      client: {
        brokers: [environments.KAFKA_BROKER_URL],
        clientId: environments.GATEWAY_BILLING_KAFKA_CLIENT_ID,
        retry: { retries: 25, initialRetryTime: 1000 },
      },
      consumer: {
        groupId: environments.GATEWAY_BILLING_KAFKA_GROUP_ID,
        allowAutoTopicCreation: true,
        sessionTimeout: 60000,
        heartbeatInterval: 5000,
        rebalanceTimeout: 120000,
        subscribe: { fromBeginning: true },
      },
      producer: {
        allowAutoTopicCreation: true,
      },
      replyTopic: 'billing_topic.reply',
    } as Parameters<typeof provideContextualKafkaClient>[1]),
    {
      provide: BILLING_KAFKA_CLIENT_TOKEN,
      useExisting: environments.GATEWAY_BILLING_KAFKA_CLIENT,
    },
    {
      provide: BILLING_TOPIC_PROVISIONER_CONFIG,
      useValue: {
        clientId: environments.GATEWAY_BILLING_KAFKA_CLIENT_ID,
        brokers: [environments.KAFKA_BROKER_URL],
      },
    },
    {
      provide: BILLING_TOPIC_PROVISIONER_PORT,
      useClass: KafkaJsBillingTopicProvisionerAdapter,
    },
    {
      provide: BILLING_MESSAGE_BUS_PORT,
      useClass: KafkaBillingMessageBusAdapter,
    },
  ],
  exports: [
    environments.GATEWAY_BILLING_KAFKA_CLIENT,
    BILLING_KAFKA_CLIENT_TOKEN,
    BILLING_MESSAGE_BUS_PORT,
  ],
})
export class BillingKafkaModule {}
