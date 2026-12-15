package com.tourflo.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class AdminDriverDtos {

    private AdminDriverDtos() {
    }

    public record DriverRequest(
            String driverName,
            String fatherName,
            LocalDate dateOfBirth,
            String phone,
            String emergencyContactNumber,
            String address,
            String panNumber,
            String licenseNumber,
            LocalDate licenseExpiryDate,
            String qualification,
            Integer experienceYears,
            BigDecimal salary,
            LocalDate dateOfJoining
    ) {
    }

    public record DriverResponse(
            Long id,
            Long ownerId,
            String sourceType,
            String driverName,
            String fatherName,
            LocalDate dateOfBirth,
            String phone,
            String emergencyContactNumber,
            String address,
            String panNumber,
            String licenseNumber,
            LocalDate licenseExpiryDate,
            String qualification,
            Integer experienceYears,
            BigDecimal salary,
            LocalDate dateOfJoining,
            String status,
            String verificationStatus,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
    }

    public record VerificationRequest(
            String verificationStatus
    ) {
    }
}