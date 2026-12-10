
package com.tourflo.controller;

import com.tourflo.entity.Bus;
import com.tourflo.service.BusService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/buses")
public class BusController {

    private final BusService busService;

    public BusController(BusService busService) {
        this.busService = busService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('buses.view')")
    public List<Bus> getAllBuses() {
        return busService.getAllBuses();
    }

    @GetMapping("/available")
    @PreAuthorize("hasAuthority('buses.view')")
    public List<Bus> getAvailableBuses() {
        return busService.getAvailableBuses();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('buses.view')")
    public Bus getBus(@PathVariable Long id) {
        return busService.getBusById(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('buses.create')")
    public Bus createBus(@RequestBody Bus bus) {
        return busService.createBus(bus);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('buses.update')")
    public Bus updateBus(
            @PathVariable Long id,
            @RequestBody Bus bus) {
        return busService.updateBus(id, bus);
    }
}
