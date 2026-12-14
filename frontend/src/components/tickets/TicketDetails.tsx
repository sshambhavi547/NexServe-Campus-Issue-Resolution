import { useParams } from 'react-router-dom';
import { useAddTicketComment, useTicket, useTicketComments, useUpdateTicketStatus } from '@/hooks/useTickets';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';
import { formatDateTime } from '@/utils/formatters';
import { STATUS_LABEL } from '@/utils/constants';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import type { TicketStatus } from '@/types/ticket';

const STAFF_ROLES = new Set(['STAFF', 'DEPARTMENT', 'ADMIN', 'HEAD']);

export function TicketDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: ticket, isLoading } = useTicket(id ?? '');
  const { data: comments = [] } = useTicketComments(id ?? '');
  const addComment = useAddTicketComment(id ?? '');
  const updateStatus = useUpdateTicketStatus();
  const [message, setMessage] = useState('');

  if (isLoading || !ticket) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const canChangeStatus = user && STAFF_ROLES.has(user.role);

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">{ticket.title}</h1>
          <PriorityBadge priority={ticket.priority} />
        </div>
        <p className="mt-1 text-sm text-slate-400">
          {ticket.category} · Reported by {ticket.createdBy.name} · {formatDateTime(ticket.createdAt)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <p className="text-sm text-ink-900 dark:text-slate-50">{ticket.description}</p>
        {ticket.location && (
          <p className="mt-2 text-xs text-slate-400">
            Location: {ticket.location.building}
            {ticket.location.room ? `, Room ${ticket.location.room}` : ''}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <StatusBadge status={ticket.status} />
        {canChangeStatus && (
          <select
            value={ticket.status}
            onChange={(e) => updateStatus.mutate({ id: ticket.id, status: e.target.value as TicketStatus })}
            className="h-8 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-2 text-xs text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
          >
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-900 dark:text-slate-50">Comments</h2>
        <div className="flex flex-col gap-3">
          {comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
          {comments.map((c) => (
            <div key={c.id} className="text-sm">
              <span className="font-medium text-ink-900 dark:text-slate-50">{c.userName}</span>{' '}
              <span className="text-xs text-slate-400">{formatDateTime(c.createdAt)}</span>
              <p className="text-slate-600 dark:text-slate-300">{c.message}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Add a comment…"
            className="h-9 flex-1 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-ink-600"
          />
          <Button
            size="sm"
            onClick={() => {
              if (!message.trim()) return;
              addComment.mutate(message, { onSuccess: () => setMessage('') });
            }}
            isLoading={addComment.isPending}
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}
