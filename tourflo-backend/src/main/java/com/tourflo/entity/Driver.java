
package com.tourflo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "drivers",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_driver_license",
                        columnNames = "license_number"
                )
        }
)
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // NULL for Tourflo's own drivers; populated for owner-added drivers.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private OwnerProfile owner;

    @Column(nullable = false, length = 20)
    private String sourceType = "TOURFLO"; // OWNER / TOURFLO

    @Column(name = "driver_name", nullable = false, length = 100)
    private String driverName;

    @Column(length = 100)
    private String fatherName;

    private LocalDate dateOfBirth;

    @Column(nullable = false, length = 15)
    private String phone;

    @Column(length = 15)
    private String emergencyContactNumber;

    @Column(length = 500)
    private String address;

    @Column(length = 20)
    private String panNumber;

    @Column(name = "license_number", nullable = false, length = 50)
    private String licenseNumber;

    private LocalDate licenseExpiryDate;

    @Column(length = 100)
    private String qualification;

    private Integer experienceYears;

    @Column(precision = 12, scale = 2)
    private BigDecimal salary;

    private LocalDate dateOfJoining;

    // Existing operational status, used by bus assignment.
    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    // Separate document verification status.
    @Column(nullable = false, length = 20)
    private String verificationStatus = "PENDING";

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }

    public OwnerProfile getOwner() { return owner; }
    public void setOwner(OwnerProfile owner) { this.owner = owner; }

    public String getSourceType() { return sourceType; }
    public void setSourceType(String value) { this.sourceType = value; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String value) { this.driverName = value; }

    public String getFatherName() { return fatherName; }
    public void setFatherName(String value) { this.fatherName = value; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate value) { this.dateOfBirth = value; }

    public String getPhone() { return phone; }
    public void setPhone(String value) { this.phone = value; }

    public String getEmergencyContactNumber() { return emergencyContactNumber; }
    public void setEmergencyContactNumber(String value) { this.emergencyContactNumber = value; }

    public String getAddress() { return address; }
    public void setAddress(String value) { this.address = value; }

    public String getPanNumber() { return panNumber; }
    public void setPanNumber(String value) { this.panNumber = value; }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String value) { this.licenseNumber = value; }

    public LocalDate getLicenseExpiryDate() { return licenseExpiryDate; }
    public void setLicenseExpiryDate(LocalDate value) { this.licenseExpiryDate = value; }

    public String getQualification() { return qualification; }
    public void setQualification(String value) { this.qualification = value; }

    public Integer getExperienceYears() { return experienceYears; }
    public void setExperienceYears(Integer value) { this.experienceYears = value; }

    public BigDecimal getSalary() { return salary; }
    public void setSalary(BigDecimal value) { this.salary = value; }

    public LocalDate getDateOfJoining() { return dateOfJoining; }
    public void setDateOfJoining(LocalDate value) { this.dateOfJoining = value; }

    public String getStatus() { return status; }
    public void setStatus(String value) { this.status = value; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String value) { this.verificationStatus = value; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
