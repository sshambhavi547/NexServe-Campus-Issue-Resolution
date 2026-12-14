package com.nexserve.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByDepartmentIdAndRoleAndActiveTrue(UUID departmentId, Role role);
    long countByDepartmentIdAndRoleAndActiveTrue(UUID departmentId, Role role);
    Page<User> findByRole(Role role, Pageable pageable);
    Page<User> findByDepartmentId(UUID departmentId, Pageable pageable);

    @Query(value = """
            SELECT u.* FROM users u
            WHERE u.department_id = :departmentId
              AND u.role = 'STAFF'
              AND u.active = TRUE
            ORDER BY (
                SELECT COUNT(*) FROM tickets t
                WHERE t.assigned_to = u.id
                  AND t.status NOT IN ('RESOLVED', 'CANCELLED')
            ) ASC, u.created_at ASC
            """, nativeQuery = true)
    List<User> findLeastLoadedStaff(@Param("departmentId") UUID departmentId, Pageable pageable);
}
