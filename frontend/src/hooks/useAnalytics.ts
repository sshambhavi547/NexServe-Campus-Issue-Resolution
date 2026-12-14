import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analyticsService';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['analytics-summary'],
    queryFn: () => analyticsService.summary(),
  });
}

export function useStatusBreakdown() {
  return useQuery({
    queryKey: ['analytics-status-breakdown'],
    queryFn: () => analyticsService.statusBreakdown(),
  });
}

export function useTicketTrend(days = 14) {
  return useQuery({
    queryKey: ['analytics-trend', days],
    queryFn: () => analyticsService.trend(days),
  });
}

export function useDepartmentLoad() {
  return useQuery({
    queryKey: ['analytics-department-load'],
    queryFn: () => analyticsService.departmentLoad(),
  });
}
