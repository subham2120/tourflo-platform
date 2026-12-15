package com.tourflo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "driver_documents",
        indexes = {
                @Index(name = "idx_driver_documents_driver", columnList = "driver_id")
        }
)
public class DriverDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "driver_id", nullable = false)
    private Driver driver;

    @Column(nullable = false, length = 40)
    private String documentType;

    @Column(nullable = false, length = 255)
    private String originalFileName;

    @Column(nullable = false, unique = true, length = 100)
    private String storedFileName;

    @Column(nullable = false, length = 100)
    private String contentType;

    @Column(nullable = false)
    private Long fileSize;

    @Column(nullable = false, length = 20)
    private String verificationStatus = "PENDING";

    @Column(length = 500)
    private String adminRemarks;

    @Column(nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    public Long getId() { return id; }

    public Driver getDriver() { return driver; }
    public void setDriver(Driver driver) { this.driver = driver; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String value) { this.documentType = value; }

    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String value) { this.originalFileName = value; }

    public String getStoredFileName() { return storedFileName; }
    public void setStoredFileName(String value) { this.storedFileName = value; }

    public String getContentType() { return contentType; }
    public void setContentType(String value) { this.contentType = value; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long value) { this.fileSize = value; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String value) { this.verificationStatus = value; }

    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String value) { this.adminRemarks = value; }

    public LocalDateTime getUploadedAt() { return uploadedAt; }
}