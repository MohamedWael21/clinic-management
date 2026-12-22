export type UserRole = 'doctor' | 'assistant';

export interface StaffUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HealthResponse {
  status: 'ok';
  database: 'connected';
}
