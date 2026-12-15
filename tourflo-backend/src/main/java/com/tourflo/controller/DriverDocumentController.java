package com.tourflo.controller;

import com.tourflo.service.DriverDocumentService;
import com.tourflo.service.DriverDocumentService.DocumentResponse;
import com.tourflo.service.DriverDocumentService.DownloadFile;

import lombok.RequiredArgsConstructor;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/drivers/{driverId}/documents")
@RequiredArgsConstructor
public class DriverDocumentController {

    private final DriverDocumentService service;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> upload(
            @PathVariable Long driverId,
            @RequestParam String documentType,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.upload(driverId, documentType, file));
    }

    @GetMapping
    public List<DocumentResponse> getDocuments(
            @PathVariable Long driverId
    ) {
        return service.getDocuments(driverId);
    }

    @GetMapping("/{documentId}/download")
    public ResponseEntity<Resource> download(
            @PathVariable Long driverId,
            @PathVariable Long documentId
    ) {
        return fileResponse(
                service.download(driverId, documentId),
                false
        );
    }

    @GetMapping("/{documentId}/preview")
    public ResponseEntity<Resource> preview(
            @PathVariable Long driverId,
            @PathVariable Long documentId
    ) {
        DownloadFile file = service.download(driverId, documentId);

        if (!file.contentType().startsWith("image/")) {
            return ResponseEntity
                    .status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                    .build();
        }

        return fileResponse(file, true);
    }

    @PutMapping("/{documentId}/verification")
    public DocumentResponse verify(
            @PathVariable Long driverId,
            @PathVariable Long documentId,
            @RequestBody Map<String, String> request
    ) {
        return service.verify(
                driverId,
                documentId,
                request.get("status"),
                request.get("remarks")
        );
    }

    private ResponseEntity<Resource> fileResponse(
            DownloadFile file,
            boolean inline
    ) {

        ContentDisposition disposition = (
                inline
                        ? ContentDisposition.inline()
                        : ContentDisposition.attachment()
        )
                .filename(file.originalFileName(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        disposition.toString()
                )
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(file.resource());
    }
}