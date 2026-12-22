import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ReadingDetailProjectionPolicy } from '../../domain/policies/reading-detail-projection.policy';
import {
  GetConnectionReadingDetailHistoryPayload,
  GetConnectionReadingDetailHistoryQueryDto,
  YEAR_MONTH_PATTERN,
} from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';
import { ReadingHistoryActor } from '../../domain/types/reading-history-actor';
import {
  CONNECTION_OWNERSHIP_PORT,
  IConnectionOwnershipPort,
} from '../ports/connection-ownership.port';
import {
  CONNECTION_READING_DETAIL_HISTORY_PORT,
  IConnectionReadingDetailHistoryPort,
} from '../ports/connection-reading-detail-history.port';

/**
 * GetConnectionReadingDetailHistoryUseCase — Application Layer orchestrator (SRP + DIP + ISP).
 * Validates business query invariants, enforces customer connection ownership
 * (preventing BOLA/IDOR), delegates retrieval to IConnectionReadingDetailHistoryPort,
 * and projects the response according to the actor's domain policy.
 */
@Injectable()
export class GetConnectionReadingDetailHistoryUseCase {
  private readonly logger = new Logger(
    GetConnectionReadingDetailHistoryUseCase.name,
  );

  constructor(
    @Inject(CONNECTION_READING_DETAIL_HISTORY_PORT)
    private readonly readingDetailHistoryPort: IConnectionReadingDetailHistoryPort,
    @Inject(CONNECTION_OWNERSHIP_PORT)
    private readonly connectionOwnershipPort: IConnectionOwnershipPort,
  ) {}

  async execute(
    query: GetConnectionReadingDetailHistoryQueryDto,
    actor: ReadingHistoryActor,
  ): Promise<ConnectionReadingDetailResponse[]> {
    const payload = this.buildValidatedPayload(query);

    if (!actor) {
      throw new ForbiddenException(
        'Authenticated actor context is required to access reading history.',
      );
    }

    const normalizedCustomerClientId =
      actor.userType === 'customer'
        ? await this.assertCustomerOwnsConnection(payload.cadastralKey, actor)
        : null;

    this.logger.log(
      `Retrieving connection reading detail history for cadastralKey=${payload.cadastralKey} range=${payload.dateRange.fromMonth}..${payload.dateRange.toMonth} actorType=${actor.userType}`,
    );

    const records =
      await this.readingDetailHistoryPort.getConnectionReadingDetailHistory(
        payload,
      );

    // Defense-in-depth: ensure no mismatched client record leaks to a customer
    if (normalizedCustomerClientId) {
      const hasForeignRecord = records.some(
        (record) =>
          Boolean(record.cardId?.trim()) &&
          record.cardId!.trim() !== normalizedCustomerClientId,
      );

      if (hasForeignRecord) {
        this.logger.warn(
          `Blocked mismatched reading detail record for customer clientId=${normalizedCustomerClientId} cadastralKey=${payload.cadastralKey}`,
        );
        throw new ForbiddenException(
          'You do not have permission to access readings for this connection.',
        );
      }
    }

    return ReadingDetailProjectionPolicy.project(records, actor);
  }

  private async assertCustomerOwnsConnection(
    cadastralKey: string,
    actor: ReadingHistoryActor,
  ): Promise<string> {
    const clientId = actor.clientId?.trim() ?? '';
    if (!clientId) {
      this.logger.warn(
        `Denied reading history access: customer token sub=${actor.userId} is missing cliente_id`,
      );
      throw new ForbiddenException(
        'Customer identity is missing in the authentication token.',
      );
    }

    const isOwner =
      await this.connectionOwnershipPort.isConnectionOwnedByClient(
        cadastralKey,
        clientId,
      );

    if (!isOwner) {
      this.logger.warn(
        `Denied reading history access: customer clientId=${clientId} does not own cadastralKey=${cadastralKey}`,
      );
      throw new ForbiddenException(
        'You do not have permission to access readings for this connection.',
      );
    }

    return clientId;
  }

  private buildValidatedPayload(
    query: GetConnectionReadingDetailHistoryQueryDto,
  ): GetConnectionReadingDetailHistoryPayload {
    const cadastralKey = query?.cadastralKey?.trim() ?? '';
    const fromMonth = query?.fromMonth?.trim() ?? '';
    const toMonth = query?.toMonth?.trim() ?? '';

    if (!cadastralKey) {
      throw new BadRequestException('cadastralKey is required');
    }

    if (!YEAR_MONTH_PATTERN.test(fromMonth)) {
      throw new BadRequestException(
        `Invalid fromMonth format "${fromMonth}". Expected YYYY-MM`,
      );
    }

    if (!YEAR_MONTH_PATTERN.test(toMonth)) {
      throw new BadRequestException(
        `Invalid toMonth format "${toMonth}". Expected YYYY-MM`,
      );
    }

    if (fromMonth > toMonth) {
      throw new BadRequestException(
        `fromMonth (${fromMonth}) cannot be greater than toMonth (${toMonth})`,
      );
    }

    return {
      cadastralKey,
      dateRange: {
        fromMonth,
        toMonth,
      },
    };
  }
}
