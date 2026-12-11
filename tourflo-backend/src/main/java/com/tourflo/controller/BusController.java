
package com.tourflo.controller;

import com.tourflo.entity.Bus;
import com.tourflo.service.BusService;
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
    public List<Bus> getAllBuses() {
        return busService.getAllBuses();
    }

    @GetMapping("/available")
    public List<Bus> getAvailableBuses() {
        return busService.getAvailableBuses();
    }

    @GetMapping("/{id}")
    public Bus getBus(@PathVariable Long id) {
        return busService.getBusById(id);
    }

    @PostMapping
    public Bus createBus(@RequestBody Bus bus) {
        return busService.createBus(bus);
    }

    @PutMapping("/{id}")
    public Bus updateBus(
            @PathVariable Long id,
            @RequestBody Bus bus) {
        return busService.updateBus(id, bus);
    }
}
