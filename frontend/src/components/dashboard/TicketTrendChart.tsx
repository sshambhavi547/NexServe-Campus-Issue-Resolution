import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TicketTrendPoint } from '@/types/analytics';

interface TicketTrendChartProps {
  data: TicketTrendPoint[];
}

export function TicketTrendChart({ data }: TicketTrendChartProps) {
  return (
    <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-slate-50">Tickets over time</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: -20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EBEAE6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8B8A82' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#8B8A82' }} tickLine={false} axisLine={false} />
            <Tooltip />
            <Line type="monotone" dataKey="created" stroke="#334372" strokeWidth={2} dot={false} name="Created" />
            <Line type="monotone" dataKey="resolved" stroke="#1F9D7C" strokeWidth={2} dot={false} name="Resolved" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
