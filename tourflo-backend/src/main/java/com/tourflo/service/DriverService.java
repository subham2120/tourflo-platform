
package com.tourflo.service;

import com.tourflo.entity.Driver;
import com.tourflo.repository.DriverRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }

    public List<Driver> getActiveDrivers() {
        return driverRepository.findByStatus("ACTIVE");
    }

    public Driver getDriverById(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Driver not found"));
    }

    @Transactional
    public Driver createDriver(Driver driver) {
        if (driverRepository.existsByLicenseNumber(driver.getLicenseNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Licence number already exists");
        }

        driver.setSourceType("TOURFLO");
        driver.setVerificationStatus("APPROVED");
        driver.setStatus("ACTIVE");
        return driverRepository.save(driver);
    }

    @Transactional
    public Driver updateDriver(Long id, Driver updatedDriver) {
        Driver driver = getDriverById(id);

        driverRepository.findByLicenseNumber(updatedDriver.getLicenseNumber())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Licence number already exists");
                });

        driver.setDriverName(updatedDriver.getDriverName());
        driver.setPhone(updatedDriver.getPhone());
        driver.setLicenseNumber(updatedDriver.getLicenseNumber());
        driver.setLicenseExpiryDate(updatedDriver.getLicenseExpiryDate());
        driver.setAddress(updatedDriver.getAddress());

        return driverRepository.save(driver);
    }

    @Transactional
    public Driver updateDriverStatus(Long id, String status) {
        if (!status.equals("ACTIVE") && !status.equals("INACTIVE")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid driver status");
        }

        Driver driver = getDriverById(id);
        driver.setStatus(status);

        return driverRepository.save(driver);
    }
}
