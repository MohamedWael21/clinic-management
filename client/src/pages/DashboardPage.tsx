import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import {
  CheckCircleIcon,
  LockIcon,
  ServerIcon,
  ShieldIcon,
  UsersIcon,
} from '../components/ui/Icons';
import { useAuth } from '../features/auth/hooks/useAuth';

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const isDoctor = user.role === 'doctor';

  return (
    <div className="space-y-8">
      {/* Greeting header */}
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, {user.fullName}
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {isDoctor
              ? 'You are signed in with doctor access. You can manage assistant accounts and oversee access to clinical tools from this workstation.'
              : 'You are signed in with assistant access. Patient registration, appointments, waiting queue, and billing modules will appear in your sidebar as they are enabled.'}
          </p>
        </div>

        <Badge tone={isDoctor ? 'primary' : 'neutral'} dot>
          {isDoctor ? 'Doctor role' : 'Assistant role'}
        </Badge>
      </section>

      {/* Primary Action / Status Grid */}
      <section className="grid gap-4 md:grid-cols-2">
        <div
          className="rounded-card border border-border bg-surface p-6"
          style={{ boxShadow: 'var(--app-shadow-surface)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-soft text-primary">
              <ShieldIcon className="h-5 w-5" />
            </div>
            <Badge tone="success" dot>
              Active session
            </Badge>
          </div>

          <h3 className="mt-4 text-base font-semibold text-foreground">
            Session security
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{user.username}</span> using a server-side session stored in PostgreSQL with an HTTP-only cookie.
          </p>
        </div>

        {isDoctor ? (
          <Link
            to="/staff"
            className="group rounded-card border border-border bg-surface p-6 transition-colors duration-150 hover:border-primary/50 hover:bg-surface-hover"
            style={{ boxShadow: 'var(--app-shadow-surface)' }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-soft text-primary">
                <UsersIcon className="h-5 w-5" />
              </div>
              <span className="text-xs font-medium text-primary group-hover:underline">
                Open console
              </span>
            </div>

            <h3 className="mt-4 text-base font-semibold text-foreground">
              Staff accounts
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Create assistant logins, update staff names, reset passwords, or deactivate accounts to immediately end active sessions.
            </p>
          </Link>
        ) : (
          <div
            className="rounded-card border border-border bg-surface p-6"
            style={{ boxShadow: 'var(--app-shadow-surface)' }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-muted text-muted-foreground">
                <LockIcon className="h-5 w-5" />
              </div>
              <Badge tone="neutral">Protected</Badge>
            </div>

            <h3 className="mt-4 text-base font-semibold text-foreground">
              Role boundaries active
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Staff management, clinical records, prescriptions, and backups are restricted to doctor accounts on the clinic server.
            </p>
          </div>
        )}
      </section>

      {/* Compact clinic workspace readiness list */}
      <section
        className="rounded-card border border-border bg-surface"
        style={{ boxShadow: 'var(--app-shadow-surface)' }}
      >
        <div className="border-b border-border px-6 py-4">
          <h3 className="text-sm font-semibold text-foreground">
            Workstation access summary
          </h3>
        </div>

        <ul className="divide-y divide-border">
          <li className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-sm">
            <div className="flex items-center gap-3">
              <CheckCircleIcon className="h-4.5 w-4.5 text-success" />
              <span className="text-foreground">
                Authentication &amp; role enforcement
              </span>
            </div>
            <Badge tone="success">Ready</Badge>
          </li>

          <li className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-sm">
            <div className="flex items-center gap-3">
              <ServerIcon className="h-4.5 w-4.5 text-primary" />
              <span className="text-foreground">
                PostgreSQL session store (offline LAN)
              </span>
            </div>
            <Badge tone="primary">Enabled</Badge>
          </li>

          <li className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-sm">
            <div className="flex items-center gap-3">
              <UsersIcon className="h-4.5 w-4.5 text-muted-foreground" />
              <span className="text-foreground">
                Patient registry, queue &amp; billing
              </span>
            </div>
            <Badge tone="neutral">Next phases</Badge>
          </li>
        </ul>
      </section>
    </div>
  );
}
