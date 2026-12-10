package com.tourflo.controller;

import com.tourflo.entity.RentalFleet;
import com.tourflo.repository.RentalFleetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.ArrayList;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class RentalFleetController {

    private final RentalFleetRepository fleetRepo;

    // Public website: active vehicles only
    @GetMapping("/api/tours/rentals/fleet")
    public ResponseEntity<?> getPublicFleet() {
        return ResponseEntity.ok(
                fleetRepo.findByActiveTrueOrderByDisplayOrderAsc()
        );
    }

    // Admin: all vehicles
    @PreAuthorize("hasAuthority('rentals.view')")
    @GetMapping("/api/admin/rentals/fleet")
    public ResponseEntity<?> getAllFleet() {
        return ResponseEntity.ok(
                fleetRepo.findAllByOrderByDisplayOrderAsc()
        );
    }

    // Admin: add vehicle
    @PreAuthorize("hasAuthority('rentals.manage')")
    @PostMapping("/api/admin/rentals/fleet")
    public ResponseEntity<?> addVehicle(@RequestBody RentalFleet vehicle) {

        ResponseEntity<?> validation = validateVehicle(vehicle);
        if (validation != null) return validation;

        vehicle.setId(null);
        vehicle.setSlug(vehicle.getSlug().trim().toLowerCase());
        vehicle.setVehicleName(vehicle.getVehicleName().trim());

        if (vehicle.getFeatures() == null) {
            vehicle.setFeatures(new ArrayList<>());
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fleetRepo.save(vehicle));
    }

    // Admin: update vehicle
    @PreAuthorize("hasAuthority('rentals.manage')")
    @PutMapping("/api/admin/rentals/fleet/{id}")
    public ResponseEntity<?> updateVehicle(
            @PathVariable Long id,
            @RequestBody RentalFleet updated) {

        RentalFleet existing = fleetRepo.findById(id).orElse(null);

        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        ResponseEntity<?> validation = validateVehicle(updated);
        if (validation != null) return validation;

        existing.setSlug(updated.getSlug().trim().toLowerCase());
        existing.setVehicleName(updated.getVehicleName().trim());
        existing.setVehicleType(updated.getVehicleType());
        existing.setImageUrl(updated.getImageUrl());
        existing.setPassengerCapacity(updated.getPassengerCapacity());
        existing.setLuggageCapacity(updated.getLuggageCapacity());
        existing.setDescription(updated.getDescription());
        existing.setFeatures(
                updated.getFeatures() == null
                        ? new ArrayList<>()
                        : updated.getFeatures()
        );
        existing.setStartingPrice(updated.getStartingPrice());
        existing.setDisplayOrder(
                updated.getDisplayOrder() == null ? 0 : updated.getDisplayOrder()
        );
        existing.setActive(updated.isActive());

        return ResponseEntity.ok(fleetRepo.save(existing));
    }

    // Admin: delete vehicle
    @PreAuthorize("hasAuthority('rentals.manage')")
    @DeleteMapping("/api/admin/rentals/fleet/{id}")
    public ResponseEntity<?> deleteVehicle(@PathVariable Long id) {

        if (!fleetRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        fleetRepo.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "Fleet vehicle deleted successfully.")
        );
    }

    private ResponseEntity<?> validateVehicle(RentalFleet vehicle) {

        if (vehicle.getSlug() == null
                || vehicle.getSlug().isBlank()
                || vehicle.getVehicleName() == null
                || vehicle.getVehicleName().isBlank()
                || vehicle.getPassengerCapacity() == null
                || vehicle.getPassengerCapacity().isBlank()
                || vehicle.getVehicleType() == null
                || vehicle.getVehicleType().isBlank()
                || (vehicle.getDisplayOrder() != null && vehicle.getDisplayOrder() < 0)
                || (vehicle.getStartingPrice() != null && vehicle.getStartingPrice().signum() < 0)) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Please enter valid vehicle details.")
            );
        }

        return null;
    }
}