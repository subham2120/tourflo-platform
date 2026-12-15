package com.tourflo.controller;

import com.tourflo.dto.AdminDriverDtos.DriverRequest;
import com.tourflo.dto.AdminDriverDtos.DriverResponse;
import com.tourflo.dto.AdminDriverDtos.VerificationRequest;
import com.tourflo.service.DriverService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/drivers")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    // Get all drivers: Tourflo + Owner
    @GetMapping
    public List<DriverResponse> getAllDrivers() {
        return driverService.getAllDrivers();
    }

    // Get active drivers
    @GetMapping("/active")
    public List<DriverResponse> getActiveDrivers() {
        return driverService.getActiveDrivers();
    }

    // Get one driver's complete details
    @GetMapping("/{id}")
    public DriverResponse getDriver(@PathVariable Long id) {
        return driverService.getDriverById(id);
    }

    // Create Tourflo internal driver
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DriverResponse createDriver(
            @RequestBody DriverRequest request
    ) {
        return driverService.createDriver(request);
    }

    // Update driver profile
    @PutMapping("/{id}")
    public DriverResponse updateDriver(
            @PathVariable Long id,
            @RequestBody DriverRequest request
    ) {
        return driverService.updateDriver(id, request);
    }

    // Activate / deactivate driver
    @PutMapping("/{id}/status")
    public DriverResponse updateStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) {
        return driverService.updateDriverStatus(id, status);
    }

    // Approve / reject driver verification
    @PutMapping("/{id}/verification")
    public DriverResponse updateVerification(
            @PathVariable Long id,
            @RequestBody VerificationRequest request
    ) {
        return driverService.updateVerification(
                id,
                request.verificationStatus()
        );
    }
}