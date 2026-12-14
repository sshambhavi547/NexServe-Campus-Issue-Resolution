import { useAuth } from '@/hooks/useAuth';
import { initials } from '@/utils/formatters';
import { ROLE_LABEL } from '@/utils/constants';

export function ProfileView() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="flex max-w-md flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Profile</h1>
      <div className="flex items-center gap-4 rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-signal-400 text-lg font-semibold text-ink-900 dark:text-slate-50">
          {initials(user.name)}
        </span>
        <div>
          <p className="font-medium text-ink-900 dark:text-slate-50">{user.name}</p>
          <p className="text-sm text-slate-400">{user.email}</p>
          <p className="mt-1 text-xs text-slate-400">{ROLE_LABEL[user.role]}</p>
        </div>
      </div>
    </div>
  );
}
