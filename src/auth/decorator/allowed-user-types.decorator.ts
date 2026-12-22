import { SetMetadata } from '@nestjs/common';

export const USER_TYPES = ['employee', 'customer'] as const;
export type UserType = (typeof USER_TYPES)[number];

export const ALLOWED_USER_TYPES_KEY = 'user_types';

export const AllowedUserTypes = (...types: UserType[]) =>
  SetMetadata(ALLOWED_USER_TYPES_KEY, types);
