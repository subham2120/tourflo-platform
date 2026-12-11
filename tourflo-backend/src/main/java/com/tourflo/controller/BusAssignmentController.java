
package com.tourflo.controller;

import com.tourflo.dto.BusAssignmentResponse;
import com.tourflo.service.BusAssignmentService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/assignments")
public class BusAssignmentController {

    private final BusAssignmentService assignmentService;

    public BusAssignmentController(
            BusAssignmentService assignmentService) {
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

    // Get all assignments
    @GetMapping
    public List<BusAssignmentResponse> getAllAssignments() {
        return assignmentService.getAllAssignments();
    }

    // Get active assignments
    @GetMapping("/active")
    public List<BusAssignmentResponse> getActiveAssignments() {
        return assignmentService.getActiveAssignments();
    }

    // Assign bus to driver
    @PostMapping
    public BusAssignmentResponse assignBus(
            @RequestBody AssignRequest request,
            Authentication authentication) {

        return assignmentService.assignBus(
                request.driverId(),
                request.busId(),
                request.startingKm(),
                authentication.getName()
        );
    }

    // Return bus
    @PostMapping("/{id}/return")
    public BusAssignmentResponse returnBus(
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
