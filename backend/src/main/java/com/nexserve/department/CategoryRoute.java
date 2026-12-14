package com.nexserve.department;

import com.nexserve.ticket.TicketPriority;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "category_routes")
public class CategoryRoute {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(columnDefinition = "uuid")
    private UUID id;

    @Column(nullable = false, unique = true, length = 80)
    private String category;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Enumerated(EnumType.STRING)
    @Column(name = "default_priority", nullable = false, length = 20)
    private TicketPriority defaultPriority = TicketPriority.MEDIUM;

    protected CategoryRoute() {}

    public UUID getId() { return id; }
    public String getCategory() { return category; }
    public Department getDepartment() { return department; }
    public TicketPriority getDefaultPriority() { return defaultPriority; }
}
