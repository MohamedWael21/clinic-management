import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import type {
  AuthenticatedUser,
  RequestWithAuth,
} from '../../common/types/auth.types.js';
import {
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from '../../common/utils/cookies.js';
import { environment } from '../../config/environment.js';
import { loginSchema, type LoginInput } from './auth.schemas.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
    @Req() request: RequestWithAuth,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: AuthenticatedUser }> {
    const userAgentHeader = request.headers['user-agent'];
    const result = await this.authService.login(body, {
      userAgent: typeof userAgentHeader === 'string' ? userAgentHeader : null,
      ipAddress: request.ip ?? null,
    });

    response.cookie(
      SESSION_COOKIE_NAME,
      result.signedSessionToken,
      getSessionCookieOptions(result.maxAgeMs, environment.COOKIE_SECURE),
    );

    return { user: result.user };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() request: RequestWithAuth,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string }> {
    await this.authService.logout(request.sessionId, request.user?.id);
    response.clearCookie(
      SESSION_COOKIE_NAME,
      getClearSessionCookieOptions(environment.COOKIE_SECURE),
    );
    return { message: 'Signed out' };
  }

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): { user: AuthenticatedUser } {
    return { user };
  }
}
