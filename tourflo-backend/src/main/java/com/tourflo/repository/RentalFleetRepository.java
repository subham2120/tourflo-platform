
package com.tourflo.repository;

import com.tourflo.entity.RentalFleet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalFleetRepository extends JpaRepository<RentalFleet, Long> {

    List<RentalFleet> findByActiveTrueOrderByDisplayOrderAsc();

    List<RentalFleet> findAllByOrderByDisplayOrderAsc();
}
