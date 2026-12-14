import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TicketStatusBreakdown } from '@/types/analytics';

const COLORS = ['#334372', '#F2A93B', '#D9532C', '#1F9D7C', '#8B8A82', '#233257', '#D68A16'];

interface TicketStatusChartProps {
  data: TicketStatusBreakdown[];
}

export function TicketStatusChart({ data }: TicketStatusChartProps) {
  return (
    <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-slate-50">Status breakdown</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {data.map((entry, index) => (
                <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
        {data.map((entry, index) => (
          <span key={entry.status} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            {entry.status} ({entry.count})
          </span>
        ))}
      </div>
    </div>
  );
}
