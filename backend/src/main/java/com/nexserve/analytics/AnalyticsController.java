package com.nexserve.analytics;

import com.nexserve.security.CurrentUser;
import com.nexserve.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Analytics")
public class AnalyticsController {
    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Headline stat-card numbers, scoped to the caller's role")
    public AnalyticsDtos.DashboardSummary summary(@CurrentUser UserPrincipal principal) {
        return analyticsService.summary(principal);
    }

    @GetMapping("/status-breakdown")
    @Operation(summary = "Ticket counts per status, for the donut chart")
    public List<AnalyticsDtos.TicketStatusBreakdown> statusBreakdown(@CurrentUser UserPrincipal principal) {
        return analyticsService.statusBreakdown(principal);
    }

    @GetMapping("/trend")
    @Operation(summary = "Created vs resolved counts per day")
    public List<AnalyticsDtos.TicketTrendPoint> trend(@RequestParam(defaultValue = "14") int days) {
        return analyticsService.trend(days);
    }

    @GetMapping("/department-load")
    @PreAuthorize("hasAnyRole('DEPARTMENT','HEAD','ADMIN')")
    @Operation(summary = "Open vs resolved counts per department")
    public List<AnalyticsDtos.DepartmentLoad> departmentLoad() {
        return analyticsService.departmentLoad();
    }
}
