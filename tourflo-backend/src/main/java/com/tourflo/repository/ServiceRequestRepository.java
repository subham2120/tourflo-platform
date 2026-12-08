
package com.tourflo.repository;

import com.tourflo.entity.ServiceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceRequestRepository
        extends JpaRepository<ServiceRequest, Long> {

    List<ServiceRequest> findByServiceTypeIgnoreCaseOrderByCreatedAtDesc(
            String serviceType
    );

    long countByServiceTypeIgnoreCase(String serviceType);
}
