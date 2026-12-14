
package com.tourflo.repository;

import com.tourflo.entity.PartnerDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PartnerDocumentRepository
        extends JpaRepository<PartnerDocument, Long> {

    List<PartnerDocument> findByOwnerIdOrderByUploadedAtDesc(Long ownerId);

    List<PartnerDocument> findAllByOrderByUploadedAtDesc();

    Optional<PartnerDocument> findByIdAndOwnerId(Long id, Long ownerId);
    List<PartnerDocument> findByVehicle_Id(Long vehicleId);
}
