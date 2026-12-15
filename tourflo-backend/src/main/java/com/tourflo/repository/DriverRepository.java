
package com.tourflo.repository;

import com.tourflo.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {

    Optional<Driver> findByLicenseNumber(String licenseNumber);

    List<Driver> findByStatus(String status);

    boolean existsByLicenseNumber(String licenseNumber);

    List<Driver> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    Optional<Driver> findByIdAndOwnerId(Long id, Long ownerId);

}
