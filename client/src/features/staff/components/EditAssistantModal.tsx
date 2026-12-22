import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { AlertCircleIcon } from '../../../components/ui/Icons';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { ApiError } from '../../../lib/api';
import type { StaffUser } from '../../../types/common.types';
import type { UpdateStaffPayload } from '../types/staff.types';

interface EditAssistantModalProps {
  user: StaffUser | null;
  mode: 'edit' | 'reset-password';
  onClose: () => void;
  onSave: (id: string, payload: UpdateStaffPayload) => Promise<unknown>;
}

export function EditAssistantModal({
  user,
  mode,
  onClose,
  onSave,
}: EditAssistantModalProps) {
  const isPasswordMode = mode === 'reset-password';

  return (
    <Modal
      isOpen={user !== null}
      onClose={onClose}
      title={isPasswordMode ? 'Reset password' : 'Edit staff profile'}
      description={
        user
          ? isPasswordMode
            ? `Set a new password for ${user.username}. All active sessions for this user will be signed out.`
            : `Update profile details for ${user.username}. Roles cannot be changed.`
          : undefined
      }
    >
      {user && (
        <EditAssistantForm
          key={`${user.id}-${mode}`}
          user={user}
          mode={mode}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

interface EditAssistantFormProps {
  user: StaffUser;
  mode: 'edit' | 'reset-password';
  onClose: () => void;
  onSave: (id: string, payload: UpdateStaffPayload) => Promise<unknown>;
}

function EditAssistantForm({
  user,
  mode,
  onClose,
  onSave,
}: EditAssistantFormProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isPasswordMode = mode === 'reset-password';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError(null);
    const errors: Record<string, string> = {};
    const payload: UpdateStaffPayload = {};

    if (!isPasswordMode) {
      const trimmedName = fullName.trim();
      if (trimmedName.length < 2) {
        errors.fullName = 'Enter at least 2 characters.';
      } else if (trimmedName !== user.fullName) {
        payload.fullName = trimmedName;
      }
    }

    if (isPasswordMode || password.length > 0 || confirmPassword.length > 0) {
      if (password.length < 8) {
        errors.password = 'New password must be at least 8 characters.';
      }
      if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.';
      }
      if (!errors.password && !errors.confirmPassword) {
        payload.password = password;
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    if (payload.fullName === undefined && payload.password === undefined) {
      onClose();
      return;
    }

    setIsSubmitting(true);

    try {
      await onSave(user.id, payload);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Could not save changes. Try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-control border border-danger-border bg-danger-soft px-3 py-2.5 text-sm text-danger"
          >
            <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {!isPasswordMode && (
          <Input
            label="Full name"
            name="fullName"
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value);
              if (fieldErrors.fullName) {
                setFieldErrors((prev) => ({ ...prev, fullName: '' }));
              }
            }}
            error={fieldErrors.fullName}
            disabled={isSubmitting}
            required
          />
        )}

        <Input
          label={isPasswordMode ? 'New password' : 'New password (optional)'}
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={
            isPasswordMode
              ? 'At least 8 characters'
              : 'Leave blank to keep current password'
          }
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: '' }));
            }
          }}
          error={fieldErrors.password}
          disabled={isSubmitting}
          required={isPasswordMode}
        />

        {(isPasswordMode || password.length > 0 || confirmPassword.length > 0) && (
          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }
            }}
            error={fieldErrors.confirmPassword}
            disabled={isSubmitting}
            required
          />
        )}

        <div className="mt-2 flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            loadingText="Saving..."
          >
            {isPasswordMode ? 'Reset password' : 'Save changes'}
          </Button>
        </div>
    </form>
  );
}
