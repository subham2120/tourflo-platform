package com.tourflo.repository;

import com.tourflo.entity.DriverDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DriverDocumentRepository
        extends JpaRepository<DriverDocument, Long> {

    List<DriverDocument> findByDriverIdOrderByUploadedAtDesc(Long driverId);

    Optional<DriverDocument> findByIdAndDriverId(
            Long id,
            Long driverId
    );
}