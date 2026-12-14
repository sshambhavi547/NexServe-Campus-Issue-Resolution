import { useDashboardSummary } from '@/hooks/useAnalytics';
import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/hooks/useAuth';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTickets } from '@/components/dashboard/RecentTickets';

export function DepartmentDashboard() {
  const { user } = useAuth();
  const { data: summary } = useDashboardSummary();
  const { data, isLoading } = useTickets({ pageSize: 8 });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">
          {user?.name.split(' ')[0]}'s department overview
        </h1>
        <p className="text-sm text-slate-400">Tickets and staff workload for your department.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Open tickets" value={summary?.openTickets ?? '—'} />
        <StatCard label="Resolved" value={summary?.resolvedTickets ?? '—'} tone="resolve" />
        <StatCard label="Overdue" value={summary?.overdueTickets ?? '—'} tone={summary?.overdueTickets ? 'breach' : 'neutral'} />
        <StatCard label="SLA met" value={summary ? `${summary.slaMetPercentage}%` : '—'} />
      </div>

      <RecentTickets tickets={data?.items ?? []} isLoading={isLoading} />
    </div>
  );
}
