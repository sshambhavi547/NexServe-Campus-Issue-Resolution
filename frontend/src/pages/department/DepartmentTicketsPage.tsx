import { useState } from 'react';
import { useTickets } from '@/hooks/useTickets';
import { TicketTable } from '@/components/tickets/TicketTable';
import type { TicketPriority, TicketStatus } from '@/types/ticket';
import { PRIORITY_LABEL, STATUS_LABEL } from '@/utils/constants';

export function DepartmentTicketsPage() {
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const { data, isLoading } = useTickets({
    status: status || undefined,
    priority: priority || undefined,
  });

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Department tickets</h1>

      <div className="flex gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as TicketStatus | '')}
          className="h-9 w-44 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TicketPriority | '')}
          className="h-9 w-44 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
        >
          <option value="">All priorities</option>
          {Object.entries(PRIORITY_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <TicketTable tickets={data?.items ?? []} isLoading={isLoading} />
      </div>
    </div>
  );
}
