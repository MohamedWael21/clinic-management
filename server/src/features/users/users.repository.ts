import { Injectable } from '@nestjs/common';
import { or } from '@prisma/orm-postgres/orm-client';
import type { UserRole } from '../../common/types/auth.types.js';
import { PrismaService } from '../../prisma/prisma.module.js';
import type { ListUsersQuery } from './users.schemas.js';

export interface StaffUserResponse {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAssistantRecordInput {
  username: string;
  fullName: string;
  passwordHash: string;
  actorUserId: string;
}

export interface UpdateStaffRecordInput {
  targetUserId: string;
  actorUserId: string;
  fullName?: string;
  passwordHash?: string;
  isActive?: boolean;
  revokeSessions: boolean;
  auditActions: string[];
}

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listUsers(query: ListUsersQuery): Promise<StaffUserResponse[]> {
    let collection = this.prisma.client.orm.public.User.select(
      'id',
      'username',
      'fullName',
      'role',
      'isActive',
      'createdAt',
      'updatedAt',
    );

    if (query.status === 'active') {
      collection = collection.where((u) => u.isActive.eq(true));
    } else if (query.status === 'inactive') {
      collection = collection.where((u) => u.isActive.eq(false));
    }

    if (query.role !== 'all') {
      collection = collection.where((u) => u.role.eq(query.role as UserRole));
    }

    if (query.q && query.q.length > 0) {
      const pattern = `%${query.q.replace(/[\\%_]/g, '\\$&')}%`;
      collection = collection.where((u) =>
        or(u.fullName.ilike(pattern), u.username.ilike(pattern)),
      );
    }

    return collection
      .orderBy([(u) => u.role.asc(), (u) => u.createdAt.desc()])
      .all();
  }

  async findById(id: string): Promise<StaffUserResponse | null> {
    return this.prisma.client.orm.public.User.where({ id })
      .select(
        'id',
        'username',
        'fullName',
        'role',
        'isActive',
        'createdAt',
        'updatedAt',
      )
      .first();
  }

  async createAssistant(
    input: CreateAssistantRecordInput,
  ): Promise<StaffUserResponse> {
    return this.prisma.client.transaction(async (tx) => {
      const created = await tx.orm.public.User.select(
        'id',
        'username',
        'fullName',
        'role',
        'isActive',
        'createdAt',
        'updatedAt',
      ).create({
        username: input.username,
        fullName: input.fullName,
        passwordHash: input.passwordHash,
        role: 'assistant',
        isActive: true,
      });

      await tx.orm.public.AuditLog.create({
        userId: input.actorUserId,
        action: 'user.created',
        entityType: 'user',
        entityId: created.id,
      });

      return created;
    });
  }

  async updateStaffAccount(
    input: UpdateStaffRecordInput,
  ): Promise<StaffUserResponse | null> {
    return this.prisma.client.transaction(async (tx) => {
      const patch: {
        fullName?: string;
        passwordHash?: string;
        isActive?: boolean;
      } = {};

      if (input.fullName !== undefined) {
        patch.fullName = input.fullName;
      }
      if (input.passwordHash !== undefined) {
        patch.passwordHash = input.passwordHash;
      }
      if (input.isActive !== undefined) {
        patch.isActive = input.isActive;
      }

      const updated = await tx.orm.public.User.where({ id: input.targetUserId })
        .select(
          'id',
          'username',
          'fullName',
          'role',
          'isActive',
          'createdAt',
          'updatedAt',
        )
        .update(patch);

      if (!updated) {
        return null;
      }

      if (input.revokeSessions) {
        await tx.orm.public.Session.where((s) =>
          s.userId.eq(input.targetUserId),
        ).deleteAll();
      }

      for (const action of input.auditActions) {
        await tx.orm.public.AuditLog.create({
          userId: input.actorUserId,
          action,
          entityType: 'user',
          entityId: updated.id,
        });
      }

      return updated;
    });
  }
}
