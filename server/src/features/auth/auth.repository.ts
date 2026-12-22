import { Injectable } from '@nestjs/common';
import type { UserRole } from '../../common/types/auth.types.js';
import { PrismaService } from '../../prisma/prisma.module.js';

export interface LoginUserRecord {
  id: string;
  username: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
}

export interface SessionWithUserRecord {
  id: string;
  expiresAt: Date;
  lastAccessedAt: Date;
  user: {
    id: string;
    username: string;
    fullName: string;
    role: UserRole;
    isActive: boolean;
  } | null;
}

export interface CreateSessionRecordInput {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  userAgent: string | null;
  ipAddress: string | null;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByUsername(username: string): Promise<LoginUserRecord | null> {
    return this.prisma.client.orm.public.User.where((u) =>
      u.username.eq(username),
    )
      .select('id', 'username', 'passwordHash', 'fullName', 'role', 'isActive')
      .first();
  }

  async createSession(input: CreateSessionRecordInput): Promise<{ id: string }> {
    return this.prisma.client.orm.public.Session.select('id').create({
      tokenHash: input.tokenHash,
      userId: input.userId,
      expiresAt: input.expiresAt,
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });
  }

  async findSessionWithUserByTokenHash(
    tokenHash: string,
  ): Promise<SessionWithUserRecord | null> {
    return this.prisma.client.orm.public.Session.where((s) =>
      s.tokenHash.eq(tokenHash),
    )
      .select('id', 'expiresAt', 'lastAccessedAt')
      .include('user', (u) =>
        u.select('id', 'username', 'fullName', 'role', 'isActive'),
      )
      .first();
  }

  async touchSession(sessionId: string, lastAccessedAt: Date): Promise<void> {
    await this.prisma.client.orm.public.Session.where({ id: sessionId }).update({
      lastAccessedAt,
    });
  }

  async deleteSessionById(sessionId: string): Promise<void> {
    await this.prisma.client.orm.public.Session.where({ id: sessionId }).delete();
  }

  async deleteSessionsByUserId(userId: string): Promise<void> {
    await this.prisma.client.orm.public.Session.where((s) =>
      s.userId.eq(userId),
    ).deleteAll();
  }

  async deleteExpiredSessions(now: Date): Promise<void> {
    await this.prisma.client.orm.public.Session.where((s) =>
      s.expiresAt.lte(now),
    ).deleteAll();
  }

  async createAuditLog(
    userId: string,
    action: string,
    entityId: string,
  ): Promise<void> {
    await this.prisma.client.orm.public.AuditLog.create({
      userId,
      action,
      entityType: 'auth',
      entityId,
    });
  }
}
