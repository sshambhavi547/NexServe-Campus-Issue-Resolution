package com.nexserve.department;

public final class DepartmentDtos {
    private DepartmentDtos() {}

    public record DepartmentView(
            String id, String name, String headId, String headName,
            long staffCount, long openTicketCount
    ) {}

    public record DepartmentPerformance(
            String departmentId, String departmentName, long resolvedCount,
            double avgResolutionHours, long slaViolations
    ) {}
}
