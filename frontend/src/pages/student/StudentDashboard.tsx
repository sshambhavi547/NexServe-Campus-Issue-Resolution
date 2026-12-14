import { useNavigate } from 'react-router-dom';
import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/hooks/useAuth';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTickets } from '@/components/dashboard/RecentTickets';
import { Button } from '@/components/ui/Button';

export function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useTickets({ pageSize: 5, sortBy: 'createdAt' });

  const tickets = data?.items ?? [];
  const openCount = tickets.filter((t) => t.status !== 'RESOLVED' && t.status !== 'CANCELLED').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED').length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">
            Welcome back, {user?.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-400">Here's the status of your reported issues.</p>
        </div>
        <Button onClick={() => navigate('/student/new')}>+ Report an issue</Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Open tickets" value={openCount} />
        <StatCard label="Resolved" value={resolvedCount} tone="resolve" />
        <StatCard label="Total reported" value={data?.total ?? 0} />
      </div>

      <RecentTickets tickets={tickets} isLoading={isLoading} />
    </div>
  );
}
