import { api } from './api';

export interface AppNotification {
  id: string;
  ticketId?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  async list(): Promise<AppNotification[]> {
    const { data } = await api.get<AppNotification[]>('/notifications');
    return data;
  },

  async markRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await api.patch('/notifications/read-all');
  },
};
