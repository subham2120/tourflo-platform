
package com.tourflo.repository;

import com.tourflo.entity.RentalOccasion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentalOccasionRepository
        extends JpaRepository<RentalOccasion, Long> {

    List<RentalOccasion> findByActiveTrueOrderByDisplayOrderAsc();

    List<RentalOccasion> findAllByOrderByDisplayOrderAsc();
}
