
package com.tourflo.repository;

import com.tourflo.entity.Bus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BusRepository extends JpaRepository<Bus, Long> {

    Optional<Bus> findByRegistrationNumber(String registrationNumber);

    List<Bus> findByStatus(String status);

    boolean existsByRegistrationNumber(String registrationNumber);
}
