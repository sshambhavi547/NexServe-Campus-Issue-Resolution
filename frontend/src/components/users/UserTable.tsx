import { Table, type TableColumn } from '@/components/ui/Table';
import { RoleBadge } from './RoleBadge';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/utils/formatters';
import type { ManagedUser } from '@/types/user';

interface UserTableProps {
  users: ManagedUser[];
  isLoading?: boolean;
  onRowClick?: (user: ManagedUser) => void;
}

export function UserTable({ users, isLoading, onRowClick }: UserTableProps) {
  const columns: TableColumn<ManagedUser>[] = [
    { header: 'Name', key: 'name', render: (u) => u.name, width: '25%' },
    { header: 'Email', key: 'email', render: (u) => <span className="text-slate-500 dark:text-slate-400">{u.email}</span> },
    { header: 'Role', key: 'role', render: (u) => <RoleBadge role={u.role} /> },
    { header: 'Department', key: 'departmentName', render: (u) => u.departmentName ?? '—' },
    {
      header: 'Status',
      key: 'active',
      render: (u) => <Badge tone={u.active ? 'resolve' : 'neutral'}>{u.active ? 'Active' : 'Inactive'}</Badge>,
    },
    { header: 'Joined', key: 'createdAt', render: (u) => <span className="text-slate-400">{formatDate(u.createdAt)}</span> },
  ];

  if (isLoading) {
    return <p className="py-8 text-center text-sm text-slate-400">Loading users…</p>;
  }

  return (
    <Table columns={columns} rows={users} getRowId={(u) => u.id} onRowClick={onRowClick} emptyMessage="No users found." />
  );
}
