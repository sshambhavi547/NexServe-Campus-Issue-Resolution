import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/authService';
import { isValidEmail } from '@/utils/validators';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(email);
      setIsSent(true);
    } catch {
      // Don't reveal whether the email exists — show success either way.
      setIsSent(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSent) {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-slate-50">Check your email</h1>
        <p className="text-sm text-slate-400">
          If an account exists for {email}, we've sent a link to reset your password.
        </p>
        <Link to="/login" className="text-sm font-medium text-ink-900 dark:text-slate-50 hover:underline">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-slate-50">Reset your password</h1>
        <p className="mt-1 text-sm text-slate-400">
          Enter your email and we'll send you a link to reset it.
        </p>
      </div>

      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error ?? undefined}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Send reset link
      </Button>

      <Link to="/login" className="text-center text-sm text-slate-400 hover:text-ink-900 dark:hover:text-slate-50">
        Back to login
      </Link>
    </form>
  );
}
