package com.nexserve.analytics;

import com.nexserve.security.UserPrincipal;
import com.nexserve.ticket.TicketRepository;
import com.nexserve.ticket.TicketStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@Service
public class AnalyticsService {
    private final TicketRepository ticketRepository;

    public AnalyticsService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsDtos.DashboardSummary summary(UserPrincipal principal) {
        Map<TicketStatus, Long> byStatus = statusCounts(principal);

        long total = byStatus.values().stream().mapToLong(Long::longValue).sum();
        long resolved = byStatus.getOrDefault(TicketStatus.RESOLVED, 0L);
        long cancelled = byStatus.getOrDefault(TicketStatus.CANCELLED, 0L);
        long open = total - resolved - cancelled;
        long escalated = byStatus.getOrDefault(TicketStatus.ESCALATED, 0L);

        Double avgHours = ticketRepository.averageResolutionHours();
        long breached = breachedCount(principal);
        double slaMet = total == 0 ? 100.0 : round(100.0 * (total - breached) / total);

        long overdue = Math.max(escalated, 0);

        return new AnalyticsDtos.DashboardSummary(
                total, open, resolved, overdue,
                avgHours == null ? 0.0 : round(avgHours), slaMet);
    }

    @Transactional(readOnly = true)
    public List<AnalyticsDtos.TicketStatusBreakdown> statusBreakdown(UserPrincipal principal) {
        Map<TicketStatus, Long> counts = statusCounts(principal);
        List<AnalyticsDtos.TicketStatusBreakdown> result = new ArrayList<>();
        for (TicketStatus status : TicketStatus.values()) {
            result.add(new AnalyticsDtos.TicketStatusBreakdown(status.name(), counts.getOrDefault(status, 0L)));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<AnalyticsDtos.TicketTrendPoint> trend(int days) {
        int window = Math.min(90, Math.max(1, days));
        Instant since = LocalDate.now(ZoneOffset.UTC).minusDays(window - 1L).atStartOfDay(ZoneOffset.UTC).toInstant();

        Map<LocalDate, Long> created = toDateCounts(ticketRepository.countCreatedPerDay(since));
        Map<LocalDate, Long> resolved = toDateCounts(ticketRepository.countResolvedPerDay(since));

        List<AnalyticsDtos.TicketTrendPoint> points = new ArrayList<>(window);
        LocalDate start = LocalDate.ofInstant(since, ZoneOffset.UTC);
        for (int i = 0; i < window; i++) {
            LocalDate day = start.plusDays(i);
            points.add(new AnalyticsDtos.TicketTrendPoint(
                    day.toString(), created.getOrDefault(day, 0L), resolved.getOrDefault(day, 0L)));
        }
        return points;
    }

    @Transactional(readOnly = true)
    public List<AnalyticsDtos.DepartmentLoad> departmentLoad() {
        return ticketRepository.countOpenAndResolvedPerDepartment().stream()
                .map(row -> new AnalyticsDtos.DepartmentLoad((String) row[1], toLong(row[2]), toLong(row[3])))
                .toList();
    }

    private long breachedCount(UserPrincipal principal) {
        return switch (principal.getRole()) {
            case ADMIN -> ticketRepository.countBySlaBreachedTrue();
            case STUDENT -> ticketRepository.countByCreatedByIdAndSlaBreachedTrue(principal.getId());
            case STAFF -> ticketRepository.countByAssignedToIdAndSlaBreachedTrue(principal.getId());
            case DEPARTMENT, HEAD -> principal.getDepartmentId() == null ? 0L
                    : ticketRepository.countByDepartmentIdAndSlaBreachedTrue(principal.getDepartmentId());
        };
    }

    private Map<TicketStatus, Long> statusCounts(UserPrincipal principal) {
        List<Object[]> rows = switch (principal.getRole()) {
            case ADMIN -> ticketRepository.countGroupedByStatus();
            case STUDENT -> ticketRepository.countGroupedByStatusForCreator(principal.getId());
            case STAFF -> ticketRepository.countGroupedByStatusForAssignee(principal.getId());
            case DEPARTMENT, HEAD -> principal.getDepartmentId() == null
                    ? List.of()
                    : ticketRepository.countGroupedByStatusForDepartment(principal.getDepartmentId());
        };

        Map<TicketStatus, Long> counts = new EnumMap<>(TicketStatus.class);
        for (Object[] row : rows) {
            counts.put((TicketStatus) row[0], toLong(row[1]));
        }
        return counts;
    }

    private Map<LocalDate, Long> toDateCounts(List<Object[]> rows) {
        Map<LocalDate, Long> map = new HashMap<>();
        for (Object[] row : rows) {
            LocalDate day = toLocalDate(row[0]);
            if (day != null) {
                map.put(day, toLong(row[1]));
            }
        }
        return map;
    }

    public static LocalDate toLocalDate(Object value) {
        if (value == null) return null;
        if (value instanceof Date d) return d.toLocalDate();
        if (value instanceof LocalDate d) return d;
        if (value instanceof java.time.LocalDateTime dt) return dt.toLocalDate();
        if (value instanceof Instant i) return LocalDate.ofInstant(i, ZoneOffset.UTC);
        return LocalDate.parse(value.toString().substring(0, 10));
    }

    public static long toLong(Object value) {
        if (value == null) return 0L;
        if (value instanceof Number n) return n.longValue();
        return Long.parseLong(value.toString());
    }

    public static double toDouble(Object value) {
        if (value == null) return 0.0;
        if (value instanceof BigDecimal b) return b.doubleValue();
        if (value instanceof Number n) return n.doubleValue();
        return Double.parseDouble(value.toString());
    }

    public static double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
