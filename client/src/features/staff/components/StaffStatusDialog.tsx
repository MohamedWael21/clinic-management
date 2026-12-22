import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { AlertCircleIcon } from '../../../components/ui/Icons';
import { Modal } from '../../../components/ui/Modal';
import { ApiError } from '../../../lib/api';
import type { StaffUser } from '../../../types/common.types';

interface StaffStatusDialogProps {
  user: StaffUser | null;
  onClose: () => void;
  onConfirm: (user: StaffUser, nextIsActive: boolean) => Promise<unknown>;
}

export function StaffStatusDialog({
  user,
  onClose,
  onConfirm,
}: StaffStatusDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  const isDeactivating = user.isActive;

  async function handleConfirm() {
    if (!user) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await onConfirm(user, !user.isActive);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to update account status. Try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        isDeactivating
          ? 'Deactivate assistant account'
          : 'Reactivate assistant account'
      }
      description={
        isDeactivating
          ? `${user.fullName} (${user.username}) will be signed out immediately across all clinic PCs and blocked from signing in until reactivated.`
          : `${user.fullName} (${user.username}) will be allowed to sign in again with their existing password.`
      }
      maxWidthClass="max-w-sm"
    >
      <div className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-control border border-danger-border bg-danger-soft px-3 py-2.5 text-sm text-danger"
          >
            <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant={isDeactivating ? 'danger' : 'primary'}
            onClick={handleConfirm}
            isLoading={isSubmitting}
            loadingText={isDeactivating ? 'Deactivating...' : 'Reactivating...'}
          >
            {isDeactivating ? 'Deactivate account' : 'Reactivate account'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
