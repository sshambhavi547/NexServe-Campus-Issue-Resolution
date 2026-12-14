package com.nexserve.ticket;

import com.nexserve.common.ApiException;
import com.nexserve.common.PageResponse;
import com.nexserve.notification.NotificationService;
import com.nexserve.notification.NotificationType;
import com.nexserve.realtime.RealtimeEvent;
import com.nexserve.realtime.RealtimePublisher;
import com.nexserve.security.UserPrincipal;
import com.nexserve.user.Role;
import com.nexserve.user.User;
import com.nexserve.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class TicketService {
    private static final Logger log = LoggerFactory.getLogger(TicketService.class);
    private static final List<TicketStatus> CLOSED_STATES =
            List.of(TicketStatus.RESOLVED, TicketStatus.CANCELLED);

    private final TicketRepository ticketRepository;
    private final TicketCommentRepository commentRepository;
    private final TicketHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final TriageService triageService;
    private final NotificationService notificationService;
    private final RealtimePublisher realtimePublisher;
    private final AtomicLong referenceCounter = new AtomicLong(-1);

    public TicketService(TicketRepository ticketRepository, TicketCommentRepository commentRepository,
                         TicketHistoryRepository historyRepository, UserRepository userRepository,
                         TriageService triageService, NotificationService notificationService,
                         RealtimePublisher realtimePublisher) {
        this.ticketRepository = ticketRepository;
        this.commentRepository = commentRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.triageService = triageService;
        this.notificationService = notificationService;
        this.realtimePublisher = realtimePublisher;
    }

    @Transactional
    public TicketDtos.TicketView create(TicketDtos.CreateTicketRequest request, UserPrincipal principal) {
        User creator = loadUser(principal.getId());

        Ticket ticket = new Ticket(nextReference(), request.title().trim(), request.description().trim(),
                request.category().trim(), creator);

        if (request.location() != null && !request.location().isEmpty()) {
            ticket.setBuilding(blankToNull(request.location().building()));
            ticket.setFloor(blankToNull(request.location().floor()));
            ticket.setRoom(blankToNull(request.location().room()));
        }

        triageService.routeToDepartment(ticket.getCategory()).ifPresent(ticket::setDepartment);
        TicketPriority priority = triageService.inferPriority(
                ticket.getTitle(), ticket.getDescription(), ticket.getCategory(), request.priority());
        ticket.setPriority(priority);
        ticket.setStatus(TicketStatus.PENDING);

        Ticket saved = ticketRepository.save(ticket);
        saved.setSlaDeadline(triageService.computeSlaDeadline(priority, saved.getCreatedAt()));

        historyRepository.save(new TicketHistory(saved, null, TicketStatus.PENDING, creator, "Ticket raised"));

        autoAssign(saved).ifPresent(assignee -> {
            saved.setAssignedTo(assignee);
            notificationService.notifyUser(assignee, saved, NotificationType.TICKET_ASSIGNED,
                    "New %s ticket assigned to you: %s".formatted(priority, saved.getTitle()));
        });

        TicketDtos.TicketView view = TicketDtos.TicketView.from(saved);
        realtimePublisher.broadcastTicketEvent(RealtimeEvent.TICKET_CREATED, view);
        if (saved.getDepartment() != null) {
            realtimePublisher.sendToDepartment(saved.getDepartment().getId(), RealtimeEvent.TICKET_CREATED, view);
        }

        log.info("Ticket {} created by {} -> {} / {}", saved.getReference(), creator.getEmail(),
                saved.getDepartment() == null ? "unrouted" : saved.getDepartment().getName(), priority);
        return view;
    }

    @Transactional(readOnly = true)
    public PageResponse<TicketDtos.TicketView> list(TicketDtos.TicketFilters filters, UserPrincipal principal) {
        Specification<Ticket> spec = Specification
                .where(TicketSpecifications.visibleTo(principal))
                .and(TicketSpecifications.hasStatus(filters.status()))
                .and(TicketSpecifications.hasPriority(filters.priority()))
                .and(TicketSpecifications.inDepartmentNamed(filters.department()))
                .and(TicketSpecifications.matchesSearch(filters.search()))
                .and(TicketSpecifications.createdBetween(
                        parseDate(filters.dateFrom(), true), parseDate(filters.dateTo(), false)));

        if ("mine".equalsIgnoreCase(filters.scope())) {
            spec = principal.getRole() == Role.STUDENT
                    ? spec.and(TicketSpecifications.createdBy(principal.getId()))
                    : spec.and(TicketSpecifications.assignedTo(principal.getId()));
        }
        if ("unassigned".equalsIgnoreCase(filters.scope())) {
            spec = spec.and((root, query, cb) -> cb.isNull(root.get("assignedTo")));
        }

        int page = Math.max(1, filters.page() == null ? 1 : filters.page());
        int size = Math.min(100, Math.max(1, filters.pageSize() == null ? 20 : filters.pageSize()));

        Page<Ticket> result = ticketRepository.findAll(spec, PageRequest.of(page - 1, size, sortFor(filters.sortBy())));
        return PageResponse.from(result, TicketDtos.TicketView::from);
    }

    @Transactional(readOnly = true)
    public TicketDtos.TicketView getById(UUID id, UserPrincipal principal) {
        Ticket ticket = loadTicket(id);
        assertCanView(ticket, principal);
        return TicketDtos.TicketView.from(ticket);
    }

    @Transactional(readOnly = true)
    public List<TicketDtos.CommentView> listComments(UUID ticketId, UserPrincipal principal) {
        Ticket ticket = loadTicket(ticketId);
        assertCanView(ticket, principal);
        List<TicketComment> comments = principal.getRole() == Role.STUDENT
                ? commentRepository.findByTicketIdAndInternalFalseOrderByCreatedAtAsc(ticketId)
                : commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
        return comments.stream().map(TicketDtos.CommentView::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TicketDtos.HistoryView> listHistory(UUID ticketId, UserPrincipal principal) {
        Ticket ticket = loadTicket(ticketId);
        assertCanView(ticket, principal);
        return historyRepository.findByTicketIdOrderByChangedAtAsc(ticketId).stream()
                .map(TicketDtos.HistoryView::from)
                .toList();
    }

    @Transactional
    public TicketDtos.TicketView updateStatus(UUID ticketId, TicketDtos.UpdateStatusRequest request,
                                              UserPrincipal principal) {
        Ticket ticket = loadTicket(ticketId);
        assertCanWork(ticket, principal);

        TicketStatus current = ticket.getStatus();
        TicketStatus next = request.status();

        if (current == next) {
            return TicketDtos.TicketView.from(ticket);
        }
        if (!current.allowedTransitions().contains(next)) {
            throw ApiException.badRequest("Cannot move a ticket from %s to %s".formatted(current, next));
        }
        if (principal.getRole() == Role.STUDENT && next != TicketStatus.CANCELLED) {
            throw ApiException.forbidden("Students can only cancel their own tickets");
        }

        ticket.setStatus(next);
        if (next.isTerminal()) {
            ticket.setResolvedAt(Instant.now());
        }
        if (next == TicketStatus.ESCALATED && ticket.getEscalatedAt() == null) {
            ticket.setEscalatedAt(Instant.now());
        }

        User actor = loadUser(principal.getId());
        historyRepository.save(new TicketHistory(ticket, current, next, actor, request.note()));

        String message = "Ticket %s is now %s".formatted(ticket.getReference(), next);
        notificationService.notifyUser(ticket.getCreatedBy(), ticket, NotificationType.STATUS_CHANGED, message);
        if (ticket.getAssignedTo() != null && !ticket.getAssignedTo().getId().equals(principal.getId())) {
            notificationService.notifyUser(ticket.getAssignedTo(), ticket, NotificationType.STATUS_CHANGED, message);
        }

        TicketDtos.TicketView view = TicketDtos.TicketView.from(ticket);
        realtimePublisher.broadcastTicketEvent(RealtimeEvent.TICKET_UPDATED, view);
        if (ticket.getDepartment() != null) {
            realtimePublisher.sendToDepartment(ticket.getDepartment().getId(), RealtimeEvent.TICKET_UPDATED, view);
        }
        return view;
    }

    @Transactional
    public TicketDtos.TicketView assign(UUID ticketId, String assigneeId, UserPrincipal principal) {
        Ticket ticket = loadTicket(ticketId);

        if (principal.getRole() == Role.STUDENT) {
            throw ApiException.forbidden("Students cannot assign tickets");
        }
        assertCanWork(ticket, principal);

        User assignee = loadUser(UUID.fromString(assigneeId));
        if (!assignee.isActive()) {
            throw ApiException.badRequest("That user account is deactivated");
        }
        if (!assignee.getRole().isResolver()) {
            throw ApiException.badRequest("Tickets can only be assigned to staff or department users");
        }
        if (principal.getRole() != Role.ADMIN && assignee.getDepartment() != null
                && principal.getDepartmentId() != null
                && !assignee.getDepartment().getId().equals(principal.getDepartmentId())) {
            throw ApiException.forbidden("You can only assign tickets within your department");
        }

        User previous = ticket.getAssignedTo();
        ticket.setAssignedTo(assignee);

        if (ticket.getStatus() == TicketStatus.PENDING) {
            ticket.setStatus(TicketStatus.ACKNOWLEDGED);
            historyRepository.save(new TicketHistory(ticket, TicketStatus.PENDING, TicketStatus.ACKNOWLEDGED,
                    loadUser(principal.getId()), "Assigned to " + assignee.getName()));
        }

        notificationService.notifyUser(assignee, ticket, NotificationType.TICKET_ASSIGNED,
                "Ticket %s has been assigned to you".formatted(ticket.getReference()));
        if (previous != null && !previous.getId().equals(assignee.getId())) {
            notificationService.notifyUser(previous, ticket, NotificationType.TICKET_ASSIGNED,
                    "Ticket %s was reassigned".formatted(ticket.getReference()));
        }

        TicketDtos.TicketView view = TicketDtos.TicketView.from(ticket);
        realtimePublisher.broadcastTicketEvent(RealtimeEvent.TICKET_ASSIGNED, view);
        if (ticket.getDepartment() != null) {
            realtimePublisher.sendToDepartment(ticket.getDepartment().getId(), RealtimeEvent.TICKET_ASSIGNED, view);
        }
        return view;
    }

    @Transactional
    public TicketDtos.CommentView addComment(UUID ticketId, TicketDtos.CreateCommentRequest request,
                                             UserPrincipal principal) {
        Ticket ticket = loadTicket(ticketId);
        assertCanView(ticket, principal);

        boolean internal = Boolean.TRUE.equals(request.internal());
        if (internal && principal.getRole() == Role.STUDENT) {
            throw ApiException.forbidden("Students cannot post internal notes");
        }

        User author = loadUser(principal.getId());
        TicketComment comment = commentRepository.save(
                new TicketComment(ticket, author, request.message().trim(), internal));

        String message = "%s commented on %s".formatted(author.getName(), ticket.getReference());
        if (!ticket.getCreatedBy().getId().equals(author.getId()) && !internal) {
            notificationService.notifyUser(ticket.getCreatedBy(), ticket, NotificationType.NEW_COMMENT, message);
        }
        if (ticket.getAssignedTo() != null && !ticket.getAssignedTo().getId().equals(author.getId())) {
            notificationService.notifyUser(ticket.getAssignedTo(), ticket, NotificationType.NEW_COMMENT, message);
        }

        TicketDtos.CommentView view = TicketDtos.CommentView.from(comment);
        realtimePublisher.broadcastTicketEvent(RealtimeEvent.TICKET_COMMENTED, view);
        return view;
    }

    private Optional<User> autoAssign(Ticket ticket) {
        if (ticket.getDepartment() == null) {
            return Optional.empty();
        }
        List<User> candidates = userRepository.findLeastLoadedStaff(ticket.getDepartment().getId(), PageRequest.of(0, 1));
        return candidates.isEmpty() ? Optional.empty() : Optional.of(candidates.get(0));
    }

    private void assertCanView(Ticket ticket, UserPrincipal principal) {
        Role role = principal.getRole();
        if (role == Role.ADMIN) return;

        if (role == Role.STUDENT) {
            if (!ticket.getCreatedBy().getId().equals(principal.getId())) {
                throw ApiException.forbidden("You can only view tickets you raised");
            }
            return;
        }
        boolean ownQueue = ticket.getAssignedTo() != null && ticket.getAssignedTo().getId().equals(principal.getId());
        boolean sameDepartment = ticket.getDepartment() != null
                && ticket.getDepartment().getId().equals(principal.getDepartmentId());

        if (!ownQueue && !sameDepartment) {
            throw ApiException.forbidden("That ticket is outside your department");
        }
    }

    private void assertCanWork(Ticket ticket, UserPrincipal principal) {
        assertCanView(ticket, principal);
        if (principal.getRole() == Role.STAFF
                && (ticket.getAssignedTo() == null || !ticket.getAssignedTo().getId().equals(principal.getId()))) {
            throw ApiException.forbidden("This ticket is not in your queue");
        }
    }

    private Sort sortFor(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return Sort.by(Sort.Direction.DESC, "createdAt");
        }
        return switch (sortBy) {
            case "slaDeadline" -> Sort.by(Sort.Direction.ASC, "slaDeadline");
            case "priority" -> Sort.by(Sort.Direction.DESC, "priorityWeight").and(Sort.by(Sort.Direction.DESC, "createdAt"));
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    private Instant parseDate(String value, boolean startOfDay) {
        if (value == null || value.isBlank()) return null;
        try {
            LocalDate date = LocalDate.parse(value.substring(0, 10));
            return startOfDay
                    ? date.atStartOfDay(ZoneOffset.UTC).toInstant()
                    : date.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        } catch (Exception ex) {
            throw ApiException.badRequest("Dates must be in YYYY-MM-DD format");
        }
    }

    private synchronized String nextReference() {
        if (referenceCounter.get() < 0) {
            referenceCounter.set(ticketRepository.count());
        }
        return "NS-%06d".formatted(referenceCounter.incrementAndGet());
    }

    private Ticket loadTicket(UUID id) {
        return ticketRepository.findById(id).orElseThrow(() -> ApiException.notFound("Ticket"));
    }

    private User loadUser(UUID id) {
        return userRepository.findById(id).orElseThrow(() -> ApiException.notFound("User"));
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    public static List<TicketStatus> closedStates() {
        return CLOSED_STATES;
    }
}
