import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { AccessTokenPayload } from '../../shared/utils/interfaces/user.payload';

/**
 * Extracts the authenticated JWT payload attached by AuthGuard onto `request.user`.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AccessTokenPayload | undefined => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return (request as unknown as { user?: AccessTokenPayload }).user;
  },
);
