import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../../lib/api';
import type { StaffUser } from '../../../types/common.types';
import { createAssistant, listStaff, updateStaff } from '../api/staffApi';
import type {
  CreateAssistantPayload,
  StaffStatusFilter,
  UpdateStaffPayload,
} from '../types/staff.types';

export function useStaff() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StaffStatusFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(
    async (query: string, status: StaffStatusFilter) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await listStaff({ q: query, status });
        setUsers(response.users);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Unable to load staff accounts. Check server connectivity.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUsers(searchQuery, statusFilter);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [loadUsers, searchQuery, statusFilter]);

  const handleCreate = useCallback(
    async (payload: CreateAssistantPayload) => {
      const response = await createAssistant(payload);
      await loadUsers(searchQuery, statusFilter);
      return response.user;
    },
    [loadUsers, searchQuery, statusFilter],
  );

  const handleUpdate = useCallback(
    async (id: string, payload: UpdateStaffPayload) => {
      const response = await updateStaff(id, payload);
      await loadUsers(searchQuery, statusFilter);
      return response.user;
    },
    [loadUsers, searchQuery, statusFilter],
  );

  const refresh = useCallback(() => {
    void loadUsers(searchQuery, statusFilter);
  }, [loadUsers, searchQuery, statusFilter]);

  return {
    users,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    refresh,
    createAssistant: handleCreate,
    updateStaff: handleUpdate,
  };
}
