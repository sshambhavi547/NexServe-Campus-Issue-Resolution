import { Badge } from '@/components/ui/Badge';
import { PRIORITY_LABEL } from '@/utils/constants';
import type { TicketPriority } from '@/types/ticket';

const TONE_BY_PRIORITY: Record<TicketPriority, 'neutral' | 'signal' | 'resolve' | 'breach' | 'ink'> = {
  LOW: 'neutral',
  MEDIUM: 'signal',
  HIGH: 'breach',
  CRITICAL: 'breach',
};

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <Badge tone={TONE_BY_PRIORITY[priority]}>{PRIORITY_LABEL[priority]}</Badge>;
}
