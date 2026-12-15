
package com.tourflo.controller;

import com.tourflo.entity.PartnerDocument;
import com.tourflo.service.PartnerDocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/documents")
@RequiredArgsConstructor
public class AdminDocumentController {

    private final PartnerDocumentService service;

    @GetMapping
    public List<OwnerDocumentController.DocumentResponse> allDocuments() {

        return service.getAllDocuments().stream()
                .map(d -> new OwnerDocumentController.DocumentResponse(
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
                ))
                .toList();
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id) {

        Resource resource = service.downloadAdminDocument(id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    public record DocumentVerificationRequest(
            String status,
            String remarks
    ) {}

    @PutMapping("/{id}/verification")
    public PartnerDocumentService.AdminDocumentVerificationResponse verifyDocument(
            @PathVariable Long id,
            @RequestBody DocumentVerificationRequest request
    ) {
        return service.verifyDocument(
                id,
                request.status(),
                request.remarks()
        );
    }
}
