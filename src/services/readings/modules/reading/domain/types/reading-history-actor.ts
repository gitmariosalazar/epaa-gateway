/**
 * Domain representation of the authenticated actor requesting a connection's
 * detailed reading history. Kept framework-agnostic (zero NestJS/JWT coupling).
 */
export type ReadingHistoryActorType = 'employee' | 'customer';

export interface ReadingHistoryActor {
  readonly userType: ReadingHistoryActorType;
  readonly userId: string;
  readonly clientId?: string;
}
