import { GetConnectionReadingDetailHistoryPayload } from '../../domain/schemas/dto/request/get-connection-reading-detail-history.request';
import { ConnectionReadingDetailResponse } from '../../domain/schemas/dto/response/connection-reading-detail.response';

/** Injection token for IConnectionReadingDetailHistoryPort implementations (DIP). */
export const CONNECTION_READING_DETAIL_HISTORY_PORT = Symbol(
  'CONNECTION_READING_DETAIL_HISTORY_PORT',
);

/**
 * Output port (DIP + ISP): abstracts communication with the Readings
 * microservice for retrieving a connection's detailed reading history.
 */
export interface IConnectionReadingDetailHistoryPort {
  getConnectionReadingDetailHistory(
    payload: GetConnectionReadingDetailHistoryPayload,
  ): Promise<ConnectionReadingDetailResponse[]>;
}
