
package com.tourflo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "owner_vehicles",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_owner_vehicle_registration",
                columnNames = "registration_number"
        )
)
public class OwnerVehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private OwnerProfile owner;

    @Column(nullable = false, length = 30)
    private String vehicleCategory; // BUS, MINI_BUS, TEMPO_TRAVELLER, CAR, LUXURY_CAR

    @Column(nullable = false, length = 30)
    private String registrationNumber;

    @Column(length = 120)
    private String vehicleName;

    @Column(length = 120)
    private String vehicleModel;

    private Integer seatingCapacity;

    @Column(length = 30)
    private String fuelType;

    private Integer manufacturingYear;

    @Column(nullable = false, length = 30)
    private String verificationStatus = "PENDING";

    @Column(nullable = false, length = 30)
    private String availabilityStatus = "INACTIVE";

    @Column(length = 1000)
    private String adminRemarks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public OwnerProfile getOwner() { return owner; }
    public void setOwner(OwnerProfile owner) { this.owner = owner; }

    public String getVehicleCategory() { return vehicleCategory; }
    public void setVehicleCategory(String value) { this.vehicleCategory = value; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String value) { this.registrationNumber = value; }

    public String getVehicleName() { return vehicleName; }
    public void setVehicleName(String value) { this.vehicleName = value; }

    public String getVehicleModel() { return vehicleModel; }
    public void setVehicleModel(String value) { this.vehicleModel = value; }

    public Integer getSeatingCapacity() { return seatingCapacity; }
    public void setSeatingCapacity(Integer value) { this.seatingCapacity = value; }

    public String getFuelType() { return fuelType; }
    public void setFuelType(String value) { this.fuelType = value; }

    public Integer getManufacturingYear() { return manufacturingYear; }
    public void setManufacturingYear(Integer value) { this.manufacturingYear = value; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String value) { this.verificationStatus = value; }

    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String value) { this.availabilityStatus = value; }

    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String value) { this.adminRemarks = value; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
