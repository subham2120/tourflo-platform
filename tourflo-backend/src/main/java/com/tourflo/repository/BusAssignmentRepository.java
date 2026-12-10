
package com.tourflo.repository;

import com.tourflo.entity.BusAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BusAssignmentRepository extends JpaRepository<BusAssignment, Long> {

    List<BusAssignment> findAllByOrderByAssignedAtDesc();

    List<BusAssignment> findByStatusOrderByAssignedAtDesc(String status);

    boolean existsByBusIdAndStatus(Long busId, String status);

    boolean existsByDriverIdAndStatus(Long driverId, String status);
}
