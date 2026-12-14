export interface TicketStatusBreakdown {
  status: string;
  count: number;
}

export interface TicketTrendPoint {
  date: string;
  created: number;
  resolved: number;
}

export interface DepartmentLoad {
  department: string;
  open: number;
  resolved: number;
}

export interface DashboardSummary {
  totalTickets: number;
  openTickets: number;
  resolvedTickets: number;
  overdueTickets: number;
  avgResolutionHours: number;
  slaMetPercentage: number;
}
