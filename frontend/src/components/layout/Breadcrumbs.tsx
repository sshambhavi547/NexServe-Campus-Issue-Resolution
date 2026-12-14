import { Link, useLocation } from 'react-router-dom';

function toLabel(segment: string): string {
  return segment
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
      {segments.map((segment, index) => {
        const path = '/' + segments.slice(0, index + 1).join('/');
        const isLast = index === segments.length - 1;
        return (
          <span key={path} className="flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            {isLast ? (
              <span className="text-ink-900 dark:text-slate-50">{toLabel(segment)}</span>
            ) : (
              <Link to={path} className="hover:text-ink-900 dark:hover:text-slate-50">
                {toLabel(segment)}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
