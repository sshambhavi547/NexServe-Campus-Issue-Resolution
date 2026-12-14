package com.nexserve.security;

import com.nexserve.common.ApiException;
import com.nexserve.department.Department;
import com.nexserve.department.DepartmentRepository;
import com.nexserve.user.Role;
import com.nexserve.user.User;
import com.nexserve.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;

    public AuthService(UserRepository userRepository, DepartmentRepository departmentRepository,
                       RefreshTokenRepository refreshTokenRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, JwtProperties jwtProperties) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.jwtProperties = jwtProperties;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw ApiException.conflict("An account with that email already exists");
        }
        if (request.role() != Role.STUDENT && request.role() != Role.STAFF) {
            throw ApiException.badRequest("Only student and staff accounts can self-register");
        }

        Department department = null;
        if (request.departmentId() != null && !request.departmentId().isBlank()) {
            department = departmentRepository.findById(UUID.fromString(request.departmentId()))
                    .orElseThrow(() -> ApiException.notFound("Department"));
        }
        if (request.role() == Role.STAFF && department == null) {
            throw ApiException.badRequest("Staff accounts must belong to a department");
        }

        User user = new User(
                request.name().trim(), request.email().trim().toLowerCase(),
                passwordEncoder.encode(request.password()), request.role(), department);

        userRepository.save(user);
        log.info("Registered new {} account: {}", user.getRole(), user.getEmail());
        return issueTokens(user);
    }

    @Transactional
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new ApiException(
                        org.springframework.http.HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (!user.isActive()) {
            throw ApiException.forbidden("This account has been deactivated");
        }
        return issueTokens(user);
    }

    @Transactional
    public AuthDtos.AuthResponse refresh(String rawRefreshToken) {
        String hash = hash(rawRefreshToken);
        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new ApiException(
                        org.springframework.http.HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (!stored.isUsable()) {
            throw new ApiException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED, "Refresh token expired");
        }
        stored.revoke();
        return issueTokens(stored.getUser());
    }

    @Transactional
    public void logout(UUID userId) {
        refreshTokenRepository.revokeAllForUser(userId);
    }

    @Transactional(readOnly = true)
    public void forgotPassword(String email) {
        userRepository.findByEmailIgnoreCase(email).ifPresent(user ->
                log.info("Password reset requested for {} (email delivery not configured)",
                        user.getEmail()));
    }

    private AuthDtos.AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefresh = generateRefreshToken();

        refreshTokenRepository.save(new RefreshToken(
                user, hash(rawRefresh),
                Instant.now().plus(Duration.ofDays(jwtProperties.getRefreshTokenDays()))));

        return new AuthDtos.AuthResponse(accessToken, rawRefresh, AuthDtos.AuthUser.from(user));
    }

    private String generateRefreshToken() {
        byte[] bytes = new byte[48];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hash(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
