package com.nexserve.ticket;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface TicketRepository
        extends JpaRepository<Ticket, UUID>, JpaSpecificationExecutor<Ticket> {

    long countByStatus(TicketStatus status);
    long countByStatusNotIn(List<TicketStatus> statuses);
    long countByAssignedToIdAndStatusNotIn(UUID assigneeId, List<TicketStatus> statuses);
    long countByDepartmentIdAndStatusNotIn(UUID departmentId, List<TicketStatus> statuses);

    @Query("""
            SELECT t FROM Ticket t
            WHERE t.slaBreached = false
              AND t.slaDeadline IS NOT NULL
              AND t.slaDeadline < :now
              AND t.status NOT IN (com.nexserve.ticket.TicketStatus.RESOLVED,
                                   com.nexserve.ticket.TicketStatus.CANCELLED)
            """)
    List<Ticket> findBreachedOpenTickets(@Param("now") Instant now);

    @Query("SELECT t.status, COUNT(t) FROM Ticket t GROUP BY t.status")
    List<Object[]> countGroupedByStatus();

    @Query("""
            SELECT t.status, COUNT(t) FROM Ticket t
            WHERE t.department.id = :departmentId
            GROUP BY t.status
            """)
    List<Object[]> countGroupedByStatusForDepartment(@Param("departmentId") UUID departmentId);

    @Query("SELECT t.status, COUNT(t) FROM Ticket t WHERE t.createdBy.id = :userId GROUP BY t.status")
    List<Object[]> countGroupedByStatusForCreator(@Param("userId") UUID userId);

    @Query("SELECT t.status, COUNT(t) FROM Ticket t WHERE t.assignedTo.id = :userId GROUP BY t.status")
    List<Object[]> countGroupedByStatusForAssignee(@Param("userId") UUID userId);

    @Query(value = """
            SELECT CAST(t.created_at AS date) AS day, COUNT(*)
            FROM tickets t
            WHERE t.created_at >= :since
            GROUP BY day
            ORDER BY day
            """, nativeQuery = true)
    List<Object[]> countCreatedPerDay(@Param("since") Instant since);

    @Query(value = """
            SELECT CAST(t.resolved_at AS date) AS day, COUNT(*)
            FROM tickets t
            WHERE t.resolved_at >= :since
            GROUP BY day
            ORDER BY day
            """, nativeQuery = true)
    List<Object[]> countResolvedPerDay(@Param("since") Instant since);

    @Query(value = """
            SELECT d.id, d.name,
                   COUNT(*) FILTER (WHERE t.status NOT IN ('RESOLVED', 'CANCELLED')) AS open_count,
                   COUNT(*) FILTER (WHERE t.status = 'RESOLVED') AS resolved_count
            FROM departments d
            LEFT JOIN tickets t ON t.department_id = d.id
            GROUP BY d.id, d.name
            ORDER BY d.name
            """, nativeQuery = true)
    List<Object[]> countOpenAndResolvedPerDepartment();

    @Query(value = """
            SELECT d.id, d.name,
                   COUNT(*) FILTER (WHERE t.status = 'RESOLVED') AS resolved_count,
                   COALESCE(AVG(EXTRACT(EPOCH FROM (t.resolved_at - t.created_at)) / 3600.0)
                            FILTER (WHERE t.resolved_at IS NOT NULL), 0) AS avg_hours,
                   COUNT(*) FILTER (WHERE t.sla_breached = TRUE) AS sla_violations
            FROM departments d
            LEFT JOIN tickets t ON t.department_id = d.id
            GROUP BY d.id, d.name
            ORDER BY d.name
            """, nativeQuery = true)
    List<Object[]> departmentPerformance();

    @Query(value = """
            SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (t.resolved_at - t.created_at)) / 3600.0), 0)
            FROM tickets t WHERE t.resolved_at IS NOT NULL
            """, nativeQuery = true)
    Double averageResolutionHours();

    long countBySlaBreachedTrue();
    long countByCreatedByIdAndSlaBreachedTrue(UUID userId);
    long countByAssignedToIdAndSlaBreachedTrue(UUID userId);
    long countByDepartmentIdAndSlaBreachedTrue(UUID departmentId);
    long countByCreatedById(UUID userId);
    long countByAssignedToId(UUID userId);
    long countByDepartmentId(UUID departmentId);
}
