package com.nexserve.department;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/departments")
@Tag(name = "Departments")
public class DepartmentController {
    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    @Operation(summary = "List every department with staff and open-ticket counts")
    public List<DepartmentDtos.DepartmentView> list() {
        return departmentService.list();
    }

    @GetMapping("/performance")
    @PreAuthorize("hasAnyRole('DEPARTMENT','HEAD','ADMIN')")
    @Operation(summary = "Resolution and SLA performance per department")
    public List<DepartmentDtos.DepartmentPerformance> performance() {
        return departmentService.performance();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Fetch a single department")
    public DepartmentDtos.DepartmentView getById(@PathVariable UUID id) {
        return departmentService.getById(id);
    }
}
