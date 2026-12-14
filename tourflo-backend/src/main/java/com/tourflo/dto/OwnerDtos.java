
package com.tourflo.dto;

public class OwnerDtos {

    public record OwnerProfileRequest(
            String ownerType,
            String businessName,
            String address,
            String city,
            String panNumber,
            String gstNumber
    ) {}

    public record VehicleRequest(
            String vehicleCategory,
            String registrationNumber,
            String vehicleName,
            String vehicleModel,
            Integer seatingCapacity,
            String fuelType,
            Integer manufacturingYear
    ) {}

    public record VerificationRequest(
            String status,
            String remarks
    ) {}

    public record OwnerProfileResponse(
            Long id,
            Long userId,
            String name,
            String email,
            String phone,
            String ownerType,
            String businessName,
            String address,
            String city,
            String panNumber,
            String gstNumber,
            String verificationStatus,
            String adminRemarks
    ) {}

    public record VehicleResponse(
            Long id,
            Long ownerId,
            String ownerName,
            String vehicleCategory,
            String registrationNumber,
            String vehicleName,
            String vehicleModel,
            Integer seatingCapacity,
            String fuelType,
            Integer manufacturingYear,
            String verificationStatus,
            String availabilityStatus,
            String adminRemarks
    ) {}
}
