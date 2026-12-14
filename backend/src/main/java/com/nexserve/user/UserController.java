package com.nexserve.user;

import com.nexserve.common.PageResponse;
import com.nexserve.security.CurrentUser;
import com.nexserve.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users")
@PreAuthorize("hasAnyRole('DEPARTMENT','HEAD','ADMIN')")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @Operation(summary = "List users; scoped to the caller's department unless they are an admin")
    public PageResponse<UserDtos.ManagedUser> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @CurrentUser UserPrincipal principal) {
        return userService.list(page, pageSize, principal);
    }

    @GetMapping("/assignable")
    @Operation(summary = "Staff who can take a ticket, ordered by lightest current load")
    public List<UserDtos.AssigneeOption> assignable(
            @RequestParam(required = false) UUID departmentId, @CurrentUser UserPrincipal principal) {
        UUID target = departmentId != null ? departmentId : principal.getDepartmentId();
        return target == null ? List.of() : userService.assignableStaff(target);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Fetch a single user")
    public UserDtos.ManagedUser getById(@PathVariable UUID id) {
        return userService.getById(id);
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Update a user's name, role, department or active flag")
    public UserDtos.ManagedUser update(@PathVariable UUID id,
            @Valid @RequestBody UserDtos.UpdateUserRequest request, @CurrentUser UserPrincipal principal) {
        return userService.update(id, request, principal);
    }

    @PostMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deactivate a user account")
    public ResponseEntity<Void> deactivate(@PathVariable UUID id, @CurrentUser UserPrincipal principal) {
        userService.deactivate(id, principal);
        return ResponseEntity.noContent().build();
    }
}
