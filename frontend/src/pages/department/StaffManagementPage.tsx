import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/userService';
import { UserTable } from '@/components/users/UserTable';

export function StaffManagementPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['department-staff-management'],
    queryFn: () => userService.list(1, 50),
  });

  const staff = (data?.items ?? []).filter((u) => u.role === 'STAFF');

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Staff</h1>
      <div className="rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-4">
        <UserTable users={staff} isLoading={isLoading} />
      </div>
    </div>
  );
}
