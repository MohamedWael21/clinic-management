import { Navigate } from 'react-router-dom';
import { ClinicMarkIcon, MoonIcon, ShieldIcon, SpinnerIcon, SunIcon } from '../../../components/ui/Icons';
import { useTheme } from '../../../hooks/useTheme';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const { user, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <SpinnerIcon className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(360px,46%)_1fr]">
      {/* Brand Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-panel px-10 py-10 text-brand-panel-ink lg:flex xl:px-14">
        {/* Subtle clinical ECG line motif */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 180"
          className="pointer-events-none absolute inset-x-0 bottom-20 w-full opacity-[0.14]"
          fill="none"
        >
          <path
            d="M0 95 H155 L182 95 L202 38 L228 148 L254 18 L278 122 L296 95 H390 L414 95 L430 68 L448 118 L464 95 H600"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-card bg-brand-panel-muted text-brand-panel-ink">
            <ClinicMarkIcon className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Clinic Desk
          </span>
        </div>

        <div className="relative max-w-md space-y-4">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight xl:text-[2.15rem]">
            Patient care, queue flow, and records on your clinic network.
          </h1>
          <p className="text-sm leading-relaxed text-brand-panel-sub">
            Sign in with your staff account. Doctors and assistants see only the tools assigned to their role, and every session stays on the local clinic server.
          </p>
        </div>

        <div className="relative flex items-center gap-2.5 text-xs text-brand-panel-sub">
          <ShieldIcon className="h-4 w-4 shrink-0" />
          <span>Offline LAN workspace — role access enforced on the server</span>
        </div>
      </aside>

      {/* Sign-in Form Panel */}
      <main className="relative flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 lg:invisible">
            <div className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-on-primary">
              <ClinicMarkIcon className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold tracking-tight text-foreground">
              Clinic Desk
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            {theme === 'dark' ? (
              <SunIcon className="h-4 w-4" />
            ) : (
              <MoonIcon className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mx-auto my-auto w-full max-w-sm py-10">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Sign in to Clinic Desk
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Use the username and password provided for your workstation.
            </p>
          </div>

          <LoginForm />

          <p className="mt-6 text-xs text-muted-foreground">
            Forgot your password or need an account? Ask the clinic doctor to update or create your staff profile.
          </p>
        </div>

        <footer className="text-xs text-muted-foreground lg:hidden">
          Offline LAN workspace — role access enforced on the server.
        </footer>
      </main>
    </div>
  );
}
