import { ConnectionReadingDetailResponse } from '../schemas/dto/response/connection-reading-detail.response';
import { ReadingHistoryActor } from '../types/reading-history-actor';

/**
 * Domain projection policy (SRP + OCP): controls which fields of a reading
 * detail record are exposed depending on the requesting actor type.
 *
 * - `employee`: full internal operational record (including audit users).
 * - `customer` (and fail-closed fallback): redacts internal employee audit
 *   metadata (`createdBy`, `updatedBy`) to prevent excessive data exposure
 *   (OWASP API3:2023) while keeping full compatibility with the customer portal.
 */
export class ReadingDetailProjectionPolicy {
  static project(
    records: readonly ConnectionReadingDetailResponse[],
    actor: ReadingHistoryActor,
  ): ConnectionReadingDetailResponse[] {
    if (actor.userType === 'employee') {
      return [...records];
    }

    return records.map((record) => ({
      ...record,
      createdBy: null,
      updatedBy: [],
    }));
  }
}
