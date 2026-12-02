
package com.tourflo.repository;

import com.tourflo.entity.TourCoachRoute;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TourCoachRepository extends JpaRepository<TourCoachRoute, Long> {

    List<TourCoachRoute> findByPickupCityContainingIgnoreCaseAndDestinationCityContainingIgnoreCase(
            String pickupCity, String destinationCity
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from TourCoachRoute r where r.id = :routeId")
    Optional<TourCoachRoute> findByIdForUpdate(
            @Param("routeId") Long routeId
    );
}
