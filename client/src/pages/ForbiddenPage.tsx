import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { LockIcon } from '../components/ui/Icons';

export function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <LockIcon className="h-6 w-6" />
      </div>

      <h2 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
        Access restricted
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Your current role does not have permission to view this page. Contact the clinic doctor if you need a different access level.
      </p>

      <Link to="/" className="mt-6">
        <Button variant="secondary">Return to overview</Button>
      </Link>
    </div>
  );
}
