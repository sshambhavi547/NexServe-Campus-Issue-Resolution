export interface Department {
  id: string;
  name: string;
  headId?: string;
  headName?: string;
  staffCount: number;
  openTicketCount: number;
}

export interface DepartmentPerformance {
  departmentId: string;
  departmentName: string;
  resolvedCount: number;
  avgResolutionHours: number;
  slaViolations: number;
}
