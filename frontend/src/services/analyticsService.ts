import { api } from './api';
import type {
  DashboardSummary,
  DepartmentLoad,
  TicketStatusBreakdown,
  TicketTrendPoint,
} from '@/types/analytics';

export const analyticsService = {
  async summary(): Promise<DashboardSummary> {
    const { data } = await api.get<DashboardSummary>('/analytics/summary');
    return data;
  },

  async statusBreakdown(): Promise<TicketStatusBreakdown[]> {
    const { data } = await api.get<TicketStatusBreakdown[]>('/analytics/status-breakdown');
    return data;
  },

  async trend(days = 14): Promise<TicketTrendPoint[]> {
    const { data } = await api.get<TicketTrendPoint[]>('/analytics/trend', { params: { days } });
    return data;
  },

  async departmentLoad(): Promise<DepartmentLoad[]> {
    const { data } = await api.get<DepartmentLoad[]>('/analytics/department-load');
    return data;
  },
};
