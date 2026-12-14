import { api } from './api';
import type { Department, DepartmentPerformance } from '@/types/department';

export const departmentService = {
  async list(): Promise<Department[]> {
    const { data } = await api.get<Department[]>('/departments');
    return data;
  },

  async getById(id: string): Promise<Department> {
    const { data } = await api.get<Department>(`/departments/${id}`);
    return data;
  },

  async performance(): Promise<DepartmentPerformance[]> {
    const { data } = await api.get<DepartmentPerformance[]>('/departments/performance');
    return data;
  },
};
