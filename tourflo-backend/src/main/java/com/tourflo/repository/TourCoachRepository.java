
package com.tourflo.repository;

import com.tourflo.entity.TourCoachRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TourCoachRepository extends JpaRepository<TourCoachRoute, Long> {

    List<TourCoachRoute> findByPickupCityContainingIgnoreCaseAndDestinationCityContainingIgnoreCase(
            String pickupCity,
            String destinationCity
    );

    // TiDB-compatible row locking query
    @Query(
            value = "SELECT * FROM tour_coach_routes WHERE id = :routeId FOR UPDATE",
            nativeQuery = true
    )
    Optional<TourCoachRoute> findByIdForUpdate(
            @Param("routeId") Long routeId
    );
}
