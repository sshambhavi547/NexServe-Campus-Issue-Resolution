import { api } from './api';
import type {
  CreateTicketRequest,
  Paginated,
  Ticket,
  TicketComment,
  TicketFilters,
  TicketHistoryEntry,
  TicketStatus,
} from '@/types/ticket';

function buildQuery(filters: TicketFilters = {}): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const ticketService = {
  async list(filters?: TicketFilters): Promise<Paginated<Ticket>> {
    const { data } = await api.get<Paginated<Ticket>>(`/tickets${buildQuery(filters)}`);
    return data;
  },

  async getById(id: string): Promise<Ticket> {
    const { data } = await api.get<Ticket>(`/tickets/${id}`);
    return data;
  },

  async create(payload: CreateTicketRequest): Promise<Ticket> {
    const { data } = await api.post<Ticket>('/tickets', payload);
    return data;
  },

  async updateStatus(id: string, status: TicketStatus): Promise<Ticket> {
    const { data } = await api.patch<Ticket>(`/tickets/${id}/status`, { status });
    return data;
  },

  async assign(id: string, assigneeId: string): Promise<Ticket> {
    const { data } = await api.patch<Ticket>(`/tickets/${id}/assign`, { assigneeId });
    return data;
  },

  async listComments(id: string): Promise<TicketComment[]> {
    const { data } = await api.get<TicketComment[]>(`/tickets/${id}/comments`);
    return data;
  },

  async addComment(id: string, message: string): Promise<TicketComment> {
    const { data } = await api.post<TicketComment>(`/tickets/${id}/comments`, { message });
    return data;
  },

  async history(id: string): Promise<TicketHistoryEntry[]> {
    const { data } = await api.get<TicketHistoryEntry[]>(`/tickets/${id}/history`);
    return data;
  },
};
