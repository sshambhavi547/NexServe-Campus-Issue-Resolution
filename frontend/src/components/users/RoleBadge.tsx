import { Badge } from '@/components/ui/Badge';
import { ROLE_LABEL } from '@/utils/constants';
import type { UserRole } from '@/types/auth';

export function RoleBadge({ role }: { role: UserRole }) {
  return <Badge tone={role === 'ADMIN' || role === 'HEAD' ? 'ink' : 'neutral'}>{ROLE_LABEL[role]}</Badge>;
}
