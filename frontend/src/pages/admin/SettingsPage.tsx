import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="flex max-w-md flex-col gap-6">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Settings</h1>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-900 dark:text-slate-50">Appearance</h2>
        <div className="flex gap-2">
          {(['light', 'dark'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={
                theme === t
                  ? 'rounded bg-ink-900 px-3 py-1.5 text-xs font-medium text-white'
                  : 'rounded border border-slate-200 dark:border-ink-700 px-3 py-1.5 text-xs text-ink-900 dark:text-slate-50'
              }
            >
              {t === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-900 dark:text-slate-50">Account</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">{user?.name}</p>
        <p className="text-sm text-slate-400">{user?.email}</p>
      </div>
    </div>
  );
}
