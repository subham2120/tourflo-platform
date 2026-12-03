package com.tourflo.repository;

import com.tourflo.entity.CoachBooking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CoachBookingRepository extends JpaRepository<CoachBooking, Long> {

    List<CoachBooking> findByPassengerPhoneOrderByBookedAtDesc(String phone);

    long countByTourRoute_Id(Long routeId);

    long countByStatus(String status);

    List<CoachBooking> findByTourRoute_IdAndTravelDateAndStatus(
            Long routeId, LocalDate travelDate, String status);

    boolean existsByTourRoute_IdAndTravelDateAndSeatNumberAndStatus(
            Long routeId, LocalDate travelDate, String seatNumber, String status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from CoachBooking b where b.id = :bookingId")
    Optional<CoachBooking> findByIdForUpdate(@Param("bookingId") Long bookingId);

    @Query("select b.seatNumber from CoachBooking b " +
            "where b.tourRoute.id = :routeId and b.travelDate = :travelDate " +
            "and (b.status = 'CONFIRMED' or " +
            "(b.status = 'PENDING_PAYMENT' and b.bookedAt >= :pendingSince))")
    List<String> findReservedSeats(@Param("routeId") Long routeId,
                                   @Param("travelDate") LocalDate travelDate,
                                   @Param("pendingSince") LocalDateTime pendingSince);

    @Query("select count(b) from CoachBooking b " +
            "where b.tourRoute.id = :routeId and b.travelDate = :travelDate " +
            "and b.seatNumber = :seatNumber and " +
            "(b.status = 'CONFIRMED' or " +
            "(b.status = 'PENDING_PAYMENT' and b.bookedAt >= :pendingSince))")
    long countActiveSeatReservations(@Param("routeId") Long routeId,
                                     @Param("travelDate") LocalDate travelDate,
                                     @Param("seatNumber") String seatNumber,
                                     @Param("pendingSince") LocalDateTime pendingSince);

    @Query("select count(b) from CoachBooking b " +
            "where b.tourRoute.id = :routeId and b.travelDate = :travelDate " +
            "and b.seatNumber = :seatNumber and b.id <> :bookingId and " +
            "(b.status = 'CONFIRMED' or " +
            "(b.status = 'PENDING_PAYMENT' and b.bookedAt >= :pendingSince))")
    long countOtherActiveSeatReservations(@Param("routeId") Long routeId,
                                          @Param("travelDate") LocalDate travelDate,
                                          @Param("seatNumber") String seatNumber,
                                          @Param("bookingId") Long bookingId,
                                          @Param("pendingSince") LocalDateTime pendingSince);
}