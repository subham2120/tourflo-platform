
package com.tourflo.service;

import com.tourflo.entity.Bus;
import com.tourflo.repository.BusRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BusService {

    private final BusRepository busRepository;

    public BusService(BusRepository busRepository) {
        this.busRepository = busRepository;
    }

    public List<Bus> getAllBuses() {
        return busRepository.findAll();
    }

    public List<Bus> getAvailableBuses() {
        return busRepository.findByStatus("AVAILABLE");
    }

    public Bus getBusById(Long id) {
        return busRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bus not found"));
    }

    @Transactional
    public Bus createBus(Bus bus) {
        if (busRepository.existsByRegistrationNumber(
                bus.getRegistrationNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Bus number already exists");
        }

        bus.setStatus("AVAILABLE");
        return busRepository.save(bus);
    }

    @Transactional
    public Bus updateBus(Long id, Bus updatedBus) {
        Bus bus = getBusById(id);

        busRepository.findByRegistrationNumber(
                        updatedBus.getRegistrationNumber())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Bus number already exists");
                });

        bus.setRegistrationNumber(updatedBus.getRegistrationNumber());
        bus.setBusName(updatedBus.getBusName());
        bus.setBusModel(updatedBus.getBusModel());
        bus.setSeatingCapacity(updatedBus.getSeatingCapacity());
        bus.setBusType(updatedBus.getBusType());

        return busRepository.save(bus);
    }

    @Transactional
    public Bus updateBusStatus(Long id, String status) {
        if (!status.equals("AVAILABLE") && !status.equals("MAINTENANCE")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid bus status");
        }

        Bus bus = getBusById(id);
        bus.setStatus(status);

        return busRepository.save(bus);
    }
}
