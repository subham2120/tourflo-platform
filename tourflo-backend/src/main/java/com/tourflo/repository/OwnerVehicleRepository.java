
package com.tourflo.repository;

import com.tourflo.entity.OwnerVehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OwnerVehicleRepository extends JpaRepository<OwnerVehicle, Long> {

    List<OwnerVehicle> findAllByOrderByCreatedAtDesc();

    List<OwnerVehicle> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    boolean existsByRegistrationNumberIgnoreCase(String registrationNumber);

}
