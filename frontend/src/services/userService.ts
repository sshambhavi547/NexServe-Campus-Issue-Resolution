import { api } from './api';
import type { ManagedUser, UpdateUserRequest } from '@/types/user';
import type { Paginated } from '@/types/ticket';

export const userService = {
  async list(page = 1, pageSize = 20): Promise<Paginated<ManagedUser>> {
    const { data } = await api.get<Paginated<ManagedUser>>('/users', {
      params: { page, pageSize },
    });
    return data;
  },

  async getById(id: string): Promise<ManagedUser> {
    const { data } = await api.get<ManagedUser>(`/users/${id}`);
    return data;
  },

  async update(id: string, payload: UpdateUserRequest): Promise<ManagedUser> {
    const { data } = await api.patch<ManagedUser>(`/users/${id}`, payload);
    return data;
  },

  async deactivate(id: string): Promise<void> {
    await api.post(`/users/${id}/deactivate`);
  },
};
