
package com.tourflo.service;

import com.tourflo.dto.BusAssignmentResponse;
import com.tourflo.entity.Bus;
import com.tourflo.entity.BusAssignment;
import com.tourflo.entity.Driver;
import com.tourflo.repository.BusAssignmentRepository;
import com.tourflo.repository.BusRepository;
import com.tourflo.repository.DriverRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BusAssignmentService {

    private final BusAssignmentRepository assignmentRepository;
    private final DriverRepository driverRepository;
    private final BusRepository busRepository;

    public BusAssignmentService(
            BusAssignmentRepository assignmentRepository,
            DriverRepository driverRepository,
            BusRepository busRepository) {

        this.assignmentRepository = assignmentRepository;
        this.driverRepository = driverRepository;
        this.busRepository = busRepository;
    }

    // Convert Entity into DTO while Hibernate session is active
    private BusAssignmentResponse toResponse(BusAssignment assignment) {

        Driver driver = assignment.getDriver();
        Bus bus = assignment.getBus();

        return new BusAssignmentResponse(
                assignment.getId(),

                driver != null ? driver.getId() : null,
                driver != null ? driver.getDriverName() : null,
                driver != null ? driver.getPhone() : null,

                bus != null ? bus.getId() : null,
                bus != null ? bus.getRegistrationNumber() : null,
                bus != null ? bus.getBusName() : null,

                assignment.getAssignedAt(),
                assignment.getReturnedAt(),
                assignment.getStartingKm(),
                assignment.getEndingKm(),
                assignment.getStatus(),
                assignment.getAssignedBy(),
                assignment.getReceivedBy(),
                assignment.getRemarks()
        );
    }

    // Get all assignments
    @Transactional(readOnly = true)
    public List<BusAssignmentResponse> getAllAssignments() {

        return assignmentRepository
                .findAllByOrderByAssignedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get active assignments
    @Transactional(readOnly = true)
    public List<BusAssignmentResponse> getActiveAssignments() {

        return assignmentRepository
                .findByStatusOrderByAssignedAtDesc("ASSIGNED")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Assign bus to driver
    @Transactional
    public BusAssignmentResponse assignBus(
            Long driverId,
            Long busId,
            Double startingKm,
            String assignedBy) {

        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Driver not found"));

        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bus not found"));

        if (!"ACTIVE".equals(driver.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Driver is inactive");
        }

        if (!"AVAILABLE".equals(bus.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Bus is not available");
        }

        if (startingKm == null || startingKm < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid starting KM");
        }

        if (assignmentRepository.existsByBusIdAndStatus(
                busId, "ASSIGNED")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Bus is already assigned");
        }

        if (assignmentRepository.existsByDriverIdAndStatus(
                driverId, "ASSIGNED")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Driver already has an active assignment");
        }

        BusAssignment assignment = new BusAssignment();

        assignment.setDriver(driver);
        assignment.setBus(bus);
        assignment.setStartingKm(startingKm);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setAssignedBy(assignedBy);
        assignment.setStatus("ASSIGNED");

        bus.setStatus("ASSIGNED");

        busRepository.save(bus);

        BusAssignment savedAssignment =
                assignmentRepository.save(assignment);

        return toResponse(savedAssignment);
    }

    // Return bus
    @Transactional
    public BusAssignmentResponse returnBus(
            Long assignmentId,
            Double endingKm,
            String receivedBy,
            String remarks) {

        BusAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Assignment not found"));

        if (!"ASSIGNED".equals(assignment.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Bus is already returned");
        }

        if (endingKm == null ||
                assignment.getStartingKm() == null ||
                endingKm < assignment.getStartingKm()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ending KM cannot be less than starting KM");
        }

        assignment.setEndingKm(endingKm);
        assignment.setReturnedAt(LocalDateTime.now());
        assignment.setReceivedBy(receivedBy);
        assignment.setRemarks(remarks);
        assignment.setStatus("RETURNED");

        Bus bus = assignment.getBus();
        bus.setStatus("AVAILABLE");

        busRepository.save(bus);

        BusAssignment savedAssignment =
                assignmentRepository.save(assignment);

        return toResponse(savedAssignment);
    }
}
