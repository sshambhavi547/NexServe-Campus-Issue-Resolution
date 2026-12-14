package com.nexserve.ticket;

import com.nexserve.user.Role;
import com.nexserve.security.UserPrincipal;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.Instant;
import java.util.UUID;

public final class TicketSpecifications {
    private TicketSpecifications() {}

    public static Specification<Ticket> hasStatus(TicketStatus status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<Ticket> hasPriority(TicketPriority priority) {
        return (root, query, cb) -> priority == null ? null : cb.equal(root.get("priority"), priority);
    }

    public static Specification<Ticket> inDepartmentNamed(String departmentName) {
        return (root, query, cb) -> (departmentName == null || departmentName.isBlank())
                ? null
                : cb.equal(cb.lower(root.get("department").get("name")), departmentName.toLowerCase());
    }

    public static Specification<Ticket> inDepartmentId(UUID departmentId) {
        return (root, query, cb) ->
                departmentId == null ? null : cb.equal(root.get("department").get("id"), departmentId);
    }

    public static Specification<Ticket> createdBy(UUID userId) {
        return (root, query, cb) ->
                userId == null ? null : cb.equal(root.get("createdBy").get("id"), userId);
    }

    public static Specification<Ticket> assignedTo(UUID userId) {
        return (root, query, cb) ->
                userId == null ? null : cb.equal(root.get("assignedTo").get("id"), userId);
    }

    public static Specification<Ticket> createdBetween(Instant from, Instant to) {
        return (root, query, cb) -> {
            if (from == null && to == null) return null;
            if (from == null) return cb.lessThanOrEqualTo(root.get("createdAt"), to);
            if (to == null) return cb.greaterThanOrEqualTo(root.get("createdAt"), from);
            return cb.between(root.get("createdAt"), from, to);
        };
    }

    public static Specification<Ticket> matchesSearch(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) return null;
            String needle = "%" + search.toLowerCase().trim() + "%";
            Predicate title = cb.like(cb.lower(root.get("title")), needle);
            Predicate description = cb.like(cb.lower(root.get("description")), needle);
            Predicate category = cb.like(cb.lower(root.get("category")), needle);
            Predicate reference = cb.like(cb.lower(root.get("reference")), needle);
            return cb.or(title, description, category, reference);
        };
    }

    public static Specification<Ticket> visibleTo(UserPrincipal principal) {
        return (root, query, cb) -> {
            Role role = principal.getRole();
            if (role == Role.ADMIN) {
                return null;
            }
            if (role == Role.STUDENT) {
                return cb.equal(root.get("createdBy").get("id"), principal.getId());
            }
            if (role == Role.STAFF) {
                if (principal.getDepartmentId() == null) {
                    return cb.equal(root.get("assignedTo").get("id"), principal.getId());
                }
                return cb.or(
                        cb.equal(root.get("assignedTo").get("id"), principal.getId()),
                        cb.and(
                                cb.equal(root.get("department").get("id"), principal.getDepartmentId()),
                                cb.isNull(root.get("assignedTo"))));
            }
            if (principal.getDepartmentId() == null) {
                return cb.disjunction();
            }
            return cb.equal(root.get("department").get("id"), principal.getDepartmentId());
        };
    }
}
