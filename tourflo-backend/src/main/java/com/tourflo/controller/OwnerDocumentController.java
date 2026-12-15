
package com.tourflo.controller;

import com.tourflo.entity.AppUser;
import com.tourflo.entity.PartnerDocument;
import com.tourflo.service.PartnerDocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/owner/documents")
@RequiredArgsConstructor
public class OwnerDocumentController {

    private final PartnerDocumentService service;

    public record DocumentResponse(
            Long id,
            Long ownerId,
            Long vehicleId,
            Long driverId,
            String documentType,
            String originalFileName,
            String contentType,
            Long fileSize,
            String verificationStatus,
            String adminRemarks
    ) {}

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public DocumentResponse upload(
            @AuthenticationPrincipal AppUser user,
            @RequestParam String documentType,
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) Long driverId,
            @RequestParam("file") MultipartFile file) {

        return toResponse(
                service.upload(user, documentType, vehicleId, driverId, file)
        );
    }

    @GetMapping
    public List<DocumentResponse> myDocuments(
            @AuthenticationPrincipal AppUser user) {

        return service.getMyDocuments(user).stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(
            @AuthenticationPrincipal AppUser user,
            @PathVariable Long id) {

        Resource resource = service.downloadMyDocument(user, id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" +
                                resource.getFilename() + "\"")
                .body(resource);
    }

    private DocumentResponse toResponse(PartnerDocument d) {
        return new DocumentResponse(
                d.getId(),
                d.getOwner().getId(),
                d.getVehicle() == null ? null : d.getVehicle().getId(),
                d.getDriver() == null ? null : d.getDriver().getId(),
                d.getDocumentType(),
                d.getOriginalFileName(),
                d.getContentType(),
                d.getFileSize(),
                d.getVerificationStatus(),
                d.getAdminRemarks()
        );
    }
}
