
package com.tourflo.service;

import com.tourflo.dto.OwnerDtos.*;
import com.tourflo.entity.AppUser;
import com.tourflo.entity.OwnerProfile;
import com.tourflo.entity.OwnerVehicle;
import com.tourflo.repository.OwnerProfileRepository;
import com.tourflo.repository.OwnerVehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import com.tourflo.entity.PartnerDocument;
import com.tourflo.repository.PartnerDocumentRepository;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OwnerService {

    private final OwnerProfileRepository ownerProfileRepository;
    private final OwnerVehicleRepository ownerVehicleRepository;
    private final PartnerDocumentRepository documentRepository;

    @Transactional
    public OwnerProfileResponse createProfile(AppUser user, OwnerProfileRequest request) {
        if (ownerProfileRepository.existsByUserId(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Owner profile already exists."
            );
        }

        if (request.ownerType() == null ||
                !(request.ownerType().equalsIgnoreCase("INDIVIDUAL")
                        || request.ownerType().equalsIgnoreCase("BUSINESS"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Owner type must be INDIVIDUAL or BUSINESS."
            );
        }

        OwnerProfile profile = new OwnerProfile();
        profile.setUser(user);
        profile.setOwnerType(request.ownerType().toUpperCase(Locale.ROOT));
        profile.setBusinessName(request.businessName());
        profile.setAddress(request.address());
        profile.setCity(request.city());
        profile.setPanNumber(request.panNumber());
        profile.setGstNumber(request.gstNumber());
        profile.setVerificationStatus("PENDING");

        return toOwnerResponse(ownerProfileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public OwnerProfileResponse getMyProfile(AppUser user) {
        OwnerProfile profile = ownerProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner profile not found."
                ));

        return toOwnerResponse(profile);
    }

    @Transactional
    public VehicleResponse addVehicle(AppUser user, VehicleRequest request) {
        OwnerProfile owner = ownerProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Create your owner profile first."
                ));

        if (request.registrationNumber() == null ||
                request.registrationNumber().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Registration number is required."
            );
        }

        String registrationNumber =
                request.registrationNumber().trim().toUpperCase(Locale.ROOT);

        if (ownerVehicleRepository.existsByRegistrationNumberIgnoreCase(registrationNumber)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This registration number is already registered."
            );
        }

        if (request.seatingCapacity() == null || request.seatingCapacity() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Seating capacity must be greater than zero."
            );
        }

        OwnerVehicle vehicle = new OwnerVehicle();
        vehicle.setOwner(owner);
        vehicle.setVehicleCategory(request.vehicleCategory());
        vehicle.setRegistrationNumber(registrationNumber);
        vehicle.setVehicleName(request.vehicleName());
        vehicle.setVehicleModel(request.vehicleModel());
        vehicle.setSeatingCapacity(request.seatingCapacity());
        vehicle.setFuelType(request.fuelType());
        vehicle.setManufacturingYear(request.manufacturingYear());
        vehicle.setVerificationStatus("PENDING");
        vehicle.setAvailabilityStatus("INACTIVE");

        return toVehicleResponse(ownerVehicleRepository.save(vehicle));
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> getMyVehicles(AppUser user) {
        OwnerProfile owner = ownerProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner profile not found."
                ));

        return ownerVehicleRepository
                .findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toVehicleResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OwnerProfileResponse> getAllOwners() {
        return ownerProfileRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toOwnerResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> getAllVehicles() {
        return ownerVehicleRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toVehicleResponse)
                .toList();
    }

    @Transactional
    public OwnerProfileResponse verifyOwner(Long ownerId, VerificationRequest request) {
        OwnerProfile owner = ownerProfileRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner not found."
                ));

        String status = validateStatus(request.status());
        owner.setVerificationStatus(status);
        owner.setAdminRemarks(request.remarks());

        return toOwnerResponse(ownerProfileRepository.save(owner));
    }

    @Transactional
    public VehicleResponse verifyVehicle(
            Long vehicleId,
            VerificationRequest request
    ) {
        OwnerVehicle vehicle = ownerVehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Vehicle not found."
                ));

        String status = validateStatus(request.status());

        // Approval se pehle required documents verify karo
        if ("APPROVED".equals(status)) {

            List<PartnerDocument> documents =
                    documentRepository.findByVehicle_Id(vehicleId);

            Set<String> approvedDocuments = documents.stream()
                    .filter(doc -> "APPROVED".equalsIgnoreCase(
                            doc.getVerificationStatus()
                    ))
                    .map(doc -> doc.getDocumentType().toUpperCase(Locale.ROOT))
                    .collect(Collectors.toSet());

            List<String> requiredDocuments = List.of(
                    "RC",
                    "INSURANCE",
                    "PERMIT",
                    "FITNESS",
                    "PUC"
            );

            List<String> missingDocuments = requiredDocuments.stream()
                    .filter(type -> !approvedDocuments.contains(type))
                    .toList();

            if (!missingDocuments.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Vehicle cannot be approved. Documents missing or not approved: "
                                + String.join(", ", missingDocuments)
                );
            }
        }

        vehicle.setVerificationStatus(status);
        vehicle.setAdminRemarks(request.remarks());

        // Approval ke baad bhi activation separately hogi
        vehicle.setAvailabilityStatus("INACTIVE");

        return toVehicleResponse(
                ownerVehicleRepository.save(vehicle)
        );
    }

    private String validateStatus(String status) {
        if (status == null ||
                !(status.equalsIgnoreCase("APPROVED")
                        || status.equalsIgnoreCase("REJECTED")
                        || status.equalsIgnoreCase("PENDING"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be APPROVED, REJECTED or PENDING."
            );
        }
        return status.toUpperCase(Locale.ROOT);
    }

    private OwnerProfileResponse toOwnerResponse(OwnerProfile owner) {
        AppUser user = owner.getUser();

        return new OwnerProfileResponse(
                owner.getId(),
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                owner.getOwnerType(),
                owner.getBusinessName(),
                owner.getAddress(),
                owner.getCity(),
                owner.getPanNumber(),
                owner.getGstNumber(),
                owner.getVerificationStatus(),
                owner.getAdminRemarks()
        );
    }

    private VehicleResponse toVehicleResponse(OwnerVehicle vehicle) {
        OwnerProfile owner = vehicle.getOwner();

        return new VehicleResponse(
                vehicle.getId(),
                owner.getId(),
                owner.getUser().getName(),
                vehicle.getVehicleCategory(),
                vehicle.getRegistrationNumber(),
                vehicle.getVehicleName(),
                vehicle.getVehicleModel(),
                vehicle.getSeatingCapacity(),
                vehicle.getFuelType(),
                vehicle.getManufacturingYear(),
                vehicle.getVerificationStatus(),
                vehicle.getAvailabilityStatus(),
                vehicle.getAdminRemarks()
        );
    }
}
