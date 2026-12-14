import { useQuery } from '@tanstack/react-query';
import { departmentService } from '@/services/departmentService';
import { Table, type TableColumn } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import type { Department } from '@/types/department';

export function DepartmentsPage() {
  const { data: departments = [], isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.list(),
  });

  const columns: TableColumn<Department>[] = [
    { header: 'Department', key: 'name', render: (d) => d.name, width: '30%' },
    { header: 'Head', key: 'headName', render: (d) => d.headName ?? '— unassigned —' },
    { header: 'Staff', key: 'staffCount', render: (d) => d.staffCount },
    {
      header: 'Open tickets',
      key: 'openTicketCount',
      render: (d) => (
        <Badge tone={d.openTicketCount > 10 ? 'breach' : 'neutral'}>{d.openTicketCount}</Badge>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Departments</h1>
      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading…</p>
        ) : (
          <Table columns={columns} rows={departments} getRowId={(d) => d.id} emptyMessage="No departments configured yet." />
        )}
      </div>
    </div>
  );
}
