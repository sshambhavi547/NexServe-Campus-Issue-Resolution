package com.nexserve.security;

import com.nexserve.user.Role;
import com.nexserve.user.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotNull Role role,
            String departmentId
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record AuthUser(
            String id, String name, String email, Role role, String departmentId, String avatarUrl
    ) {
        public static AuthUser from(User user) {
            return new AuthUser(
                    user.getId().toString(), user.getName(), user.getEmail(), user.getRole(),
                    user.getDepartment() == null ? null : user.getDepartment().getId().toString(),
                    user.getAvatarUrl());
        }
    }

    public record AuthResponse(String token, String refreshToken, AuthUser user) {}
}
