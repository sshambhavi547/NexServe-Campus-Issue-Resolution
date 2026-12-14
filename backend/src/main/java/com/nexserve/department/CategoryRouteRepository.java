package com.nexserve.department;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CategoryRouteRepository extends JpaRepository<CategoryRoute, UUID> {
    Optional<CategoryRoute> findByCategoryIgnoreCase(String category);
}
