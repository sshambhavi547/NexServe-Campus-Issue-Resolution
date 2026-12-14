import { useNavigate } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { formatRelativeTime } from '@/utils/formatters';
import type { Ticket } from '@/types/ticket';

export function TicketCard({ ticket }: { ticket: Ticket }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(`/tickets/${ticket.id}`)}
      className="flex w-full flex-col gap-2 rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4 text-left hover:border-slate-200 dark:hover:border-ink-700"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-ink-900 dark:text-slate-50">{ticket.title}</span>
        <PriorityBadge priority={ticket.priority} />
      </div>
      <p className="line-clamp-2 text-xs text-slate-400">{ticket.description}</p>
      <div className="flex items-center justify-between pt-1">
        <StatusBadge status={ticket.status} />
        <span className="text-xs text-slate-400">{formatRelativeTime(ticket.updatedAt)}</span>
      </div>
    </button>
  );
}
