export type TicketStatus =
  | 'PENDING'
  | 'ACKNOWLEDGED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'ESCALATED'
  | 'RESOLVED'
  | 'CANCELLED';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface TicketLocation {
  building: string;
  floor?: string;
  room?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  department: string;
  priority: TicketPriority;
  status: TicketStatus;
  location?: TicketLocation;
  createdBy: { id: string; name: string };
  assignedTo?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  slaDeadline?: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  category: string;
  location?: TicketLocation;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string;
}

export interface TicketHistoryEntry {
  id: string;
  ticketId: string;
  oldStatus: TicketStatus | null;
  newStatus: TicketStatus;
  changedBy: string;
  changedAt: string;
}

export interface TicketFilters {
  status?: TicketStatus;
  department?: string;
  priority?: TicketPriority;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: 'createdAt' | 'slaDeadline' | 'priority';
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
