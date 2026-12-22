import { HttpException, Inject, Injectable, Logger } from '@nestjs/common';
import { ClientKafka, RpcException } from '@nestjs/microservices';
import { environments } from '../../../../../../settings/environments/environments';
import { statusCode } from '../../../../../../settings/environments/status-code';
import { KafkaProxyService } from '../../../../../../shared/kafka/kafka-proxy.service';
import { sendKafkaRequest } from '../../../../../../shared/utils/kafka/send.kafka.request';
import { ConnectionAndPropertyResponse } from '../../../../../connections/modules/connection/domain/schemas/dto/response/connection.response';
import { IConnectionOwnershipPort } from '../../application/ports/connection-ownership.port';

const FIND_CONNECTION_BY_CADASTRAL_KEY_PATTERN =
  'connections.find-connection-with-property-by-cadastral-key';

/**
 * KafkaConnectionOwnershipAdapter — Infrastructure adapter (DIP + SRP).
 * Queries the Connections microservice over Kafka to verify whether a
 * cadastral key belongs to a given customer (`clientId`).
 *
 * Security behavior:
 * - Maps 404 (non-existent connection) to `false` so callers fail closed with
 *   403 Forbidden and cannot enumerate valid cadastral keys.
 * - Rethrows unexpected transport/availability errors (e.g. 503 timeout) so
 *   infrastructure outages are not disguised as authorization failures.
 */
@Injectable()
export class KafkaConnectionOwnershipAdapter
  implements IConnectionOwnershipPort
{
  private readonly logger = new Logger(KafkaConnectionOwnershipAdapter.name);

  constructor(
    @Inject(environments.CONNECTION_KAFKA_CLIENT)
    private readonly connectionKafkaClient: ClientKafka,
    private readonly kafkaProxy: KafkaProxyService,
  ) {}

  async isConnectionOwnedByClient(
    cadastralKey: string,
    clientId: string,
  ): Promise<boolean> {
    const normalizedCadastralKey = cadastralKey?.trim() ?? '';
    const normalizedClientId = clientId?.trim() ?? '';

    if (!normalizedCadastralKey || !normalizedClientId) {
      return false;
    }

    try {
      const response = await sendKafkaRequest<
        ConnectionAndPropertyResponse | ConnectionAndPropertyResponse[] | null
      >(
        this.kafkaProxy.send<
          ConnectionAndPropertyResponse | ConnectionAndPropertyResponse[] | null,
          string
        >(
          this.connectionKafkaClient,
          FIND_CONNECTION_BY_CADASTRAL_KEY_PATTERN,
          normalizedCadastralKey,
        ),
      );

      if (!response) {
        return false;
      }

      if (Array.isArray(response)) {
        return response.some((item) =>
          this.matchesClientId(item, normalizedClientId),
        );
      }

      return this.matchesClientId(response, normalizedClientId);
    } catch (error: unknown) {
      if (this.isNotFoundError(error)) {
        return false;
      }

      const errorMessage =
        error instanceof Error ? error.message : JSON.stringify(error);
      this.logger.error(
        `Failed verifying ownership for cadastralKey=${normalizedCadastralKey}: ${errorMessage}`,
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }

  private matchesClientId(
    connection: Partial<ConnectionAndPropertyResponse> | null | undefined,
    normalizedClientId: string,
  ): boolean {
    const ownerClientId = connection?.clientId?.trim();
    return Boolean(ownerClientId && ownerClientId === normalizedClientId);
  }

  private isNotFoundError(error: unknown): boolean {
    if (error instanceof HttpException) {
      return error.getStatus() === statusCode.NOT_FOUND;
    }

    const candidate: unknown =
      error instanceof RpcException ? error.getError() : error;

    if (typeof candidate === 'object' && candidate !== null) {
      const record = candidate as Record<string, unknown>;
      const code = Number(
        record.statusCode ?? record.status ?? record.status_code,
      );
      if (code === statusCode.NOT_FOUND) {
        return true;
      }
    }

    return false;
  }
}
