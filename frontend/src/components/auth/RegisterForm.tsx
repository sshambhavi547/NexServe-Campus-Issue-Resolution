import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { validateRegisterForm, type FieldErrors } from '@/utils/validators';
import { ROLE_HOME_ROUTE } from '@/utils/constants';
import type { RegisterRequest } from '@/types/auth';
import type { AxiosError } from 'axios';

export function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<RegisterRequest['role']>('STUDENT');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validateRegisterForm(name, email, password, confirmPassword);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setIsSubmitting(true);
    setFormError(null);
    try {
      const user = await register({ name, email, password, role });
      navigate(ROLE_HOME_ROUTE[user.role], { replace: true });
    } catch (err) {
      const message =
        (err as AxiosError<{ message?: string }>).response?.data?.message ??
        'Could not create your account. That email may already be registered.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-slate-50">Create your account</h1>
        <p className="mt-1 text-sm text-slate-400">
          Register with your campus email to start reporting issues.
        </p>
      </div>

      {formError && (
        <p role="alert" className="rounded bg-breach-50 dark:bg-breach-950 px-3 py-2 text-sm text-breach-600 dark:text-breach-400">
          {formError}
        </p>
      )}

      <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="role" className="text-sm font-medium text-ink-900 dark:text-slate-50">
          I am a
        </label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value as RegisterRequest['role'])}
          className="h-10 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
        >
          <option value="STUDENT">Student</option>
          <option value="STAFF">Staff</option>
        </select>
      </div>

      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        hint="At least 8 characters, with a letter and a number."
      />
      <Input
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={errors.confirmPassword}
      />

      <Button type="submit" isLoading={isSubmitting} className="mt-1 w-full">
        Create account
      </Button>

      <p className="text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-ink-900 dark:text-slate-50 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
