import { createContext } from 'react';
import type { StaffUser } from '../../../types/common.types';
import type { LoginCredentials } from '../types/auth.types';

export interface AuthContextValue {
  user: StaffUser | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<StaffUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
