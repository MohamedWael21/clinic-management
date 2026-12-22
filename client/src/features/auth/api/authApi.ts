import { apiRequest } from '../../../lib/api';
import type { AuthUserResponse, LoginCredentials } from '../types/auth.types';

export function getCurrentUser(): Promise<AuthUserResponse> {
  return apiRequest<AuthUserResponse>('/auth/me', {
    method: 'GET',
    skipUnauthorizedHandler: true,
  });
}

export function loginRequest(
  credentials: LoginCredentials,
): Promise<AuthUserResponse> {
  return apiRequest<AuthUserResponse>('/auth/login', {
    method: 'POST',
    body: credentials,
    skipUnauthorizedHandler: true,
  });
}

export function logoutRequest(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/auth/logout', {
    method: 'POST',
    skipUnauthorizedHandler: true,
  });
}
