import { useQuery } from '@tanstack/react-query';
import { departmentService } from '@/services/departmentService';
import { StatCard } from '@/components/dashboard/StatCard';
import { DepartmentChart } from '@/components/dashboard/DepartmentChart';
import { useDepartmentLoad } from '@/hooks/useAnalytics';

export function DepartmentOverviewPage() {
  const { data: performance = [] } = useQuery({
    queryKey: ['department-performance'],
    queryFn: () => departmentService.performance(),
  });
  const { data: load = [] } = useDepartmentLoad();

  const mine = performance[0];

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Department overview</h1>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Resolved this period" value={mine?.resolvedCount ?? '—'} tone="resolve" />
        <StatCard label="Avg. resolution time" value={mine ? `${mine.avgResolutionHours.toFixed(1)}h` : '—'} />
        <StatCard label="SLA violations" value={mine?.slaViolations ?? '—'} tone={mine?.slaViolations ? 'breach' : 'neutral'} />
      </div>

      <DepartmentChart data={load} />
    </div>
  );
}
