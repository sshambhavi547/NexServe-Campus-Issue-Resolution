import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { NAV_ITEMS_BY_ROLE, type NavItem } from '@/routes/routeConfig';

const ICONS: Record<NavItem['icon'], JSX.Element> = {
  dashboard: (
    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
  ),
  ticket: (
    <path d="M2 9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4V9z" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  chart: <path d="M3 3v18h18M8 17V9m5 8V5m5 12v-6" />,
  users: (
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  ),
  building: (
    <path d="M3 21h18M6 21V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v17M17 21V9h4v12M9 7h1M9 11h1M9 15h1" />
  ),
  map: (
    <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4zM8 2v16M16 6v16" />
  ),
  settings: (
    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  ),
  alert: <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />,
  profile: (
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
  ),
};

export function Sidebar() {
  const { user } = useAuth();
  if (!user) return null;

  const items = NAV_ITEMS_BY_ROLE[user.role];

  return (
    <aside className="flex w-56 flex-shrink-0 flex-col gap-1 bg-ink-900 px-3 py-5 text-[#C7CFE0]">
      <div className="mb-6 flex items-center gap-3 px-2 text-[15px] font-medium text-white">
        <img
          src="/Favicon.png"
          alt="NexServe"
          className="h-9 w-9 rounded-lg object-cover"
        />
        <span>NexServe</span>
      </div>

      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === `/${user.role.toLowerCase()}`}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-2.5 rounded px-2.5 py-2 text-sm transition-colors',
              isActive ? 'bg-ink-800 text-white' : 'hover:bg-ink-800/60 hover:text-white'
            )
          }
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {ICONS[item.icon]}
          </svg>
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}
