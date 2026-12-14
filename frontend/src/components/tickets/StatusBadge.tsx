import { Badge } from '@/components/ui/Badge';
import { STATUS_LABEL } from '@/utils/constants';
import type { TicketStatus } from '@/types/ticket';

const TONE_BY_STATUS: Record<TicketStatus, 'neutral' | 'signal' | 'resolve' | 'breach' | 'ink'> = {
  PENDING: 'neutral',
  ACKNOWLEDGED: 'signal',
  IN_PROGRESS: 'ink',
  ON_HOLD: 'neutral',
  ESCALATED: 'breach',
  RESOLVED: 'resolve',
  CANCELLED: 'neutral',
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <Badge tone={TONE_BY_STATUS[status]}>{STATUS_LABEL[status]}</Badge>;
}
