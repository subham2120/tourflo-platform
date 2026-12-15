
package com.tourflo.service;

import com.tourflo.entity.*;
import com.tourflo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.util.Locale;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PartnerDocumentService {

    private final OwnerProfileRepository ownerRepository;
    private final OwnerVehicleRepository vehicleRepository;
    private final PartnerDocumentRepository documentRepository;

    private final DriverRepository driverRepository;

    @Value("${app.upload.dir:./private-uploads}")
    private String uploadDirectory;

    private static final Set<String> ALLOWED_TYPES =
            Set.of("application/pdf", "image/jpeg", "image/png");

    private static final Set<String> OWNER_DOCS =
            Set.of("PAN", "IDENTITY_PROOF", "PROFILE_PHOTO", "BUSINESS_PROOF");

    private static final Set<String> VEHICLE_DOCS =
            Set.of("RC", "INSURANCE", "PERMIT", "FITNESS", "PUC", "VEHICLE_PHOTO");

    private static final Set<String> DRIVER_DOCS =
            Set.of("DRIVER_PHOTO", "DRIVING_LICENSE", "DRIVER_ID_PROOF");


    @Transactional
    public PartnerDocument upload(
            AppUser user,
            String documentType,
            Long vehicleId,
            MultipartFile file) {
        return upload(user, documentType, vehicleId, null, file);
    }

    @Transactional
    public PartnerDocument upload(
            AppUser user,
            String documentType,
            Long vehicleId,
            Long driverId,
            MultipartFile file) {

        OwnerProfile owner = ownerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Create owner profile first."));

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select a document.");
        }

        if (file.getSize() > 10L * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Maximum file size is 10 MB.");
        }

        if (vehicleId != null && driverId != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Upload document for either vehicle or driver, not both.");
        }

        String type = documentType == null
                ? "" : documentType.trim().toUpperCase(Locale.ROOT);

        OwnerVehicle vehicle = null;
        Driver driver = null;

        if (driverId != null) {
            if (!DRIVER_DOCS.contains(type)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid driver document type.");
            }

            driver = driverRepository.findById(driverId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Driver not found."));

            if (driver.getOwner() == null
                    || !driver.getOwner().getId().equals(owner.getId())
                    || !"OWNER".equalsIgnoreCase(driver.getSourceType())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "This driver does not belong to you.");
            }

        } else if (vehicleId != null) {
            if (!VEHICLE_DOCS.contains(type)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid vehicle document type.");
            }

            vehicle = vehicleRepository.findById(vehicleId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Vehicle not found."));

            if (!vehicle.getOwner().getId().equals(owner.getId())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "This vehicle does not belong to you.");
            }

        } else if (!OWNER_DOCS.contains(type)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid owner document type.");
        }

        String contentType = file.getContentType();
        if (contentType == null
                || !ALLOWED_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF, JPG and PNG files are allowed.");
        }

        String originalName = Paths.get(
                file.getOriginalFilename() == null
                        ? "document" : file.getOriginalFilename()
        ).getFileName().toString();

        String extension = getExtension(originalName);
        if (!Set.of("pdf", "jpg", "jpeg", "png").contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file extension.");
        }

        String storedName = UUID.randomUUID() + "." + extension;
        Path directory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
        Path destination = directory.resolve(storedName).normalize();

        if (!destination.startsWith(directory)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file path.");
        }

        try {
            Files.createDirectories(directory);
            file.transferTo(destination);
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not save document.");
        }

        try {
            PartnerDocument document = new PartnerDocument();
            document.setOwner(owner);
            document.setVehicle(vehicle);
            document.setDriver(driver);
            document.setDocumentType(type);
            document.setOriginalFileName(originalName);
            document.setStoredFileName(storedName);
            document.setContentType(contentType);
            document.setFileSize(file.getSize());
            document.setVerificationStatus("PENDING");

            return documentRepository.save(document);

        } catch (RuntimeException ex) {
            try {
                Files.deleteIfExists(destination);
            } catch (IOException ignored) {
            }
            throw ex;
        }
    }


    @Transactional(readOnly = true)
    public List<PartnerDocument> getMyDocuments(AppUser user) {
        OwnerProfile owner = ownerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner profile not found."
                ));

        return documentRepository.findByOwnerIdOrderByUploadedAtDesc(owner.getId());
    }

    @Transactional(readOnly = true)
    public List<PartnerDocument> getAllDocuments() {
        return documentRepository.findAllByOrderByUploadedAtDesc();
    }

    @Transactional(readOnly = true)
    public Resource downloadMyDocument(AppUser user, Long documentId) {
        OwnerProfile owner = ownerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner profile not found."
                ));

        PartnerDocument document = documentRepository
                .findByIdAndOwnerId(documentId, owner.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Document not found."
                ));

        return loadFile(document);
    }

    @Transactional(readOnly = true)
    public Resource downloadAdminDocument(Long documentId) {
        PartnerDocument document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Document not found."
                ));

        return loadFile(document);
    }

    private Resource loadFile(PartnerDocument document) {
        try {
            Path path = Paths.get(uploadDirectory)
                    .toAbsolutePath().normalize()
                    .resolve(document.getStoredFileName()).normalize();

            if (!path.startsWith(Paths.get(uploadDirectory).toAbsolutePath().normalize())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid path.");
            }

            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Stored file not found."
                );
            }
            return resource;
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Could not read document."
            );
        }
    }

    private String getExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot < 0 ? "" : filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    @Transactional
    public AdminDocumentVerificationResponse verifyDocument(
            Long documentId,
            String status,
            String remarks
    ) {
        String normalizedStatus = status == null
                ? ""
                : status.trim().toUpperCase(Locale.ROOT);

        if (!normalizedStatus.equals("APPROVED")
                && !normalizedStatus.equals("REJECTED")
                && !normalizedStatus.equals("PENDING")) {
            throw new IllegalArgumentException(
                    "Status must be APPROVED, REJECTED or PENDING"
            );
        }

        if (normalizedStatus.equals("REJECTED")
                && (remarks == null || remarks.isBlank())) {
            throw new IllegalArgumentException(
                    "Rejection reason is required"
            );
        }

        PartnerDocument document = documentRepository
                .findById(documentId)
                .orElseThrow(() -> new RuntimeException(
                        "Document not found with ID: " + documentId
                ));

        document.setVerificationStatus(normalizedStatus);
        document.setAdminRemarks(
                remarks == null ? null : remarks.trim()
        );

        PartnerDocument saved = documentRepository.save(document);

        return new AdminDocumentVerificationResponse(
                saved.getId(),
                saved.getDocumentType(),
                saved.getVerificationStatus(),
                saved.getAdminRemarks()
        );
    }

    public record AdminDocumentVerificationResponse(
            Long id,
            String documentType,
            String verificationStatus,
            String adminRemarks
    ) {}
}
