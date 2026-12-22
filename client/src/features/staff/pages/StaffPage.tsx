import { useMemo, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  SearchIcon,
  UserPlusIcon,
} from '../../../components/ui/Icons';
import { useAuth } from '../../auth/hooks/useAuth';
import type { StaffUser } from '../../../types/common.types';
import { CreateAssistantModal } from '../components/CreateAssistantModal';
import { EditAssistantModal } from '../components/EditAssistantModal';
import { StaffStatusDialog } from '../components/StaffStatusDialog';
import { StaffTable } from '../components/StaffTable';
import { useStaff } from '../hooks/useStaff';
import type { StaffStatusFilter } from '../types/staff.types';

const statusOptions: { value: StaffStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export function StaffPage() {
  const { user: currentUser, refreshUser } = useAuth();
  const {
    users,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    refresh,
    createAssistant,
    updateStaff,
  } = useStaff();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{
    user: StaffUser;
    mode: 'edit' | 'reset-password';
  } | null>(null);
  const [statusTarget, setStatusTarget] = useState<StaffUser | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const counts = useMemo(() => {
    const active = users.filter((item) => item.isActive).length;
    const inactive = users.length - active;
    return { total: users.length, active, inactive };
  }, [users]);

  function announce(message: string) {
    setFeedbackMessage(message);
    window.setTimeout(() => {
      setFeedbackMessage((current) => (current === message ? null : current));
    }, 4500);
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Manage clinic staff
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create assistant accounts, reset passwords, or revoke workstation access.
          </p>
        </div>

        <Button
          onClick={() => setCreateOpen(true)}
          leftIcon={<UserPlusIcon className="h-4 w-4" />}
        >
          New assistant
        </Button>
      </div>

      {/* Feedback banner */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-control border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircleIcon className="h-4 w-4 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircleIcon className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={refresh}>
            Retry
          </Button>
        </div>
      )}

      {/* Table Container */}
      <section
        className="overflow-hidden rounded-card border border-border bg-surface"
        style={{ boxShadow: 'var(--app-shadow-surface)' }}
      >
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-xs">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name or username"
              aria-label="Search staff accounts"
              className="h-9 w-full rounded-control border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
            <div
              role="group"
              aria-label="Filter by account status"
              className="inline-flex rounded-control border border-border bg-surface-muted/70 p-0.5"
            >
              {statusOptions.map((option) => {
                const isSelected = statusFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setStatusFilter(option.value)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer rounded-[6px] px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-surface text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <span className="tabular-nums text-xs text-muted-foreground">
              {counts.total} shown ({counts.active} active, {counts.inactive} inactive)
            </span>
          </div>
        </div>

        <StaffTable
          users={users}
          currentUserId={currentUser.id}
          isLoading={isLoading}
          onEdit={(target) => setEditingTarget({ user: target, mode: 'edit' })}
          onResetPassword={(target) =>
            setEditingTarget({ user: target, mode: 'reset-password' })
          }
          onToggleStatus={(target) => setStatusTarget(target)}
        />
      </section>

      <CreateAssistantModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={async (payload) => {
          const created = await createAssistant(payload);
          announce(`Created assistant account "${created.username}".`);
          return created;
        }}
      />

      <EditAssistantModal
        user={editingTarget?.user ?? null}
        mode={editingTarget?.mode ?? 'edit'}
        onClose={() => setEditingTarget(null)}
        onSave={async (id, payload) => {
          const updated = await updateStaff(id, payload);
          if (id === currentUser.id) {
            await refreshUser();
          }
          announce(
            payload.password
              ? `Password updated for "${updated.username}". Active sessions were signed out.`
              : `Updated profile for "${updated.fullName}".`,
          );
          return updated;
        }}
      />

      <StaffStatusDialog
        user={statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={async (target, nextIsActive) => {
          const updated = await updateStaff(target.id, {
            isActive: nextIsActive,
          });
          announce(
            nextIsActive
              ? `Reactivated "${updated.username}".`
              : `Deactivated "${updated.username}" and signed out active sessions.`,
          );
          return updated;
        }}
      />
    </div>
  );
}
