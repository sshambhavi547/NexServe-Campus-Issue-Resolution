import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DepartmentLoad } from '@/types/analytics';

interface DepartmentChartProps {
  data: DepartmentLoad[];
}

export function DepartmentChart({ data }: DepartmentChartProps) {
  return (
    <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-slate-50">Tickets by department</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EBEAE6" vertical={false} />
            <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#8B8A82' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#8B8A82' }} tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar dataKey="open" fill="#334372" radius={[3, 3, 0, 0]} name="Open" />
            <Bar dataKey="resolved" fill="#1F9D7C" radius={[3, 3, 0, 0]} name="Resolved" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
