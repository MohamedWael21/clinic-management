import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { KeyIcon, PencilIcon, SpinnerIcon, UsersIcon } from '../../../components/ui/Icons';
import { formatShortDate, getInitials } from '../../../lib/formatters';
import type { StaffUser } from '../../../types/common.types';

interface StaffTableProps {
  users: StaffUser[];
  currentUserId: string;
  isLoading: boolean;
  onEdit: (user: StaffUser) => void;
  onResetPassword: (user: StaffUser) => void;
  onToggleStatus: (user: StaffUser) => void;
}

export function StaffTable({
  users,
  currentUserId,
  isLoading,
  onEdit,
  onResetPassword,
  onToggleStatus,
}: StaffTableProps) {
  if (isLoading && users.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-muted-foreground">
        <SpinnerIcon className="h-5 w-5 text-primary" />
        <span>Loading staff accounts...</span>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
          <UsersIcon className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-foreground">
          No staff accounts found
        </h3>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Try clearing your search or filters, or create a new assistant account.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
            <th scope="col" className="px-5 py-3">
              Staff member
            </th>
            <th scope="col" className="px-5 py-3">
              Username
            </th>
            <th scope="col" className="px-5 py-3">
              Role
            </th>
            <th scope="col" className="px-5 py-3">
              Status
            </th>
            <th scope="col" className="px-5 py-3">
              Created
            </th>
            <th scope="col" className="px-5 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {users.map((member) => {
            const isSelf = member.id === currentUserId;
            const isAssistant = member.role === 'assistant';

            return (
              <tr
                key={member.id}
                className="transition-colors duration-100 hover:bg-surface-hover"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        member.isActive
                          ? 'bg-primary-soft text-primary'
                          : 'bg-surface-muted text-muted-foreground'
                      }`}
                    >
                      {getInitials(member.fullName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium text-foreground">
                          {member.fullName}
                        </span>
                        {isSelf && (
                          <span className="text-xs text-muted-foreground">
                            (You)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-3.5 text-muted-foreground">
                  {member.username}
                </td>

                <td className="px-5 py-3.5">
                  <Badge tone={member.role === 'doctor' ? 'primary' : 'neutral'}>
                    {member.role === 'doctor' ? 'Doctor' : 'Assistant'}
                  </Badge>
                </td>

                <td className="px-5 py-3.5">
                  <Badge
                    tone={member.isActive ? 'success' : 'danger'}
                    dot
                  >
                    {member.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>

                <td className="tabular-nums px-5 py-3.5 text-muted-foreground">
                  {formatShortDate(member.createdAt)}
                </td>

                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    {(isAssistant || isSelf) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(member)}
                        leftIcon={<PencilIcon className="h-3.5 w-3.5" />}
                        aria-label={`Edit ${member.fullName}`}
                      >
                        Edit
                      </Button>
                    )}

                    {(isAssistant || isSelf) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onResetPassword(member)}
                        leftIcon={<KeyIcon className="h-3.5 w-3.5" />}
                        aria-label={`Reset password for ${member.fullName}`}
                      >
                        Password
                      </Button>
                    )}

                    {isAssistant && !isSelf && (
                      <Button
                        variant={member.isActive ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => onToggleStatus(member)}
                        className={
                          member.isActive
                            ? 'hover:border-danger-border hover:bg-danger-soft hover:text-danger'
                            : ''
                        }
                      >
                        {member.isActive ? 'Deactivate' : 'Reactivate'}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
