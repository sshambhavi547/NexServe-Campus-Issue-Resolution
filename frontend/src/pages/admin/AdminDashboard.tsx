import { useDashboardSummary, useDepartmentLoad, useStatusBreakdown } from '@/hooks/useAnalytics';
import { useTickets } from '@/hooks/useTickets';
import { StatCard } from '@/components/dashboard/StatCard';
import { DepartmentChart } from '@/components/dashboard/DepartmentChart';
import { TicketStatusChart } from '@/components/dashboard/TicketStatusChart';
import { RecentTickets } from '@/components/dashboard/RecentTickets';

export function AdminDashboard() {
  const { data: summary } = useDashboardSummary();
  const { data: departmentLoad = [] } = useDepartmentLoad();
  const { data: statusBreakdown = [] } = useStatusBreakdown();
  const { data: tickets, isLoading } = useTickets({ pageSize: 6 });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Admin dashboard</h1>
        <p className="text-sm text-slate-400">Campus-wide ticket overview.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Open tickets" value={summary?.openTickets ?? '—'} />
        <StatCard label="Resolved this period" value={summary?.resolvedTickets ?? '—'} tone="resolve" />
        <StatCard
          label="Overdue / SLA breach"
          value={summary?.overdueTickets ?? '—'}
          tone={summary?.overdueTickets ? 'breach' : 'neutral'}
        />
        <StatCard label="SLA met" value={summary ? `${summary.slaMetPercentage}%` : '—'} tone="resolve" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <DepartmentChart data={departmentLoad} />
        <TicketStatusChart data={statusBreakdown} />
      </div>

      <RecentTickets tickets={tickets?.items ?? []} isLoading={isLoading} />
    </div>
  );
}
