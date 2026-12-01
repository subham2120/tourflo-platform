package com.tourflo.repository;

import com.tourflo.entity.TourCoachRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TourCoachRepository extends JpaRepository<TourCoachRoute, Long> {
    List<TourCoachRoute> findByPickupCityContainingIgnoreCaseAndDestinationCityContainingIgnoreCase(
            String pickupCity, String destinationCity
    );
}