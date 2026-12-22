import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import type { RequestWithAuth } from '../types/auth.types.js';
import {
  parseCookieHeader,
  SESSION_COOKIE_NAME,
} from '../utils/cookies.js';
import { AuthService } from '../../features/auth/auth.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const cookies = parseCookieHeader(request.headers.cookie);
    const session = await this.authService.validateSessionCookie(
      cookies[SESSION_COOKIE_NAME],
    );

    request.user = session.user;
    request.sessionId = session.sessionId;
    return true;
  }
}
