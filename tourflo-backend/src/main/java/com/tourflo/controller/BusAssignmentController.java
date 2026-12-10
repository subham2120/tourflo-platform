
package com.tourflo.controller;

import com.tourflo.entity.BusAssignment;
import com.tourflo.service.BusAssignmentService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/assignments")
public class BusAssignmentController {

    private final BusAssignmentService assignmentService;

    public BusAssignmentController(BusAssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    public record AssignRequest(
            Long driverId,
            Long busId,
            Double startingKm
    ) {}

    public record ReturnRequest(
            Double endingKm,
            String remarks
    ) {}

    @GetMapping
    @PreAuthorize("hasAuthority('buses.view')")
    public List<BusAssignment> getAllAssignments() {
        return assignmentService.getAllAssignments();
    }

    @GetMapping("/active")
    @PreAuthorize("hasAuthority('buses.view')")
    public List<BusAssignment> getActiveAssignments() {
        return assignmentService.getActiveAssignments();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('buses.update')")
    public BusAssignment assignBus(
            @RequestBody AssignRequest request,
            Authentication authentication) {

        return assignmentService.assignBus(
                request.driverId(),
                request.busId(),
                request.startingKm(),
                authentication.getName()
        );
    }

    @PostMapping("/{id}/return")
    @PreAuthorize("hasAuthority('buses.update')")
    public BusAssignment returnBus(
            @PathVariable Long id,
            @RequestBody ReturnRequest request,
            Authentication authentication) {

        return assignmentService.returnBus(
                id,
                request.endingKm(),
                authentication.getName(),
                request.remarks()
        );
    }
}
