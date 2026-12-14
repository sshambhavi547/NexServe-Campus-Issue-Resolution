package com.nexserve.ticket;

import com.nexserve.user.User;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ticket_comments")
public class TicketComment {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(columnDefinition = "uuid")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, columnDefinition = "text")
    private String message;

    @Column(nullable = false)
    private boolean internal = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected TicketComment() {}

    public TicketComment(Ticket ticket, User user, String message, boolean internal) {
        this.ticket = ticket;
        this.user = user;
        this.message = message;
        this.internal = internal;
    }

    public UUID getId() { return id; }
    public Ticket getTicket() { return ticket; }
    public User getUser() { return user; }
    public String getMessage() { return message; }
    public boolean isInternal() { return internal; }
    public Instant getCreatedAt() { return createdAt; }
}
