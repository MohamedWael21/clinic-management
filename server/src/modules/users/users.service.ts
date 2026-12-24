import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'argon2';
import type { AuthenticatedUser } from '../../common/types/auth.types.js';
import { isUniqueViolation } from '../../common/utils/postgres-errors.js';
import {
  UsersRepository,
  type StaffUserResponse,
} from './users.repository.js';
import type {
  CreateUserInput,
  ListUsersQuery,
  UpdateUserInput,
} from './users.schemas.js';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  listUsers(query: ListUsersQuery): Promise<StaffUserResponse[]> {
    return this.usersRepository.listUsers(query);
  }

  async createAssistant(
    input: CreateUserInput,
    actor: AuthenticatedUser,
  ): Promise<StaffUserResponse> {
    const passwordHash = await hash(input.password);

    try {
      return await this.usersRepository.createAssistant({
        username: input.username,
        fullName: input.fullName,
        passwordHash,
        actorUserId: actor.id,
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'A staff account with this username already exists.',
        );
      }
      throw error;
    }
  }

  async updateStaffAccount(
    targetUserId: string,
    input: UpdateUserInput,
    actor: AuthenticatedUser,
  ): Promise<StaffUserResponse> {
    const target = await this.usersRepository.findById(targetUserId);

    if (!target) {
      throw new NotFoundException('Staff account not found.');
    }

    const isSelf = target.id === actor.id;

    if (isSelf && input.isActive === false) {
      throw new BadRequestException('You cannot deactivate your own account.');
    }

    if (target.role !== 'assistant' && !isSelf) {
      throw new ForbiddenException(
        'Only assistant accounts can be modified from staff management.',
      );
    }

    if (target.role !== 'assistant' && input.isActive !== undefined) {
      throw new BadRequestException(
        'Doctor accounts cannot be deactivated or changed here.',
      );
    }

    const passwordHash =
      input.password !== undefined ? await hash(input.password) : undefined;

    const auditActions: string[] = [];

    if (input.fullName !== undefined && input.fullName !== target.fullName) {
      auditActions.push('user.updated');
    }

    if (input.password !== undefined) {
      auditActions.push('user.password_reset');
    }

    if (input.isActive !== undefined && input.isActive !== target.isActive) {
      auditActions.push(
        input.isActive ? 'user.activated' : 'user.deactivated',
      );
    }

    if (auditActions.length === 0) {
      return target;
    }

    const revokeSessions =
      input.password !== undefined || input.isActive === false;

    const updated = await this.usersRepository.updateStaffAccount({
      targetUserId,
      actorUserId: actor.id,
      fullName: input.fullName,
      passwordHash,
      isActive: input.isActive,
      revokeSessions,
      auditActions,
    });

    if (!updated) {
      throw new NotFoundException('Staff account not found.');
    }

    return updated;
  }
}
