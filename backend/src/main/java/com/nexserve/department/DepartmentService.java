package com.nexserve.department;

import com.nexserve.analytics.AnalyticsService;
import com.nexserve.common.ApiException;
import com.nexserve.ticket.TicketRepository;
import com.nexserve.ticket.TicketStatus;
import com.nexserve.user.Role;
import com.nexserve.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class DepartmentService {
    private static final List<TicketStatus> CLOSED = List.of(TicketStatus.RESOLVED, TicketStatus.CANCELLED);

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;

    public DepartmentService(DepartmentRepository departmentRepository, UserRepository userRepository,
                             TicketRepository ticketRepository) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public List<DepartmentDtos.DepartmentView> list() {
        return departmentRepository.findAll().stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentDtos.DepartmentView getById(UUID id) {
        return departmentRepository.findById(id).map(this::toView)
                .orElseThrow(() -> ApiException.notFound("Department"));
    }

    @Transactional(readOnly = true)
    public List<DepartmentDtos.DepartmentPerformance> performance() {
        return ticketRepository.departmentPerformance().stream()
                .map(row -> new DepartmentDtos.DepartmentPerformance(
                        String.valueOf(row[0]), (String) row[1],
                        AnalyticsService.toLong(row[2]),
                        AnalyticsService.round(AnalyticsService.toDouble(row[3])),
                        AnalyticsService.toLong(row[4])))
                .toList();
    }

    private DepartmentDtos.DepartmentView toView(Department d) {
        long staffCount = userRepository.countByDepartmentIdAndRoleAndActiveTrue(d.getId(), Role.STAFF);
        long openTickets = ticketRepository.countByDepartmentIdAndStatusNotIn(d.getId(), CLOSED);
        return new DepartmentDtos.DepartmentView(
                d.getId().toString(), d.getName(),
                d.getHead() == null ? null : d.getHead().getId().toString(),
                d.getHead() == null ? null : d.getHead().getName(),
                staffCount, openTickets);
    }
}
