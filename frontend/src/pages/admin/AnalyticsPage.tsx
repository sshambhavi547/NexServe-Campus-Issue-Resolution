import { useState } from 'react';
import {
  useDashboardSummary,
  useDepartmentLoad,
  useStatusBreakdown,
  useTicketTrend,
} from '@/hooks/useAnalytics';
import { StatCard } from '@/components/dashboard/StatCard';
import { TicketTrendChart } from '@/components/dashboard/TicketTrendChart';
import { TicketStatusChart } from '@/components/dashboard/TicketStatusChart';
import { DepartmentChart } from '@/components/dashboard/DepartmentChart';
import { DashboardFilters } from '@/components/dashboard/DashboardFilters';

const RANGE_DAYS: Record<'7d' | '30d' | '90d', number> = { '7d': 7, '30d': 30, '90d': 90 };

export function AnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const { data: summary } = useDashboardSummary();
  const { data: trend = [] } = useTicketTrend(RANGE_DAYS[range]);
  const { data: statusBreakdown = [] } = useStatusBreakdown();
  const { data: departmentLoad = [] } = useDepartmentLoad();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Analytics</h1>
        <DashboardFilters range={range} onRangeChange={setRange} />
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total tickets" value={summary?.totalTickets ?? '—'} />
        <StatCard label="Avg. resolution time" value={summary ? `${summary.avgResolutionHours.toFixed(1)}h` : '—'} />
        <StatCard label="SLA met" value={summary ? `${summary.slaMetPercentage}%` : '—'} tone="resolve" />
        <StatCard label="Overdue" value={summary?.overdueTickets ?? '—'} tone={summary?.overdueTickets ? 'breach' : 'neutral'} />
      </div>

      <TicketTrendChart data={trend} />

      <div className="grid grid-cols-2 gap-4">
        <DepartmentChart data={departmentLoad} />
        <TicketStatusChart data={statusBreakdown} />
      </div>
    </div>
  );
}
