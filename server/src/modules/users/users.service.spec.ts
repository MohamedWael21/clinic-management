import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../common/types/auth.types.js';
import type { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

const doctorActor: AuthenticatedUser = {
  id: 'doc-1',
  username: 'doctor',
  fullName: 'Dr. Sara',
  role: 'doctor',
  isActive: true,
};

function createMockRepo() {
  return {
    listUsers: vi.fn(),
    findById: vi.fn(),
    createAssistant: vi.fn(),
    updateStaffAccount: vi.fn(),
  };
}

describe('UsersService', () => {
  it('maps PostgreSQL unique violations (23505) to 409 Conflict', async () => {
    const repo = createMockRepo();
    repo.createAssistant.mockRejectedValue({
      cause: { code: '23505' },
    });
    const service = new UsersService(repo as unknown as UsersRepository);

    await expect(
      service.createAssistant(
        {
          username: 'mona',
          fullName: 'Mona Hassan',
          password: 'password-123',
        },
        doctorActor,
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('prevents a doctor from deactivating their own account', async () => {
    const repo = createMockRepo();
    repo.findById.mockResolvedValue({
      ...doctorActor,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const service = new UsersService(repo as unknown as UsersRepository);

    await expect(
      service.updateStaffAccount('doc-1', { isActive: false }, doctorActor),
    ).rejects.toThrow(BadRequestException);
    expect(repo.updateStaffAccount).not.toHaveBeenCalled();
  });

  it('blocks modifying another doctor account', async () => {
    const repo = createMockRepo();
    repo.findById.mockResolvedValue({
      id: 'doc-2',
      username: 'other.doc',
      fullName: 'Dr. Karim',
      role: 'doctor',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const service = new UsersService(repo as unknown as UsersRepository);

    await expect(
      service.updateStaffAccount('doc-2', { isActive: false }, doctorActor),
    ).rejects.toThrow(ForbiddenException);
  });

  it('revokes sessions and records audit action when deactivating an assistant', async () => {
    const repo = createMockRepo();
    repo.findById.mockResolvedValue({
      id: 'asst-1',
      username: 'mona',
      fullName: 'Mona Hassan',
      role: 'assistant',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repo.updateStaffAccount.mockResolvedValue({
      id: 'asst-1',
      username: 'mona',
      fullName: 'Mona Hassan',
      role: 'assistant',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const service = new UsersService(repo as unknown as UsersRepository);

    const updated = await service.updateStaffAccount(
      'asst-1',
      { isActive: false },
      doctorActor,
    );

    expect(updated.isActive).toBe(false);
    expect(repo.updateStaffAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        targetUserId: 'asst-1',
        actorUserId: 'doc-1',
        isActive: false,
        revokeSessions: true,
        auditActions: ['user.deactivated'],
      }),
    );
  });

  it('revokes sessions and records audit action when resetting password', async () => {
    const repo = createMockRepo();
    repo.findById.mockResolvedValue({
      id: 'asst-1',
      username: 'mona',
      fullName: 'Mona Hassan',
      role: 'assistant',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repo.updateStaffAccount.mockResolvedValue({
      id: 'asst-1',
      username: 'mona',
      fullName: 'Mona Hassan',
      role: 'assistant',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const service = new UsersService(repo as unknown as UsersRepository);

    await service.updateStaffAccount(
      'asst-1',
      { password: 'new-strong-password' },
      doctorActor,
    );

    expect(repo.updateStaffAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        revokeSessions: true,
        auditActions: ['user.password_reset'],
        passwordHash: expect.any(String),
      }),
    );
  });
});
