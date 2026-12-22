import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import { KafkaProxyService } from '../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../shared/utils/kafka/send.kafka.request';
import {
  BILLING_KAFKA_CLIENT_TOKEN,
  BillingMessageBusPort,
} from '../ports/billing-message-bus.port';
import {
  BILLING_TOPIC_PROVISIONER_PORT,
  BillingKafkaTopicDefinition,
  BillingTopicProvisionerPort,
} from '../ports/billing-topic-provisioner.port';

const BILLING_REQUIRED_TOPICS: readonly BillingKafkaTopicDefinition[] = [
  { topic: 'billing_topic' },
  { topic: 'billing_topic.reply' },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Injectable()
export class KafkaBillingMessageBusAdapter
  implements BillingMessageBusPort, OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(KafkaBillingMessageBusAdapter.name);
  private topicsProvisioned = false;
  private provisioningPromise: Promise<void> | null = null;

  constructor(
    @Inject(BILLING_KAFKA_CLIENT_TOKEN)
    private readonly billingClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
    @Inject(BILLING_TOPIC_PROVISIONER_PORT)
    private readonly topicProvisioner: BillingTopicProvisionerPort,
  ) {}

  public async onModuleInit(): Promise<void> {
    try {
      await this.ensureTopicsReady();
      await this.billingClient.connect();
      this.logger.log(
        'Billing Kafka gateway client connected (billing_topic + billing_topic.reply)',
      );
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Deferred billing Kafka initialization (will retry on first request): ${message}`,
      );
      await this.billingClient.close().catch(() => undefined);
    }
  }

  public async onModuleDestroy(): Promise<void> {
    await this.billingClient.close().catch(() => undefined);
  }

  public async send<TResponse, TPayload>(
    pattern: string,
    payload: TPayload,
  ): Promise<TResponse> {
    try {
      await this.ensureTopicsReady();
      return await sendKafkaRequest<TResponse>(
        this.kafkaProxy.send<TResponse, TPayload>(
          this.billingClient,
          pattern,
          payload,
        ),
      );
    } catch (error: unknown) {
      if (this.isMissingTopicOrPartitionError(error)) {
        this.logger.warn(
          `Detected UNKNOWN_TOPIC_OR_PARTITION for "${pattern}". Provisioning topics and retrying once.`,
        );
        try {
          this.topicsProvisioned = false;
          await this.billingClient.close().catch(() => undefined);
          await this.ensureTopicsReady();
          return await sendKafkaRequest<TResponse>(
            this.kafkaProxy.send<TResponse, TPayload>(
              this.billingClient,
              pattern,
              payload,
            ),
          );
        } catch (retryError: unknown) {
          this.logger.error(
            `Billing Kafka retry failed for "${pattern}"`,
            retryError,
          );
          throw this.toRpcException(retryError);
        }
      }

      this.logger.error(`Billing Kafka error for "${pattern}"`, error);
      throw this.toRpcException(error);
    }
  }

  private async ensureTopicsReady(): Promise<void> {
    if (this.topicsProvisioned) {
      return;
    }

    if (!this.provisioningPromise) {
      this.provisioningPromise = this.topicProvisioner
        .ensureTopics(BILLING_REQUIRED_TOPICS)
        .then(() => {
          this.topicsProvisioned = true;
        })
        .finally(() => {
          this.provisioningPromise = null;
        });
    }

    await this.provisioningPromise;
  }

  private isMissingTopicOrPartitionError(error: unknown): boolean {
    if (isRecord(error)) {
      if (error.type === 'UNKNOWN_TOPIC_OR_PARTITION' || error.code === 3) {
        return true;
      }
      const message = typeof error.message === 'string' ? error.message : '';
      if (
        message.includes('UNKNOWN_TOPIC_OR_PARTITION') ||
        message.includes('This server does not host this topic-partition')
      ) {
        return true;
      }
    }

    if (error instanceof Error) {
      return (
        error.message.includes('UNKNOWN_TOPIC_OR_PARTITION') ||
        error.message.includes('This server does not host this topic-partition')
      );
    }

    return false;
  }

  private toRpcException(error: unknown): RpcException {
    if (error instanceof RpcException) {
      return error;
    }

    if (
      isRecord(error) &&
      ('statusCode' in error || 'message' in error) &&
      !(error instanceof Error)
    ) {
      return new RpcException(error);
    }

    const message = error instanceof Error ? error.message : String(error);
    return new RpcException(message);
  }
}
