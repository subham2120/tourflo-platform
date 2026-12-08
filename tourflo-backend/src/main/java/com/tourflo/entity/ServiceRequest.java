
package com.tourflo.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "service_requests")
public class ServiceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 40)
    private String serviceType;

    @Column(length = 120)
    private String customerName;

    @Column(length = 150)
    private String phoneOrEmail;

    @Column(length = 150)
    private String city;

    @Column(length = 2000)
    private String details;

    // Structured rental trip details
    @Column(length = 50)
    private String tripScope;

    @Column(length = 50)
    private String tripMode;

    @Column(length = 180)
    private String pickupLocation;

    @Column(length = 180)
    private String dropLocation;

    @Column(length = 50)
    private String travelDateTime;

    @Column(length = 50)
    private String passengerTier;

    @Column(length = 100)
    private String tripPurpose;

    // Admin-only internal notes
    @Column(length = 4000)
    private String adminNotes;

    @Column(length = 40)
    private String status = "SUBMITTED";

    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    public void beforeSave() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null || status.isBlank()) {
            status = "SUBMITTED";
        }
    }
}
