import type { Request } from 'express';

export type UserRole = 'doctor' | 'assistant';

export interface AuthenticatedUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
}

export interface RequestWithAuth extends Request {
  user?: AuthenticatedUser;
  sessionId?: string;
}
