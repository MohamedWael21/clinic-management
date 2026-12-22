import type { StaffUser } from '../../../types/common.types';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthUserResponse {
  user: StaffUser;
}
