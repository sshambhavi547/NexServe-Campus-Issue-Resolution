import { useNavigate } from 'react-router-dom';
import { Table, type TableColumn } from '@/components/ui/Table';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { formatDate } from '@/utils/formatters';
import type { Ticket } from '@/types/ticket';

interface TicketTableProps {
  tickets: Ticket[];
  isLoading?: boolean;
}

export function TicketTable({ tickets, isLoading }: TicketTableProps) {
  const navigate = useNavigate();

  const columns: TableColumn<Ticket>[] = [
    { header: 'Issue', key: 'title', render: (t) => t.title, width: '32%' },
    { header: 'Department', key: 'department', render: (t) => <span className="text-slate-600 dark:text-slate-300">{t.department}</span> },
    { header: 'Priority', key: 'priority', render: (t) => <PriorityBadge priority={t.priority} /> },
    { header: 'Status', key: 'status', render: (t) => <StatusBadge status={t.status} /> },
    { header: 'Created', key: 'createdAt', render: (t) => <span className="text-slate-400">{formatDate(t.createdAt)}</span> },
  ];

  if (isLoading) {
    return <p className="py-8 text-center text-sm text-slate-400">Loading tickets…</p>;
  }

  return (
    <Table
      columns={columns}
      rows={tickets}
      getRowId={(t) => t.id}
      onRowClick={(t) => navigate(`/tickets/${t.id}`)}
      emptyMessage="No tickets match your filters."
    />
  );
}
