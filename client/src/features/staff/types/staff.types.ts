import type { StaffUser, UserRole } from '../../../types/common.types';

export type StaffStatusFilter = 'all' | 'active' | 'inactive';
export type StaffRoleFilter = 'all' | UserRole;

export interface ListStaffParams {
  q?: string;
  status?: StaffStatusFilter;
  role?: StaffRoleFilter;
}

export interface CreateAssistantPayload {
  username: string;
  fullName: string;
  password: string;
}

export interface UpdateStaffPayload {
  fullName?: string;
  password?: string;
  isActive?: boolean;
}

export interface StaffListResponse {
  users: StaffUser[];
}

export interface StaffSingleResponse {
  user: StaffUser;
}
