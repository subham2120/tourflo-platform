
package com.tourflo.controller;

import com.tourflo.dto.OwnerDtos.*;
import com.tourflo.service.OwnerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminOwnerController {

    private final OwnerService ownerService;

    @GetMapping("/owners")
    public List<OwnerProfileResponse> getAllOwners() {
        return ownerService.getAllOwners();
    }

    @GetMapping("/vehicles")
    public List<VehicleResponse> getAllVehicles() {
        return ownerService.getAllVehicles();
    }

    @PutMapping("/owners/{ownerId}/verification")
    public OwnerProfileResponse verifyOwner(
            @PathVariable Long ownerId,
            @RequestBody VerificationRequest request) {
        return ownerService.verifyOwner(ownerId, request);
    }

    @PutMapping("/vehicles/{vehicleId}/verification")
    public VehicleResponse verifyVehicle(
            @PathVariable Long vehicleId,
            @RequestBody VerificationRequest request) {
        return ownerService.verifyVehicle(vehicleId, request);
    }
}
