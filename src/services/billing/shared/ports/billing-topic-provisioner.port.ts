export const BILLING_TOPIC_PROVISIONER_PORT = Symbol(
  'BILLING_TOPIC_PROVISIONER_PORT',
);

export const BILLING_TOPIC_PROVISIONER_CONFIG = Symbol(
  'BILLING_TOPIC_PROVISIONER_CONFIG',
);

export interface BillingTopicProvisionerConfig {
  readonly clientId: string;
  readonly brokers: readonly string[];
}

export interface BillingKafkaTopicDefinition {
  readonly topic: string;
  readonly numPartitions?: number;
  readonly replicationFactor?: number;
}

export interface BillingTopicProvisionerPort {
  ensureTopics(topics: readonly BillingKafkaTopicDefinition[]): Promise<void>;
}
