package com.nexserve.analytics;

public final class AnalyticsDtos {
    private AnalyticsDtos() {}

    public record DashboardSummary(
            long totalTickets, long openTickets, long resolvedTickets, long overdueTickets,
            double avgResolutionHours, double slaMetPercentage
    ) {}

    public record TicketStatusBreakdown(String status, long count) {}
    public record TicketTrendPoint(String date, long created, long resolved) {}
    public record DepartmentLoad(String department, long open, long resolved) {}
}
