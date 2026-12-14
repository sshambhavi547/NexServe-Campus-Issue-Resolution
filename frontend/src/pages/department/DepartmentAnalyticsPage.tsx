import { useState } from 'react';
import { useDashboardSummary, useStatusBreakdown, useTicketTrend } from '@/hooks/useAnalytics';
import { StatCard } from '@/components/dashboard/StatCard';
import { TicketStatusChart } from '@/components/dashboard/TicketStatusChart';
import { TicketTrendChart } from '@/components/dashboard/TicketTrendChart';
import { DashboardFilters } from '@/components/dashboard/DashboardFilters';

const RANGE_DAYS: Record<'7d' | '30d' | '90d', number> = { '7d': 7, '30d': 30, '90d': 90 };

export function DepartmentAnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const { data: summary } = useDashboardSummary();
  const { data: statusBreakdown = [] } = useStatusBreakdown();
  const { data: trend = [] } = useTicketTrend(RANGE_DAYS[range]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Department analytics</h1>
        <DashboardFilters range={range} onRangeChange={setRange} />
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Avg. resolution time" value={summary ? `${summary.avgResolutionHours.toFixed(1)}h` : '—'} />
        <StatCard label="Resolved" value={summary?.resolvedTickets ?? '—'} tone="resolve" />
        <StatCard label="Overdue" value={summary?.overdueTickets ?? '—'} tone={summary?.overdueTickets ? 'breach' : 'neutral'} />
        <StatCard label="SLA met" value={summary ? `${summary.slaMetPercentage}%` : '—'} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <TicketTrendChart data={trend} />
        <TicketStatusChart data={statusBreakdown} />
      </div>
    </div>
  );
}
