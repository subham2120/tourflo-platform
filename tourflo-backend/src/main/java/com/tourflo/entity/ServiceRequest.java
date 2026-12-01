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

    private String serviceType; // RENTALS, LUXE_CAB, CORPORATE_TIEUP, CORPORATE_PASS, ADS, CAREERS
    private String customerName;
    private String phoneOrEmail;
    private String city;
    private String details;     // e.g. "8 Hrs / 80 Km Innova Crysta" ya "Monthly Pass - 20 Rides"
    private String status = "SUBMITTED";
    private LocalDateTime createdAt = LocalDateTime.now();
}