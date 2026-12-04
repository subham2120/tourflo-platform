package com.tourflo.repository;

import com.tourflo.entity.RentalContent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RentalContentRepository extends JpaRepository<RentalContent, Long> {
    List<RentalContent> findByActiveTrueOrderBySortOrderAsc();
    Optional<RentalContent> findByContentKey(String contentKey);
}
