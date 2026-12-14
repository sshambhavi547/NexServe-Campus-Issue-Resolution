import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { initials } from '@/utils/formatters';
import { ROLE_LABEL } from '@/utils/constants';

export function TopNavbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 px-6">
      <div className="relative w-72">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="search"
          placeholder="Search tickets…"
          className="h-8 w-full rounded bg-slate-50 dark:bg-ink-800 pl-8 pr-3 text-sm text-ink-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-ink-600"
        />
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <NotificationBell />
        <div className="relative">
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded px-1.5 py-1 hover:bg-slate-100 dark:hover:bg-ink-700"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-signal-400 text-xs font-semibold text-ink-900 dark:text-slate-50">
              {initials(user.name)}
            </span>
            <span className="text-left text-xs leading-tight">
              <span className="block font-medium text-ink-900 dark:text-slate-50">{user.name}</span>
              <span className="block text-slate-400">{ROLE_LABEL[user.role]}</span>
            </span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-11 z-40 w-44 rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-1 shadow-card">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate(`/${user.role.toLowerCase()}/profile`);
                }}
                className="block w-full rounded px-3 py-2 text-left text-sm text-ink-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-ink-800"
              >
                Profile
              </button>
              <button
                onClick={logout}
                className="block w-full rounded px-3 py-2 text-left text-sm text-breach-400 hover:bg-breach-50 dark:hover:bg-breach-950"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
