interface DashboardFiltersProps {
  range: '7d' | '30d' | '90d';
  onRangeChange: (range: '7d' | '30d' | '90d') => void;
}

const RANGES: Array<{ value: '7d' | '30d' | '90d'; label: string }> = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

export function DashboardFilters({ range, onRangeChange }: DashboardFiltersProps) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-1">
      {RANGES.map((r) => (
        <button
          key={r.value}
          onClick={() => onRangeChange(r.value)}
          className={
            r.value === range
              ? 'rounded bg-ink-900 px-3 py-1.5 text-xs font-medium text-white'
              : 'rounded px-3 py-1.5 text-xs text-slate-400 hover:text-ink-900 dark:hover:text-slate-50'
          }
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
