import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { ROLE_LABEL } from '@/utils/constants';
import type { ManagedUser, UpdateUserRequest } from '@/types/user';
import type { UserRole } from '@/types/auth';

interface UserFormProps {
  user: ManagedUser;
  onSubmit: (payload: UpdateUserRequest) => void;
  isSubmitting?: boolean;
}

const EDITABLE_ROLES: UserRole[] = ['STUDENT', 'STAFF', 'DEPARTMENT', 'ADMIN', 'HEAD'];

export function UserForm({ user, onSubmit, isSubmitting }: UserFormProps) {
  const [role, setRole] = useState<UserRole>(user.role);
  const [active, setActive] = useState(user.active);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({ role, active });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="user-role" className="text-sm font-medium text-ink-900 dark:text-slate-50">
          Role
        </label>
        <select
          id="user-role"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="h-10 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-ink-600"
        >
          {EDITABLE_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-900 dark:text-slate-50">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        Account active
      </label>

      <Button type="submit" isLoading={isSubmitting} className="self-start">
        Save changes
      </Button>
    </form>
  );
}
