import { useDashboardSummary } from '@/hooks/useAnalytics';
import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/hooks/useAuth';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTickets } from '@/components/dashboard/RecentTickets';

export function HeadDashboard() {
  const { user } = useAuth();
  const { data: summary } = useDashboardSummary();
  const { data: escalated, isLoading } = useTickets({ status: 'ESCALATED', pageSize: 6 });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">
          Welcome back, {user?.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-slate-400">Department-wide status and escalations.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Open tickets" value={summary?.openTickets ?? '—'} />
        <StatCard label="Resolved" value={summary?.resolvedTickets ?? '—'} tone="resolve" />
        <StatCard label="Escalated" value={escalated?.total ?? '—'} tone={(escalated?.total ?? 0) > 0 ? 'breach' : 'neutral'} />
        <StatCard label="SLA met" value={summary ? `${summary.slaMetPercentage}%` : '—'} />
      </div>

      <RecentTickets tickets={escalated?.items ?? []} isLoading={isLoading} />
    </div>
  );
}
