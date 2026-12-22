/** Injection token for IConnectionOwnershipPort implementations (DIP). */
export const CONNECTION_OWNERSHIP_PORT = Symbol('CONNECTION_OWNERSHIP_PORT');

/**
 * Output port (DIP + ISP): verifies whether a given cadastral key belongs to
 * a specific customer (`cliente_id`), decoupling reading authorization from
 * the underlying transport/microservice used to query connection ownership.
 */
export interface IConnectionOwnershipPort {
  isConnectionOwnedByClient(
    cadastralKey: string,
    clientId: string,
  ): Promise<boolean>;
}
