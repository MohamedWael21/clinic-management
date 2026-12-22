import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from 'argon2';
import { environment } from '../../config/environment.js';
import type { AuthenticatedUser } from '../../common/types/auth.types.js';
import {
  generateSessionToken,
  hashSessionToken,
  signSessionToken,
  verifySignedSessionToken,
} from '../../common/utils/cookies.js';
import { AuthRepository } from './auth.repository.js';
import type { LoginInput } from './auth.schemas.js';

const SESSION_TOUCH_INTERVAL_MS = 5 * 60 * 1000;
const MS_PER_HOUR = 60 * 60 * 1000;

export interface SessionMetadata {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface LoginResult {
  user: AuthenticatedUser;
  signedSessionToken: string;
  maxAgeMs: number;
}

export interface ValidatedSession {
  sessionId: string;
  user: AuthenticatedUser;
}

@Injectable()
export class AuthService {
  private dummyHashPromise: Promise<string> | null = null;

  constructor(private readonly authRepository: AuthRepository) {}

  private getDummyHash(): Promise<string> {
    if (!this.dummyHashPromise) {
      this.dummyHashPromise = hash('clinic-timing-equalization-placeholder');
    }
    return this.dummyHashPromise;
  }

  async login(
    input: LoginInput,
    metadata: SessionMetadata,
  ): Promise<LoginResult> {
    const normalizedUsername = input.username.trim();
    const user = await this.authRepository.findUserByUsername(normalizedUsername);

    const passwordHashToCheck =
      user?.passwordHash ?? (await this.getDummyHash());
    let passwordMatches = false;

    try {
      passwordMatches = await verify(passwordHashToCheck, input.password);
    } catch {
      passwordMatches = false;
    }

    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid username or password.');
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        'This account is deactivated. Contact the doctor to reactivate it.',
      );
    }

    const now = new Date();
    const maxAgeMs = environment.SESSION_TTL_HOURS * MS_PER_HOUR;
    const expiresAt = new Date(now.getTime() + maxAgeMs);
    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);

    const session = await this.authRepository.createSession({
      tokenHash,
      userId: user.id,
      expiresAt,
      userAgent: metadata.userAgent?.slice(0, 255) ?? null,
      ipAddress: metadata.ipAddress?.slice(0, 64) ?? null,
    });

    await this.authRepository.createAuditLog(user.id, 'auth.login', session.id);

    // Best-effort cleanup of expired sessions without blocking sign-in.
    void this.authRepository.deleteExpiredSessions(now).catch(() => undefined);

    return {
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
      },
      signedSessionToken: signSessionToken(rawToken, environment.SESSION_SECRET),
      maxAgeMs,
    };
  }

  async validateSessionCookie(
    signedCookieValue: string | undefined,
  ): Promise<ValidatedSession> {
    if (!signedCookieValue) {
      throw new UnauthorizedException('Authentication required.');
    }

    const rawToken = verifySignedSessionToken(
      signedCookieValue,
      environment.SESSION_SECRET,
    );

    if (!rawToken) {
      throw new UnauthorizedException('Invalid or tampered session.');
    }

    const tokenHash = hashSessionToken(rawToken);
    const session =
      await this.authRepository.findSessionWithUserByTokenHash(tokenHash);

    if (!session) {
      throw new UnauthorizedException('Session has expired. Please sign in again.');
    }

    const now = new Date();

    if (session.expiresAt.getTime() <= now.getTime()) {
      await this.authRepository.deleteSessionById(session.id);
      throw new UnauthorizedException('Session has expired. Please sign in again.');
    }

    if (!session.user) {
      await this.authRepository.deleteSessionById(session.id);
      throw new UnauthorizedException('Account no longer exists.');
    }

    if (!session.user.isActive) {
      await this.authRepository.deleteSessionsByUserId(session.user.id);
      throw new UnauthorizedException(
        'This account has been deactivated. Please contact the doctor.',
      );
    }

    if (now.getTime() - session.lastAccessedAt.getTime() >= SESSION_TOUCH_INTERVAL_MS) {
      void this.authRepository.touchSession(session.id, now).catch(() => undefined);
    }

    return {
      sessionId: session.id,
      user: session.user,
    };
  }

  async logout(sessionId: string | undefined, userId: string | undefined): Promise<void> {
    if (!sessionId) {
      return;
    }

    await this.authRepository.deleteSessionById(sessionId);

    if (userId) {
      await this.authRepository.createAuditLog(userId, 'auth.logout', sessionId);
    }
  }
}
