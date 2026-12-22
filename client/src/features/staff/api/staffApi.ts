import { apiRequest } from '../../../lib/api';
import type {
  CreateAssistantPayload,
  ListStaffParams,
  StaffListResponse,
  StaffSingleResponse,
  UpdateStaffPayload,
} from '../types/staff.types';

export function listStaff(
  params: ListStaffParams = {},
): Promise<StaffListResponse> {
  const searchParams = new URLSearchParams();

  if (params.q && params.q.trim().length > 0) {
    searchParams.set('q', params.q.trim());
  }
  if (params.status && params.status !== 'all') {
    searchParams.set('status', params.status);
  }
  if (params.role && params.role !== 'all') {
    searchParams.set('role', params.role);
  }

  const queryString = searchParams.toString();
  const path = queryString ? `/users?${queryString}` : '/users';

  return apiRequest<StaffListResponse>(path, { method: 'GET' });
}

export function createAssistant(
  payload: CreateAssistantPayload,
): Promise<StaffSingleResponse> {
  return apiRequest<StaffSingleResponse>('/users', {
    method: 'POST',
    body: payload,
  });
}

export function updateStaff(
  id: string,
  payload: UpdateStaffPayload,
): Promise<StaffSingleResponse> {
  return apiRequest<StaffSingleResponse>(`/users/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}
