package com.tourflo.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "coach_bookings")
public class CoachBooking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String passengerName;
    private String passengerPhone;
    private String selectedBoardingPoint;
    private String seatNumber;
    private LocalDate travelDate;
    private Double amountPaid;
    private String status = "CONFIRMED"; // CONFIRMED ya CANCELLED
    private LocalDateTime bookedAt = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "route_id")
    private TourCoachRoute tourRoute;
}