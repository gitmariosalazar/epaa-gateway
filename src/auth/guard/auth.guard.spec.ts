jest.mock('../../settings/environments/environments', () => ({
  environments: {
    JWT_ACCESS_TOKEN_SECRET: 'test-jwt-secret',
  },
}));

import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { RpcException } from '@nestjs/microservices';
import { ALLOWED_USER_TYPES_KEY } from '../decorator/allowed-user-types.decorator';
import { IApiKeyValidator } from '../interfaces/api-key-validator.interface';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let mockJwtService: { verifyAsync: jest.Mock };
  let mockReflector: { getAllAndOverride: jest.Mock };
  let mockApiKeyValidator: jest.Mocked<IApiKeyValidator>;

  const createContext = (authHeader?: string) => {
    const request: Record<string, unknown> = {
      headers: authHeader ? { authorization: authHeader } : {},
      cookies: {},
    };
    const context = {
      getHandler: () => jest.fn(),
      getClass: () => class TestController {},
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
    return { context, request };
  };

  beforeEach(() => {
    mockJwtService = { verifyAsync: jest.fn() };
    mockReflector = { getAllAndOverride: jest.fn() };
    mockApiKeyValidator = { isValid: jest.fn() };

    guard = new AuthGuard(
      mockJwtService as unknown as JwtService,
      mockReflector as unknown as Reflector,
      mockApiKeyValidator,
    );
  });

  it('should reject customer tokens by default when no @AllowedUserTypes metadata is set (fail-closed)', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(undefined);
    mockJwtService.verifyAsync.mockResolvedValue({
      sub: 'cust-1',
      cliente_id: '1001667532',
      user_type: 'customer',
    });

    const { context } = createContext('Bearer valid-customer-token');

    await expect(guard.canActivate(context)).rejects.toThrow(RpcException);
  });

  it('should allow customer tokens when handler declares @AllowedUserTypes("employee", "customer")', async () => {
    mockReflector.getAllAndOverride.mockImplementation((key: string) => {
      if (key === ALLOWED_USER_TYPES_KEY) return ['employee', 'customer'];
      return undefined;
    });
    const payload = {
      sub: 'cust-1',
      cliente_id: '1001667532',
      user_type: 'customer',
    };
    mockJwtService.verifyAsync.mockResolvedValue(payload);

    const { context, request } = createContext('Bearer valid-customer-token');

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request['user']).toEqual(payload);
    expect(request['auth_token']).toBe('valid-customer-token');
  });

  it('should allow employee tokens by default without explicit @AllowedUserTypes metadata', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(undefined);
    const payload = {
      sub: 'emp-1',
      username: 'jdoe',
      user_type: 'employee',
    };
    mockJwtService.verifyAsync.mockResolvedValue(payload);

    const { context, request } = createContext('Bearer valid-employee-token');

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request['user']).toEqual(payload);
  });
});
