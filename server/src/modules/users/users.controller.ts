import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthenticatedUser } from '../../common/types/auth.types.js';
import type { StaffUserResponse } from './users.repository.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamSchema,
  type CreateUserInput,
  type ListUsersQuery,
  type UpdateUserInput,
} from './users.schemas.js';
import { UsersService } from './users.service.js';

@Controller('users')
@Roles('doctor')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async list(
    @Query({ schema: listUsersQuerySchema }) query: ListUsersQuery,
  ): Promise<{ users: StaffUserResponse[] }> {
    const users = await this.usersService.listUsers(query);
    return { users };
  }

  @Post()
  async create(
    @Body({ schema: createUserSchema }) body: CreateUserInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<{ user: StaffUserResponse }> {
    const user = await this.usersService.createAssistant(body, actor);
    return { user };
  }

  @Patch(':id')
  async update(
    @Param('id', { schema: userIdParamSchema }) id: string,
    @Body({ schema: updateUserSchema }) body: UpdateUserInput,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<{ user: StaffUserResponse }> {
    const user = await this.usersService.updateStaffAccount(id, body, actor);
    return { user };
  }
}
