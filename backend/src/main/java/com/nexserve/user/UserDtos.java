package com.nexserve.user;

import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class UserDtos {
    private UserDtos() {}

    public record ManagedUser(
            String id, String name, String email, Role role,
            String departmentId, String departmentName, boolean active, Instant createdAt
    ) {
        public static ManagedUser from(User u) {
            return new ManagedUser(
                    u.getId().toString(), u.getName(), u.getEmail(), u.getRole(),
                    u.getDepartment() == null ? null : u.getDepartment().getId().toString(),
                    u.getDepartment() == null ? null : u.getDepartment().getName(),
                    u.isActive(), u.getCreatedAt());
        }
    }

    public record UpdateUserRequest(
            @Size(min = 2, max = 120) String name, Role role, String departmentId, Boolean active
    ) {}

    public record AssigneeOption(String id, String name, String email, long openTickets) {}
}
