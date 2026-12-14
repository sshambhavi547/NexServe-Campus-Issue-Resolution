import { useNavigate } from 'react-router-dom';
import { Table, type TableColumn } from '@/components/ui/Table';
import { StatusBadge } from '@/components/tickets/StatusBadge';
import { PriorityBadge } from '@/components/tickets/PriorityBadge';
import { formatRelativeTime } from '@/utils/formatters';
import type { Ticket } from '@/types/ticket';

interface RecentTicketsProps {
  tickets: Ticket[];
  isLoading?: boolean;
}

export function RecentTickets({ tickets, isLoading }: RecentTicketsProps) {
  const navigate = useNavigate();

  const columns: TableColumn<Ticket>[] = [
    { header: 'Issue', key: 'title', render: (t) => t.title, width: '40%' },
    { header: 'Priority', key: 'priority', render: (t) => <PriorityBadge priority={t.priority} /> },
    { header: 'Status', key: 'status', render: (t) => <StatusBadge status={t.status} /> },
    {
      header: 'Updated',
      key: 'updatedAt',
      render: (t) => <span className="text-slate-400">{formatRelativeTime(t.updatedAt)}</span>,
    },
  ];

  return (
    <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink-900 dark:text-slate-50">Recent tickets</h3>
      </div>
      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-400">Loading…</p>
      ) : (
        <Table
          columns={columns}
          rows={tickets}
          getRowId={(t) => t.id}
          onRowClick={(t) => navigate(`/tickets/${t.id}`)}
          emptyMessage="No tickets yet."
        />
      )}
    </div>
  );
}
