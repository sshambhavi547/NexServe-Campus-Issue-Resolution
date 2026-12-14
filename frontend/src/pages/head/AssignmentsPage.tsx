import { useQuery } from '@tanstack/react-query';
import { useAssignTicket, useTickets } from '@/hooks/useTickets';
import { userService } from '@/services/userService';
import { StatusBadge } from '@/components/tickets/StatusBadge';
import { PriorityBadge } from '@/components/tickets/PriorityBadge';

export function AssignmentsPage() {
  const { data, isLoading } = useTickets({ pageSize: 20 });
  const { data: staff } = useQuery({
    queryKey: ['head-staff'],
    queryFn: () => userService.list(1, 50),
  });
  const assignTicket = useAssignTicket();
  const staffOptions = (staff?.items ?? []).filter((u) => u.role === 'STAFF');

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Assignments</h1>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        {isLoading && <p className="py-8 text-center text-sm text-slate-400">Loading…</p>}
        <div className="flex flex-col divide-y divide-slate-50 dark:divide-ink-700">
          {data?.items.map((ticket) => (
            <div key={ticket.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-ink-900 dark:text-slate-50">{ticket.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                  {ticket.assignedTo && (
                    <span className="text-xs text-slate-400">→ {ticket.assignedTo.name}</span>
                  )}
                </div>
              </div>
              <select
                defaultValue={ticket.assignedTo?.id ?? ''}
                onChange={(e) => {
                  if (e.target.value) assignTicket.mutate({ id: ticket.id, assigneeId: e.target.value });
                }}
                className="h-9 w-48 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
              >
                <option value="" disabled>
                  Reassign to…
                </option>
                {staffOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
