
package com.tourflo.service;

import com.tourflo.dto.OwnerDriverDtos.*;
import com.tourflo.entity.*;
import com.tourflo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class OwnerDriverService {

    private final OwnerProfileRepository ownerRepository;
    private final DriverRepository driverRepository;

    @Transactional
    public DriverResponse addDriver(AppUser user, DriverRequest request) {

        OwnerProfile owner = ownerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Create owner profile first."
                ));

        validate(request);

        String license = request.licenseNumber()
                .trim().toUpperCase(Locale.ROOT);

        if (driverRepository.existsByLicenseNumber(license)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "License number already registered."
            );
        }

        Driver driver = new Driver();

        driver.setOwner(owner);
        driver.setSourceType("OWNER");

        driver.setDriverName(request.driverName().trim());
        driver.setFatherName(request.fatherName());
        driver.setDateOfBirth(request.dateOfBirth());
        driver.setPhone(request.phone());
        driver.setEmergencyContactNumber(request.emergencyContactNumber());
        driver.setAddress(request.address());
        driver.setPanNumber(request.panNumber());
        driver.setLicenseNumber(license);
        driver.setLicenseExpiryDate(request.licenseExpiryDate());
        driver.setQualification(request.qualification());
        driver.setExperienceYears(request.experienceYears());
        driver.setSalary(request.salary());
        driver.setDateOfJoining(request.dateOfJoining());

        driver.setVerificationStatus("PENDING");
        driver.setStatus("INACTIVE");

        return toResponse(driverRepository.save(driver));
    }

    @Transactional(readOnly = true)
    public List<DriverResponse> getMyDrivers(AppUser user) {

        OwnerProfile owner = ownerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner profile not found."
                ));

        return driverRepository
                .findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DriverResponse getMyDriver(AppUser user, Long id) {

        OwnerProfile owner = ownerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner profile not found."
                ));

        Driver driver = driverRepository.findByIdAndOwnerId(
                id, owner.getId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Driver not found."
        ));

        return toResponse(driver);
    }

    private void validate(DriverRequest r) {

        if (r.driverName() == null || r.driverName().isBlank()
                || r.phone() == null || r.phone().isBlank()
                || r.licenseNumber() == null || r.licenseNumber().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Driver name, phone and license number are required."
            );
        }

        if (!r.phone().matches("^[0-9]{10,15}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid phone number."
            );
        }

        if (r.emergencyContactNumber() != null
                && !r.emergencyContactNumber().isBlank()
                && !r.emergencyContactNumber().matches("^[0-9]{10,15}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid emergency contact number."
            );
        }

        if (r.experienceYears() != null && r.experienceYears() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Experience cannot be negative."
            );
        }

        if (r.salary() != null && r.salary().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Salary cannot be negative."
            );
        }

        if (r.dateOfBirth() != null &&
                !r.dateOfBirth().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid date of birth."
            );
        }

        if (r.licenseExpiryDate() != null &&
                r.licenseExpiryDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Driving license has expired."
            );
        }
    }

    private DriverResponse toResponse(Driver d) {

        return new DriverResponse(
                d.getId(),
                d.getOwner() == null ? null : d.getOwner().getId(),
                d.getSourceType(),
                d.getDriverName(),
                d.getFatherName(),
                d.getDateOfBirth(),
                d.getPhone(),
                d.getEmergencyContactNumber(),
                d.getAddress(),
                d.getPanNumber(),
                d.getLicenseNumber(),
                d.getLicenseExpiryDate(),
                d.getQualification(),
                d.getExperienceYears(),
                d.getSalary(),
                d.getDateOfJoining(),
                d.getStatus(),
                d.getVerificationStatus(),
                d.getCreatedAt()
        );
    }
}
