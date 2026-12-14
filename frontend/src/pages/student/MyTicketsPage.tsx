import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTickets } from '@/hooks/useTickets';
import { TicketTable } from '@/components/tickets/TicketTable';
import { Button } from '@/components/ui/Button';
import type { TicketStatus } from '@/types/ticket';
import { STATUS_LABEL } from '@/utils/constants';

export function MyTicketsPage() {
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const { data, isLoading } = useTickets(status ? { status } : undefined);
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">My tickets</h1>
        <Button onClick={() => navigate('/student/new')}>+ Report an issue</Button>
      </div>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as TicketStatus | '')}
        className="h-9 w-48 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
      >
        <option value="">All statuses</option>
        {Object.entries(STATUS_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <TicketTable tickets={data?.items ?? []} isLoading={isLoading} />
      </div>
    </div>
  );
}
