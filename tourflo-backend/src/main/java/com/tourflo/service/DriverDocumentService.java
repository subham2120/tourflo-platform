package com.tourflo.service;

import com.tourflo.entity.Driver;
import com.tourflo.entity.DriverDocument;
import com.tourflo.repository.DriverDocumentRepository;
import com.tourflo.repository.DriverRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DriverDocumentService {

    private final DriverRepository driverRepository;
    private final DriverDocumentRepository documentRepository;

    @Value("${app.upload.dir:./private-uploads}")
    private String uploadDirectory;

    private static final Set<String> DOCUMENT_TYPES = Set.of(
            "DRIVER_PHOTO",
            "DRIVING_LICENSE_FRONT",
            "DRIVING_LICENSE_BACK",
            "PAN_CARD",
            "AADHAAR_MASKED",
            "OTHER_ID_PROOF"
    );

    private static final Set<String> MIME_TYPES = Set.of(
            "application/pdf",
            "image/jpeg",
            "image/png"
    );

    private static final Set<String> EXTENSIONS = Set.of(
            "pdf", "jpg", "jpeg", "png"
    );

    public record DocumentResponse(
            Long id,
            Long driverId,
            String documentType,
            String originalFileName,
            String contentType,
            Long fileSize,
            String verificationStatus,
            String adminRemarks,
            java.time.LocalDateTime uploadedAt
    ) {}

    public record DownloadFile(
            Resource resource,
            String originalFileName,
            String contentType
    ) {}

    @Transactional
    public DocumentResponse upload(
            Long driverId,
            String documentType,
            MultipartFile file
    ) {

        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Driver not found."
                ));

        String type = documentType == null
                ? ""
                : documentType.trim().toUpperCase(Locale.ROOT);

        if (!DOCUMENT_TYPES.contains(type)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid document type."
            );
        }

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select a file."
            );
        }

        if (file.getSize() > 10L * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Maximum file size is 10 MB."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !MIME_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF, JPG and PNG files are supported."
            );
        }

        if ("DRIVER_PHOTO".equals(type) &&
                !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Driver photo must be JPG or PNG."
            );
        }

        String originalName = file.getOriginalFilename();

        originalName = originalName == null
                ? "document"
                : Paths.get(originalName).getFileName().toString();

        int dot = originalName.lastIndexOf('.');
        String extension = dot < 0
                ? ""
                : originalName.substring(dot + 1).toLowerCase(Locale.ROOT);

        if (!EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file extension."
            );
        }

        if ((contentType.equalsIgnoreCase("application/pdf") && !extension.equals("pdf"))
                || (contentType.equalsIgnoreCase("image/jpeg")
                && !Set.of("jpg", "jpeg").contains(extension))
                || (contentType.equalsIgnoreCase("image/png") && !extension.equals("png"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File extension does not match its content type."
            );
        }

        String storedName = UUID.randomUUID() + "." + extension;

        Path directory = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize()
                .resolve("drivers")
                .normalize();

        Path destination = directory.resolve(storedName).normalize();

        if (!destination.startsWith(directory)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file path."
            );
        }

        try {
            Files.createDirectories(directory);
            file.transferTo(destination);

            DriverDocument document = new DriverDocument();
            document.setDriver(driver);
            document.setDocumentType(type);
            document.setOriginalFileName(originalName);
            document.setStoredFileName(storedName);
            document.setContentType(contentType);
            document.setFileSize(file.getSize());
            document.setVerificationStatus("PENDING");

            return toResponse(documentRepository.save(document));

        } catch (IOException | RuntimeException ex) {
            try {
                Files.deleteIfExists(destination);
            } catch (IOException ignored) {
            }

            if (ex instanceof ResponseStatusException responseException) {
                throw responseException;
            }

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not save driver document."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> getDocuments(Long driverId) {

        if (!driverRepository.existsById(driverId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Driver not found."
            );
        }

        return documentRepository
                .findByDriverIdOrderByUploadedAtDesc(driverId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DownloadFile download(Long driverId, Long documentId) {

        DriverDocument document = findDocument(driverId, documentId);

        try {
            Path directory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize()
                    .resolve("drivers")
                    .normalize();

            Path path = directory.resolve(document.getStoredFileName())
                    .normalize();

            if (!path.startsWith(directory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid file path."
                );
            }

            Resource resource = new UrlResource(path.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Document file not found."
                );
            }

            return new DownloadFile(
                    resource,
                    document.getOriginalFileName(),
                    document.getContentType()
            );

        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not read document."
            );
        }
    }

    @Transactional
    public DocumentResponse verify(
            Long driverId,
            Long documentId,
            String status,
            String remarks
    ) {

        String normalized = status == null
                ? ""
                : status.trim().toUpperCase(Locale.ROOT);

        if (!Set.of("PENDING", "APPROVED", "REJECTED").contains(normalized)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid verification status."
            );
        }

        if ("REJECTED".equals(normalized) &&
                (remarks == null || remarks.isBlank())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rejection reason is required."
            );
        }

        DriverDocument document = findDocument(driverId, documentId);

        document.setVerificationStatus(normalized);
        document.setAdminRemarks(
                remarks == null || remarks.isBlank()
                        ? null
                        : remarks.trim()
        );

        return toResponse(documentRepository.save(document));
    }

    private DriverDocument findDocument(Long driverId, Long documentId) {

        return documentRepository.findByIdAndDriverId(documentId, driverId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Document not found."
                ));
    }

    private DocumentResponse toResponse(DriverDocument document) {

        return new DocumentResponse(
                document.getId(),
                document.getDriver().getId(),
                document.getDocumentType(),
                document.getOriginalFileName(),
                document.getContentType(),
                document.getFileSize(),
                document.getVerificationStatus(),
                document.getAdminRemarks(),
                document.getUploadedAt()
        );
    }
}