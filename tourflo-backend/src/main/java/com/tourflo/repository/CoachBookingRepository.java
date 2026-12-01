package com.tourflo.repository;

import com.tourflo.entity.CoachBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CoachBookingRepository extends JpaRepository<CoachBooking, Long> {
    List<CoachBooking> findByPassengerPhoneOrderByBookedAtDesc(String phone);
}