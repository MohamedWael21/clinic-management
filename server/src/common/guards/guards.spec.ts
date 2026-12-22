import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { RequestWithAuth } from '../types/auth.types.js';
import type { AuthService } from '../../features/auth/auth.service.js';
import { AuthGuard } from './auth.guard.js';
import { RolesGuard } from './roles.guard.js';

function createContext(request: RequestWithAuth): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('AuthGuard and RolesGuard', () => {
  it('allows @Public routes without validating session cookie', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(true),
    } as unknown as Reflector;
    const validateSessionCookie = vi.fn();
    const authGuard = new AuthGuard(reflector, {
      validateSessionCookie,
    } as unknown as AuthService);

    const allowed = await authGuard.canActivate(
      createContext({ headers: {} } as RequestWithAuth),
    );

    expect(allowed).toBe(true);
    expect(validateSessionCookie).not.toHaveBeenCalled();
  });

  it('attaches authenticated user and sessionId on valid session', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(false),
    } as unknown as Reflector;
    const user = {
      id: 'u-1',
      username: 'doctor',
      fullName: 'Dr. Sara',
      role: 'doctor' as const,
      isActive: true,
    };
    const validateSessionCookie = vi
      .fn()
      .mockResolvedValue({ sessionId: 's-1', user });
    const authGuard = new AuthGuard(reflector, {
      validateSessionCookie,
    } as unknown as AuthService);
    const request = {
      headers: { cookie: 'clinic_session=signed-token' },
    } as RequestWithAuth;

    const allowed = await authGuard.canActivate(createContext(request));

    expect(allowed).toBe(true);
    expect(validateSessionCookie).toHaveBeenCalledWith('signed-token');
    expect(request.user).toEqual(user);
    expect(request.sessionId).toBe('s-1');
  });

  it('rejects assistants on doctor-only routes with 403 Forbidden', () => {
    const reflector = {
      getAllAndOverride: vi
        .fn()
        .mockReturnValueOnce(false) // isPublic
        .mockReturnValueOnce(['doctor']), // roles
    } as unknown as Reflector;
    const rolesGuard = new RolesGuard(reflector);
    const request = {
      headers: {},
      user: {
        id: 'u-2',
        username: 'assistant',
        fullName: 'Mona',
        role: 'assistant',
        isActive: true,
      },
    } as RequestWithAuth;

    expect(() => rolesGuard.canActivate(createContext(request))).toThrow(
      ForbiddenException,
    );
  });

  it('allows doctors on doctor-only routes and rejects missing users with 401', () => {
    const doctorReflector = {
      getAllAndOverride: vi
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['doctor']),
    } as unknown as Reflector;
    const doctorGuard = new RolesGuard(doctorReflector);
    const doctorRequest = {
      headers: {},
      user: {
        id: 'u-1',
        username: 'doctor',
        fullName: 'Dr. Sara',
        role: 'doctor',
        isActive: true,
      },
    } as RequestWithAuth;

    expect(doctorGuard.canActivate(createContext(doctorRequest))).toBe(true);

    const anonReflector = {
      getAllAndOverride: vi
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['doctor']),
    } as unknown as Reflector;
    const anonGuard = new RolesGuard(anonReflector);

    expect(() =>
      anonGuard.canActivate(createContext({ headers: {} } as RequestWithAuth)),
    ).toThrow(UnauthorizedException);
  });
});
