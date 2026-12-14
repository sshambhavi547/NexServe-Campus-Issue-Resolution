package com.nexserve.ticket;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class TicketDtos {
    private TicketDtos() {}

    public record TicketLocation(String building, String floor, String room) {
        public boolean isEmpty() {
            return (building == null || building.isBlank())
                    && (floor == null || floor.isBlank())
                    && (room == null || room.isBlank());
        }
    }

    public record UserRef(String id, String name) {}

    public record TicketView(
            String id, String reference, String title, String description, String category,
            String department, TicketPriority priority, TicketStatus status,
            TicketLocation location, UserRef createdBy, UserRef assignedTo,
            boolean slaBreached, Instant createdAt, Instant updatedAt,
            Instant resolvedAt, Instant slaDeadline
    ) {
        public static TicketView from(Ticket t) {
            TicketLocation location = new TicketLocation(t.getBuilding(), t.getFloor(), t.getRoom());
            return new TicketView(
                    t.getId().toString(), t.getReference(), t.getTitle(), t.getDescription(),
                    t.getCategory(), t.getDepartment() == null ? null : t.getDepartment().getName(),
                    t.getPriority(), t.getStatus(), location.isEmpty() ? null : location,
                    new UserRef(t.getCreatedBy().getId().toString(), t.getCreatedBy().getName()),
                    t.getAssignedTo() == null ? null
                            : new UserRef(t.getAssignedTo().getId().toString(), t.getAssignedTo().getName()),
                    t.isSlaBreached(), t.getCreatedAt(), t.getUpdatedAt(),
                    t.getResolvedAt(), t.getSlaDeadline());
        }
    }

    public record CreateTicketRequest(
            @NotBlank @Size(min = 5, max = 200) String title,
            @NotBlank @Size(min = 10, max = 5000) String description,
            @NotBlank @Size(max = 80) String category,
            TicketLocation location,
            TicketPriority priority
    ) {}

    public record UpdateStatusRequest(@NotNull TicketStatus status, @Size(max = 400) String note) {}
    public record AssignRequest(@NotBlank String assigneeId) {}
    public record CreateCommentRequest(@NotBlank @Size(max = 4000) String message, Boolean internal) {}

    public record CommentView(
            String id, String ticketId, String userId, String userName,
            String message, boolean internal, Instant createdAt
    ) {
        public static CommentView from(TicketComment c) {
            return new CommentView(
                    c.getId().toString(), c.getTicket().getId().toString(),
                    c.getUser().getId().toString(), c.getUser().getName(),
                    c.getMessage(), c.isInternal(), c.getCreatedAt());
        }
    }

    public record HistoryView(
            String id, String ticketId, TicketStatus oldStatus, TicketStatus newStatus,
            String note, String changedBy, Instant changedAt
    ) {
        public static HistoryView from(TicketHistory h) {
            return new HistoryView(
                    h.getId().toString(), h.getTicket().getId().toString(),
                    h.getOldStatus(), h.getNewStatus(), h.getNote(),
                    h.getChangedBy() == null ? "System" : h.getChangedBy().getName(),
                    h.getChangedAt());
        }
    }

    public record TicketFilters(
            TicketStatus status, String department, TicketPriority priority,
            String dateFrom, String dateTo, String search,
            Integer page, Integer pageSize, String sortBy, String scope
    ) {}
}
