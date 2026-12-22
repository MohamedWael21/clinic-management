import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { AlertCircleIcon } from '../../../components/ui/Icons';
import { Input } from '../../../components/ui/Input';
import { ApiError } from '../../../lib/api';
import { useAuth } from '../hooks/useAuth';

interface LocationState {
  from?: { pathname?: string };
}

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const state = location.state as LocationState | null;
  const redirectTo =
    state?.from?.pathname && state.from.pathname !== '/login'
      ? state.from.pathname
      : '/';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nextFieldErrors: { username?: string; password?: string } = {};
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      nextFieldErrors.username = 'Enter your username.';
    }
    if (!password) {
      nextFieldErrors.password = 'Enter your password.';
    }

    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ username: trimmedUsername, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 403) {
          setError(
            err.message ||
              'This account is deactivated. Ask the doctor to restore access.',
          );
        } else if (err.status === 401) {
          setError('Invalid username or password. Check your details and try again.');
        } else {
          setError(err.message || 'Unable to sign in right now. Try again.');
        }
      } else {
        setError(
          'Cannot reach the clinic server. Confirm the server is running on this network.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-control border border-danger-border bg-danger-soft px-3.5 py-3 text-sm text-danger"
        >
          <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Input
        label="Username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="e.g. doctor or mona.frontdesk"
        value={username}
        onChange={(event) => {
          setUsername(event.target.value);
          if (fieldErrors.username) {
            setFieldErrors((prev) => ({ ...prev, username: undefined }));
          }
        }}
        error={fieldErrors.username}
        disabled={isSubmitting}
        required
      />

      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          if (fieldErrors.password) {
            setFieldErrors((prev) => ({ ...prev, password: undefined }));
          }
        }}
        error={fieldErrors.password}
        disabled={isSubmitting}
        required
      />

      <Button
        type="submit"
        size="lg"
        isLoading={isSubmitting}
        loadingText="Signing in..."
        className="mt-1 w-full"
      >
        Sign in
      </Button>
    </form>
  );
}
