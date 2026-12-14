package com.nexserve.user;

import com.nexserve.common.ApiException;
import com.nexserve.common.PageResponse;
import com.nexserve.department.Department;
import com.nexserve.department.DepartmentRepository;
import com.nexserve.security.UserPrincipal;
import com.nexserve.ticket.TicketRepository;
import com.nexserve.ticket.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class UserService {
    private static final List<TicketStatus> CLOSED = List.of(TicketStatus.RESOLVED, TicketStatus.CANCELLED);

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final TicketRepository ticketRepository;

    public UserService(UserRepository userRepository, DepartmentRepository departmentRepository,
                       TicketRepository ticketRepository) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserDtos.ManagedUser> list(int page, int pageSize, UserPrincipal principal) {
        int p = Math.max(1, page);
        int size = Math.min(100, Math.max(1, pageSize));
        var pageable = PageRequest.of(p - 1, size, Sort.by("name"));

        Page<User> result = principal.getRole().isGlobal()
                ? userRepository.findAll(pageable)
                : userRepository.findByDepartmentId(principal.getDepartmentId(), pageable);

        return PageResponse.from(result, UserDtos.ManagedUser::from);
    }

    @Transactional(readOnly = true)
    public UserDtos.ManagedUser getById(UUID id) {
        return userRepository.findById(id).map(UserDtos.ManagedUser::from)
                .orElseThrow(() -> ApiException.notFound("User"));
    }

    @Transactional(readOnly = true)
    public List<UserDtos.AssigneeOption> assignableStaff(UUID departmentId) {
        return userRepository.findByDepartmentIdAndRoleAndActiveTrue(departmentId, Role.STAFF)
                .stream()
                .map(u -> new UserDtos.AssigneeOption(u.getId().toString(), u.getName(), u.getEmail(),
                        ticketRepository.countByAssignedToIdAndStatusNotIn(u.getId(), CLOSED)))
                .sorted((a, b) -> Long.compare(a.openTickets(), b.openTickets()))
                .toList();
    }

    @Transactional
    public UserDtos.ManagedUser update(UUID id, UserDtos.UpdateUserRequest request, UserPrincipal principal) {
        User user = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("User"));

        if (request.name() != null && !request.name().isBlank()) {
            user.setName(request.name().trim());
        }
        if (request.role() != null) {
            if (!principal.getRole().isGlobal()) {
                throw ApiException.forbidden("Only an admin can change a user's role");
            }
            user.setRole(request.role());
        }
        if (request.departmentId() != null) {
            if (request.departmentId().isBlank()) {
                user.setDepartment(null);
            } else {
                Department department = departmentRepository.findById(UUID.fromString(request.departmentId()))
                        .orElseThrow(() -> ApiException.notFound("Department"));
                user.setDepartment(department);
            }
        }
        if (request.active() != null) {
            if (id.equals(principal.getId()) && !request.active()) {
                throw ApiException.badRequest("You cannot deactivate your own account");
            }
            user.setActive(request.active());
        }
        return UserDtos.ManagedUser.from(user);
    }

    @Transactional
    public void deactivate(UUID id, UserPrincipal principal) {
        if (id.equals(principal.getId())) {
            throw ApiException.badRequest("You cannot deactivate your own account");
        }
        User user = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        user.setActive(false);
    }
}
