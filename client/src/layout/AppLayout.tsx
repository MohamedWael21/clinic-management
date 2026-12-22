import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import {
  ClinicMarkIcon,
  CloseIcon,
  DashboardIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  UsersIcon,
} from '../components/ui/Icons';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { apiRequest } from '../lib/api';
import { getInitials } from '../lib/formatters';
import type { HealthResponse, UserRole } from '../types/common.types';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: typeof DashboardIcon;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Overview',
    end: true,
    icon: DashboardIcon,
    roles: ['doctor', 'assistant'],
  },
  {
    to: '/staff',
    label: 'Staff accounts',
    icon: UsersIcon,
    roles: ['doctor'],
  },
];

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/staff')) {
    return 'Staff accounts';
  }
  return 'Overview';
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    let active = true;

    async function checkHealth() {
      try {
        await apiRequest<HealthResponse>('/health', {
          method: 'GET',
          skipUnauthorizedHandler: true,
        });
        if (active) {
          setServerStatus('online');
        }
      } catch {
        if (active) {
          setServerStatus('offline');
        }
      }
    }

    void checkHealth();
    const intervalId = window.setInterval(() => {
      void checkHealth();
    }, 30_000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const visibleNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false,
  );

  async function handleLogout() {
    setIsSigningOut(true);
    await logout();
    navigate('/login', { replace: true });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-control bg-primary text-on-primary">
            <ClinicMarkIcon className="h-4.5 w-4.5" />
          </div>
          <span className="text-base font-semibold tracking-tight text-foreground">
            Clinic Desk
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:hidden"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-4">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {user && (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-control px-2 py-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
              {getInitials(user.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {user.fullName}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <Badge tone={user.role === 'doctor' ? 'primary' : 'neutral'}>
                  {user.role === 'doctor' ? 'Doctor' : 'Assistant'}
                </Badge>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isSigningOut}
            className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOutIcon className="h-4 w-4 shrink-0" />
            <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen border-r border-border bg-surface lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="presentation">
          <div
            className="absolute inset-0 bg-foreground/35"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] border-r border-border bg-surface">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-control border border-border text-foreground hover:bg-surface-muted lg:hidden"
            >
              <MenuIcon className="h-4.5 w-4.5" />
            </button>

            <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
              {getPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className="hidden items-center gap-2 rounded-full border border-border bg-surface-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground sm:flex"
              role="status"
              aria-live="polite"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  serverStatus === 'online'
                    ? 'bg-success'
                    : serverStatus === 'offline'
                      ? 'bg-danger'
                      : 'bg-warning'
                }`}
              />
              <span>
                {serverStatus === 'online'
                  ? 'Local server connected'
                  : serverStatus === 'offline'
                    ? 'Server unreachable'
                    : 'Checking server'}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              {theme === 'dark' ? (
                <SunIcon className="h-4 w-4" />
              ) : (
                <MoonIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
