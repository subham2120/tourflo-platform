
package com.tourflo.controller;

import com.tourflo.entity.Driver;
import com.tourflo.service.DriverService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/drivers")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @GetMapping
    public List<Driver> getAllDrivers() {
        return driverService.getAllDrivers();
    }

    @GetMapping("/active")
    public List<Driver> getActiveDrivers() {
        return driverService.getActiveDrivers();
    }

    @GetMapping("/{id}")
    public Driver getDriver(@PathVariable Long id) {
        return driverService.getDriverById(id);
    }

    @PostMapping
    public Driver createDriver(@RequestBody Driver driver) {
        return driverService.createDriver(driver);
    }

    @PutMapping("/{id}")
    public Driver updateDriver(
            @PathVariable Long id,
            @RequestBody Driver driver) {
        return driverService.updateDriver(id, driver);
    }

    @PutMapping("/{id}/status")
    public Driver updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return driverService.updateDriverStatus(id, status.toUpperCase());
    }
}
