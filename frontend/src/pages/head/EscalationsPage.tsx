import { useTickets } from '@/hooks/useTickets';
import { TicketTable } from '@/components/tickets/TicketTable';

export function EscalationsPage() {
  const { data, isLoading } = useTickets({ status: 'ESCALATED', sortBy: 'slaDeadline' });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Escalations</h1>
        <p className="text-sm text-slate-400">
          Tickets that breached SLA without resolution and were escalated to you.
        </p>
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <TicketTable tickets={data?.items ?? []} isLoading={isLoading} />
      </div>
    </div>
  );
}
