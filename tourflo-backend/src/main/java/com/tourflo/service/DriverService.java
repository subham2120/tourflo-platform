package com.tourflo.service;

import com.tourflo.dto.AdminDriverDtos.DriverRequest;
import com.tourflo.dto.AdminDriverDtos.DriverResponse;
import com.tourflo.entity.Driver;
import com.tourflo.repository.DriverRepository;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

@Service
public class DriverService {

    private final DriverRepository driverRepository;

    private static final Set<String> DRIVER_STATUSES =
            Set.of("ACTIVE", "INACTIVE");

    private static final Set<String> VERIFICATION_STATUSES =
            Set.of("PENDING", "APPROVED", "REJECTED");

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    // Get all drivers: Tourflo + Owner registered
    @Transactional(readOnly = true)
    public List<DriverResponse> getAllDrivers() {

        return driverRepository.findAll(
                Sort.by(Sort.Direction.DESC, "createdAt")
        ).stream().map(this::toResponse).toList();
    }

    // Get active drivers
    @Transactional(readOnly = true)
    public List<DriverResponse> getActiveDrivers() {

        return driverRepository.findByStatus("ACTIVE")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get driver details
    @Transactional(readOnly = true)
    public DriverResponse getDriverById(Long id) {

        return toResponse(findDriver(id));
    }

    // Create Tourflo internal driver
    @Transactional
    public DriverResponse createDriver(DriverRequest request) {

        DriverRequest data = normalizeAndValidate(request);

        checkDuplicateLicense(data.licenseNumber(), null);

        Driver driver = new Driver();

        applyDetails(driver, data);

        // Admin-created driver belongs to Tourflo.
        driver.setOwner(null);
        driver.setSourceType("TOURFLO");

        // Preserve current internal-driver workflow.
        driver.setVerificationStatus("APPROVED");
        driver.setStatus("ACTIVE");

        return toResponse(driverRepository.save(driver));
    }

    // Update complete driver profile
    @Transactional
    public DriverResponse updateDriver(Long id, DriverRequest request) {

        Driver driver = findDriver(id);

        DriverRequest data = normalizeAndValidate(request);

        checkDuplicateLicense(data.licenseNumber(), id);

        applyDetails(driver, data);

        // Do not change owner, sourceType, operational status
        // or verification status during profile editing.

        return toResponse(driverRepository.save(driver));
    }

    // Activate / deactivate driver
    @Transactional
    public DriverResponse updateDriverStatus(Long id, String status) {

        String normalizedStatus = normalizeStatus(status);

        if (!DRIVER_STATUSES.contains(normalizedStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be ACTIVE or INACTIVE."
            );
        }

        Driver driver = findDriver(id);

        // An unverified driver must not become operational.
        if ("ACTIVE".equals(normalizedStatus)
                && !"APPROVED".equalsIgnoreCase(
                driver.getVerificationStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Approve driver verification before activating this driver."
            );
        }

        driver.setStatus(normalizedStatus);

        return toResponse(driverRepository.save(driver));
    }

    // Approve / reject driver verification
    @Transactional
    public DriverResponse updateVerification(
            Long id,
            String verificationStatus
    ) {

        String normalizedStatus = normalizeStatus(verificationStatus);

        if (!VERIFICATION_STATUSES.contains(normalizedStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Verification status must be PENDING, APPROVED or REJECTED."
            );
        }

        Driver driver = findDriver(id);

        driver.setVerificationStatus(normalizedStatus);

        // Rejected drivers must not remain operational.
        if ("REJECTED".equals(normalizedStatus)) {
            driver.setStatus("INACTIVE");
        }

        return toResponse(driverRepository.save(driver));
    }

    private Driver findDriver(Long id) {

        return driverRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Driver not found."
                ));
    }

    private DriverRequest normalizeAndValidate(DriverRequest request) {

        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Driver details are required."
            );
        }

        String name = clean(request.driverName());
        String phone = clean(request.phone());
        String license = clean(request.licenseNumber())
                .toUpperCase(Locale.ROOT);

        if (name == null || phone == null || license == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Driver name, phone and license number are required."
            );
        }

        if (name.length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Driver name cannot exceed 100 characters."
            );
        }

        if (!phone.matches("^[0-9]{10,15}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid phone number (10-15 digits)."
            );
        }

        String emergency = clean(request.emergencyContactNumber());

        if (emergency != null
                && !emergency.matches("^[0-9]{10,15}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid emergency contact number."
            );
        }

        String pan = clean(request.panNumber());

        if (pan != null) {
            pan = pan.toUpperCase(Locale.ROOT);

            if (!pan.matches("^[A-Z]{5}[0-9]{4}[A-Z]$")) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Enter a valid PAN number."
                );
            }
        }

        LocalDate today = LocalDate.now();

        if (request.dateOfBirth() != null
                && !request.dateOfBirth().isBefore(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Date of birth must be in the past."
            );
        }

        if (request.licenseExpiryDate() != null
                && request.licenseExpiryDate().isBefore(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Driving license has expired."
            );
        }

        if (request.dateOfJoining() != null
                && request.dateOfJoining().isAfter(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Date of joining cannot be in the future."
            );
        }

        if (request.experienceYears() != null
                && request.experienceYears() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Experience cannot be negative."
            );
        }

        if (request.salary() != null
                && request.salary().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Salary cannot be negative."
            );
        }

        return new DriverRequest(
                name,
                clean(request.fatherName()),
                request.dateOfBirth(),
                phone,
                emergency,
                clean(request.address()),
                pan,
                license,
                request.licenseExpiryDate(),
                clean(request.qualification()),
                request.experienceYears(),
                request.salary(),
                request.dateOfJoining()
        );
    }

    private void checkDuplicateLicense(String licenseNumber, Long currentId) {

        driverRepository.findByLicenseNumber(licenseNumber)
                .filter(existing ->
                        !Objects.equals(existing.getId(), currentId))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "License number is already registered."
                    );
                });
    }

    private void applyDetails(Driver driver, DriverRequest request) {

        driver.setDriverName(request.driverName());
        driver.setFatherName(request.fatherName());
        driver.setDateOfBirth(request.dateOfBirth());
        driver.setPhone(request.phone());
        driver.setEmergencyContactNumber(
                request.emergencyContactNumber()
        );
        driver.setAddress(request.address());
        driver.setPanNumber(request.panNumber());
        driver.setLicenseNumber(request.licenseNumber());
        driver.setLicenseExpiryDate(request.licenseExpiryDate());
        driver.setQualification(request.qualification());
        driver.setExperienceYears(request.experienceYears());
        driver.setSalary(request.salary());
        driver.setDateOfJoining(request.dateOfJoining());
    }

    private DriverResponse toResponse(Driver driver) {

        return new DriverResponse(
                driver.getId(),
                driver.getOwner() == null
                        ? null
                        : driver.getOwner().getId(),
                driver.getSourceType(),
                driver.getDriverName(),
                driver.getFatherName(),
                driver.getDateOfBirth(),
                driver.getPhone(),
                driver.getEmergencyContactNumber(),
                driver.getAddress(),
                driver.getPanNumber(),
                driver.getLicenseNumber(),
                driver.getLicenseExpiryDate(),
                driver.getQualification(),
                driver.getExperienceYears(),
                driver.getSalary(),
                driver.getDateOfJoining(),
                driver.getStatus(),
                driver.getVerificationStatus(),
                driver.getCreatedAt(),
                driver.getUpdatedAt()
        );
    }

    private String normalizeStatus(String value) {
        return value == null
                ? ""
                : value.trim().toUpperCase(Locale.ROOT);
    }

    private String clean(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}