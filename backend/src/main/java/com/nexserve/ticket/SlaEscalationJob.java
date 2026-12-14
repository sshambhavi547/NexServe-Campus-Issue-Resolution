package com.nexserve.ticket;

import com.nexserve.department.Department;
import com.nexserve.notification.NotificationService;
import com.nexserve.notification.NotificationType;
import com.nexserve.realtime.RealtimeEvent;
import com.nexserve.realtime.RealtimePublisher;
import com.nexserve.user.Role;
import com.nexserve.user.User;
import com.nexserve.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
public class SlaEscalationJob {
    private static final Logger log = LoggerFactory.getLogger(SlaEscalationJob.class);

    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final RealtimePublisher realtimePublisher;

    public SlaEscalationJob(TicketRepository ticketRepository, TicketHistoryRepository historyRepository,
                            UserRepository userRepository, NotificationService notificationService,
                            RealtimePublisher realtimePublisher) {
        this.ticketRepository = ticketRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.realtimePublisher = realtimePublisher;
    }

    @Scheduled(cron = "${nexserve.sla.scan-cron}")
    @Transactional
    public void escalateBreachedTickets() {
        List<Ticket> breached = ticketRepository.findBreachedOpenTickets(Instant.now());
        if (breached.isEmpty()) {
            return;
        }
        log.info("SLA scan found {} breached ticket(s)", breached.size());

        for (Ticket ticket : breached) {
            ticket.setSlaBreached(true);

            TicketStatus previous = ticket.getStatus();
            if (previous != TicketStatus.ESCALATED) {
                ticket.setStatus(TicketStatus.ESCALATED);
                ticket.setEscalatedAt(Instant.now());
                historyRepository.save(new TicketHistory(ticket, previous, TicketStatus.ESCALATED, null,
                        "Auto-escalated: SLA deadline passed"));
            }

            String message = "SLA breached on ticket %s (%s priority)"
                    .formatted(ticket.getReference(), ticket.getPriority());

            if (ticket.getAssignedTo() != null) {
                notificationService.notifyUser(ticket.getAssignedTo(), ticket, NotificationType.SLA_BREACHED, message);
            }
            notifyDepartmentLeads(ticket, message);
            notificationService.notifyUser(ticket.getCreatedBy(), ticket, NotificationType.ESCALATED,
                    "Your ticket %s has been escalated".formatted(ticket.getReference()));

            TicketDtos.TicketView view = TicketDtos.TicketView.from(ticket);
            realtimePublisher.broadcastTicketEvent(RealtimeEvent.SLA_BREACHED, view);
            if (ticket.getDepartment() != null) {
                realtimePublisher.sendToDepartment(ticket.getDepartment().getId(), RealtimeEvent.SLA_BREACHED, view);
            }
        }
    }

    private void notifyDepartmentLeads(Ticket ticket, String message) {
        Department department = ticket.getDepartment();
        if (department == null) {
            return;
        }
        if (department.getHead() != null) {
            notificationService.notifyUser(department.getHead(), ticket, NotificationType.SLA_BREACHED, message);
        }
        List<User> coordinators = userRepository.findByDepartmentIdAndRoleAndActiveTrue(department.getId(), Role.DEPARTMENT);
        for (User coordinator : coordinators) {
            notificationService.notifyUser(coordinator, ticket, NotificationType.SLA_BREACHED, message);
        }
    }
}
