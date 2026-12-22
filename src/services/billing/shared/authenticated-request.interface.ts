import { Request } from 'express';
import { AccessTokenPayload } from '../../../shared/utils/interfaces/user.payload';

export interface AuthenticatedRequest extends Request {
  readonly user?: AccessTokenPayload;
}

export function extractAuthenticatedUserId(
  request: AuthenticatedRequest,
): string | undefined {
  return request.user?.sub;
}
