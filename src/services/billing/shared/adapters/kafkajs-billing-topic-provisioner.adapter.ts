import { Inject, Injectable, Logger } from '@nestjs/common';
import { Kafka, logLevel } from 'kafkajs';
import {
  BILLING_TOPIC_PROVISIONER_CONFIG,
  BillingKafkaTopicDefinition,
  BillingTopicProvisionerConfig,
  BillingTopicProvisionerPort,
} from '../ports/billing-topic-provisioner.port';

@Injectable()
export class KafkaJsBillingTopicProvisionerAdapter
  implements BillingTopicProvisionerPort
{
  private readonly logger = new Logger(
    KafkaJsBillingTopicProvisionerAdapter.name,
  );
  private readonly defaultPartitions = 1;
  private readonly defaultReplicationFactor = 1;
  private readonly maxRetries = 4;
  private readonly retryDelayMs = 1000;

  constructor(
    @Inject(BILLING_TOPIC_PROVISIONER_CONFIG)
    private readonly config: BillingTopicProvisionerConfig,
  ) {}

  public async ensureTopics(
    topics: readonly BillingKafkaTopicDefinition[],
  ): Promise<void> {
    if (topics.length === 0) {
      return;
    }

    const kafka = new Kafka({
      clientId: `${this.config.clientId}-admin`,
      brokers: [...this.config.brokers],
      logLevel: logLevel.WARN,
    });

    let lastError: unknown;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      const admin = kafka.admin();
      try {
        await admin.connect();
        const existingTopics = new Set(await admin.listTopics());
        const missingTopics = topics
          .filter((definition) => !existingTopics.has(definition.topic))
          .map((definition) => ({
            topic: definition.topic,
            numPartitions: definition.numPartitions ?? this.defaultPartitions,
            replicationFactor:
              definition.replicationFactor ?? this.defaultReplicationFactor,
          }));

        if (missingTopics.length > 0) {
          await admin.createTopics({
            waitForLeaders: true,
            timeout: 15000,
            topics: missingTopics,
          });
          this.logger.log(
            `Provisioned billing Kafka topics: ${missingTopics.map((item) => item.topic).join(', ')}`,
          );
        }

        await admin.disconnect();
        return;
      } catch (error: unknown) {
        lastError = error;
        await admin.disconnect().catch(() => undefined);

        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Attempt ${attempt}/${this.maxRetries} failed to ensure billing topics: ${message}`,
        );

        if (attempt < this.maxRetries) {
          await this.delay(this.retryDelayMs * attempt);
        }
      }
    }

    const finalMessage =
      lastError instanceof Error ? lastError.message : String(lastError);
    throw new Error(
      `Unable to provision billing Kafka topics after ${this.maxRetries} attempts: ${finalMessage}`,
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}
