import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { AlertCircleIcon } from '../../../components/ui/Icons';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { ApiError } from '../../../lib/api';
import type { CreateAssistantPayload } from '../types/staff.types';

interface CreateAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: CreateAssistantPayload) => Promise<unknown>;
}

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

export function CreateAssistantModal({
  isOpen,
  onClose,
  onCreate,
}: CreateAssistantModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create assistant account"
      description="New accounts receive the Assistant role and can sign in immediately on any clinic PC."
    >
      {isOpen && <CreateAssistantForm onClose={onClose} onCreate={onCreate} />}
    </Modal>
  );
}

function CreateAssistantForm({
  onClose,
  onCreate,
}: Pick<CreateAssistantModalProps, 'onClose' | 'onCreate'>) {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = fullName.trim();
    const normalizedUsername = username.trim().toLowerCase();
    const errors: Record<string, string> = {};

    if (trimmedName.length < 2) {
      errors.fullName = 'Enter at least 2 characters.';
    }

    if (normalizedUsername.length < 3) {
      errors.username = 'Username must be at least 3 characters.';
    } else if (!USERNAME_PATTERN.test(normalizedUsername)) {
      errors.username =
        'Use only lowercase letters, numbers, dots, underscores, or hyphens.';
    }

    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onCreate({
        fullName: trimmedName,
        username: normalizedUsername,
        password,
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Could not create the assistant account. Try again.');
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

        <Input
          label="Full name"
          name="fullName"
          placeholder="e.g. Mona Hassan"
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

        <Input
          label="Username"
          name="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="e.g. mona.frontdesk"
          hint="Lowercase letters, numbers, dots, underscores, or hyphens."
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            if (fieldErrors.username) {
              setFieldErrors((prev) => ({ ...prev, username: '' }));
            }
          }}
          error={fieldErrors.username}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Temporary password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: '' }));
            }
          }}
          error={fieldErrors.password}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter password"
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
            loadingText="Creating..."
          >
            Create account
          </Button>
        </div>
    </form>
  );
}
