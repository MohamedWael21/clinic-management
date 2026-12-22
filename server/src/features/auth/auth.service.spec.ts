import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { hash } from 'argon2';
import {
  hashSessionToken,
  signSessionToken,
} from '../../common/utils/cookies.js';
import { environment } from '../../config/environment.js';
import type { AuthRepository } from './auth.repository.js';
import { AuthService } from './auth.service.js';

function createMockRepo() {
  return {
    findUserByUsername: vi.fn(),
    createSession: vi.fn(),
    findSessionWithUserByTokenHash: vi.fn(),
    touchSession: vi.fn().mockResolvedValue(undefined),
    deleteSessionById: vi.fn().mockResolvedValue(undefined),
    deleteSessionsByUserId: vi.fn().mockResolvedValue(undefined),
    deleteExpiredSessions: vi.fn().mockResolvedValue(undefined),
    createAuditLog: vi.fn().mockResolvedValue(undefined),
  };
}

describe('AuthService', () => {
  it('logs in active users and stores only the hashed session token', async () => {
    const repo = createMockRepo();
    const passwordHash = await hash('strong-password-123');
    repo.findUserByUsername.mockResolvedValue({
      id: 'user-1',
      username: 'doctor',
      passwordHash,
      fullName: 'Dr. Sara',
      role: 'doctor',
      isActive: true,
    });
    repo.createSession.mockResolvedValue({ id: 'session-1' });

    const service = new AuthService(repo as unknown as AuthRepository);
    const result = await service.login(
      { username: 'doctor', password: 'strong-password-123' },
      { userAgent: 'Vitest', ipAddress: '127.0.0.1' },
    );

    expect(result.user).toEqual({
      id: 'user-1',
      username: 'doctor',
      fullName: 'Dr. Sara',
      role: 'doctor',
      isActive: true,
    });
    expect(result.signedSessionToken).toContain('.');

    const rawToken = result.signedSessionToken.split('.')[0];
    const savedCall = repo.createSession.mock.calls[0][0];
    expect(savedCall.tokenHash).toBe(hashSessionToken(rawToken));
    expect(savedCall.tokenHash).not.toBe(rawToken);
    expect(repo.createAuditLog).toHaveBeenCalledWith(
      'user-1',
      'auth.login',
      'session-1',
    );
  });

  it('rejects unknown username and wrong password with 401', async () => {
    const repo = createMockRepo();
    repo.findUserByUsername.mockResolvedValue(null);

    const service = new AuthService(repo as unknown as AuthRepository);

    await expect(
      service.login(
        { username: 'nobody', password: 'wrong-password' },
        { userAgent: null, ipAddress: null },
      ),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects deactivated users on login with 403 after password check', async () => {
    const repo = createMockRepo();
    repo.findUserByUsername.mockResolvedValue({
      id: 'user-2',
      username: 'mona',
      passwordHash: await hash('valid-password-123'),
      fullName: 'Mona',
      role: 'assistant',
      isActive: false,
    });

    const service = new AuthService(repo as unknown as AuthRepository);

    await expect(
      service.login(
        { username: 'mona', password: 'valid-password-123' },
        { userAgent: null, ipAddress: null },
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(repo.createSession).not.toHaveBeenCalled();
  });

  it('deletes expired sessions and rejects them with 401', async () => {
    const repo = createMockRepo();
    const rawToken = 'expired-raw-token-value';
    const signedCookie = signSessionToken(rawToken, environment.SESSION_SECRET);

    repo.findSessionWithUserByTokenHash.mockResolvedValue({
      id: 'session-old',
      expiresAt: new Date(Date.now() - 10_000),
      lastAccessedAt: new Date(Date.now() - 60_000),
      user: {
        id: 'user-1',
        username: 'doctor',
        fullName: 'Dr. Sara',
        role: 'doctor',
        isActive: true,
      },
    });

    const service = new AuthService(repo as unknown as AuthRepository);

    await expect(service.validateSessionCookie(signedCookie)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(repo.deleteSessionById).toHaveBeenCalledWith('session-old');
  });

  it('revokes all sessions when validating a deactivated user session', async () => {
    const repo = createMockRepo();
    const rawToken = 'deactivated-raw-token';
    const signedCookie = signSessionToken(rawToken, environment.SESSION_SECRET);

    repo.findSessionWithUserByTokenHash.mockResolvedValue({
      id: 'session-2',
      expiresAt: new Date(Date.now() + 60_000),
      lastAccessedAt: new Date(),
      user: {
        id: 'user-2',
        username: 'mona',
        fullName: 'Mona',
        role: 'assistant',
        isActive: false,
      },
    });

    const service = new AuthService(repo as unknown as AuthRepository);

    await expect(service.validateSessionCookie(signedCookie)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(repo.deleteSessionsByUserId).toHaveBeenCalledWith('user-2');
  });

  it('deletes session and logs audit event on logout', async () => {
    const repo = createMockRepo();
    const service = new AuthService(repo as unknown as AuthRepository);

    await service.logout('session-1', 'user-1');

    expect(repo.deleteSessionById).toHaveBeenCalledWith('session-1');
    expect(repo.createAuditLog).toHaveBeenCalledWith(
      'user-1',
      'auth.logout',
      'session-1',
    );
  });
});
