package com.nexserve.ticket;

import com.nexserve.common.PageResponse;
import com.nexserve.security.CurrentUser;
import com.nexserve.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/tickets")
@Tag(name = "Tickets")
public class TicketController {
    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    @Operation(summary = "List tickets visible to the current user, filtered and paginated")
    public PageResponse<TicketDtos.TicketView> list(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer pageSize,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String scope,
            @CurrentUser UserPrincipal principal) {
        var filters = new TicketDtos.TicketFilters(
                status, department, priority, dateFrom, dateTo, search, page, pageSize, sortBy, scope);
        return ticketService.list(filters, principal);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Fetch a single ticket")
    public TicketDtos.TicketView getById(@PathVariable UUID id, @CurrentUser UserPrincipal principal) {
        return ticketService.getById(id, principal);
    }

    @PostMapping
    @Operation(summary = "Raise a ticket; department, priority and SLA are assigned automatically")
    public ResponseEntity<TicketDtos.TicketView> create(
            @Valid @RequestBody TicketDtos.CreateTicketRequest request, @CurrentUser UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.create(request, principal));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Move a ticket to a new status")
    public TicketDtos.TicketView updateStatus(@PathVariable UUID id,
            @Valid @RequestBody TicketDtos.UpdateStatusRequest request, @CurrentUser UserPrincipal principal) {
        return ticketService.updateStatus(id, request, principal);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('STAFF','DEPARTMENT','HEAD','ADMIN')")
    @Operation(summary = "Assign or reassign a ticket")
    public TicketDtos.TicketView assign(@PathVariable UUID id,
            @Valid @RequestBody TicketDtos.AssignRequest request, @CurrentUser UserPrincipal principal) {
        return ticketService.assign(id, request.assigneeId(), principal);
    }

    @GetMapping("/{id}/comments")
    @Operation(summary = "List comments on a ticket (internal notes hidden from students)")
    public List<TicketDtos.CommentView> listComments(@PathVariable UUID id, @CurrentUser UserPrincipal principal) {
        return ticketService.listComments(id, principal);
    }

    @PostMapping("/{id}/comments")
    @Operation(summary = "Add a comment or internal note")
    public ResponseEntity<TicketDtos.CommentView> addComment(@PathVariable UUID id,
            @Valid @RequestBody TicketDtos.CreateCommentRequest request, @CurrentUser UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.addComment(id, request, principal));
    }

    @GetMapping("/{id}/history")
    @Operation(summary = "Status-change audit trail for a ticket")
    public List<TicketDtos.HistoryView> history(@PathVariable UUID id, @CurrentUser UserPrincipal principal) {
        return ticketService.listHistory(id, principal);
    }
}
