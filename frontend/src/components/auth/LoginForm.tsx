import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { validateLoginForm, type FieldErrors } from '@/utils/validators';
import { ROLE_HOME_ROUTE } from '@/utils/constants';
import type { AxiosError } from 'axios';

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validateLoginForm(email, password);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setIsSubmitting(true);
    setFormError(null);
    try {
      const user = await login({ email, password });
      const redirectTo = (location.state as { from?: Location })?.from?.pathname;
      navigate(redirectTo ?? ROLE_HOME_ROUTE[user.role], { replace: true });
    } catch (err) {
      const message =
        (err as AxiosError<{ message?: string }>).response?.data?.message ??
        'Incorrect email or password. Please try again.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-slate-50">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-400">Log in to your NexServe account.</p>
      </div>

      {formError && (
        <p role="alert" className="rounded bg-breach-50 dark:bg-breach-950 px-3 py-2 text-sm text-breach-600 dark:text-breach-400">
          {formError}
        </p>
      )}

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      <div className="flex justify-end">
        <Link to="/forgot-password" className="text-xs text-slate-400 hover:text-ink-900 dark:hover:text-slate-50">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" isLoading={isSubmitting} className="mt-1 w-full">
        Log in
      </Button>

      <p className="text-center text-sm text-slate-400">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-ink-900 dark:text-slate-50 hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}
