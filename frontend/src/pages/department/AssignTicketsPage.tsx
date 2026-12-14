import { useQuery } from '@tanstack/react-query';
import { useTickets, useAssignTicket } from '@/hooks/useTickets';
import { userService } from '@/services/userService';
import { StatusBadge } from '@/components/tickets/StatusBadge';
import { PriorityBadge } from '@/components/tickets/PriorityBadge';

export function AssignTicketsPage() {
  const { data, isLoading } = useTickets({ status: 'PENDING' });
  const { data: staff } = useQuery({
    queryKey: ['department-staff'],
    queryFn: () => userService.list(1, 50),
  });
  const assignTicket = useAssignTicket();

  const staffOptions = (staff?.items ?? []).filter((u) => u.role === 'STAFF');

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Assign tickets</h1>
        <p className="text-sm text-slate-400">Unassigned tickets waiting for a staff member.</p>
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        {isLoading && <p className="py-8 text-center text-sm text-slate-400">Loading…</p>}
        {!isLoading && (data?.items.length ?? 0) === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">Nothing pending — nice work.</p>
        )}
        <div className="flex flex-col divide-y divide-slate-50 dark:divide-ink-700">
          {data?.items.map((ticket) => (
            <div key={ticket.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-ink-900 dark:text-slate-50">{ticket.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
              </div>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) assignTicket.mutate({ id: ticket.id, assigneeId: e.target.value });
                }}
                className="h-9 w-48 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
              >
                <option value="" disabled>
                  Assign to…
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
