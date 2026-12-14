import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/hooks/useAuth';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTickets } from '@/components/dashboard/RecentTickets';

export function StaffDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useTickets({ pageSize: 8, sortBy: 'slaDeadline' });

  const tickets = data?.items ?? [];
  const inProgress = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const overdue = tickets.filter(
    (t) => t.slaDeadline && new Date(t.slaDeadline).getTime() < Date.now() && t.status !== 'RESOLVED'
  ).length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">
          Welcome back, {user?.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-slate-400">Your assigned tickets and their SLA status.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Assigned to me" value={data?.total ?? 0} />
        <StatCard label="In progress" value={inProgress} />
        <StatCard label="SLA overdue" value={overdue} tone={overdue > 0 ? 'breach' : 'neutral'} />
      </div>

      <RecentTickets tickets={tickets} isLoading={isLoading} />
    </div>
  );
}
