export const BILLING_MESSAGE_BUS_PORT = Symbol('BILLING_MESSAGE_BUS_PORT');
export const BILLING_KAFKA_CLIENT_TOKEN = Symbol('BILLING_KAFKA_CLIENT_TOKEN');

export interface BillingMessageBusPort {
  send<TResponse, TPayload>(
    pattern: string,
    payload: TPayload,
  ): Promise<TResponse>;
}
