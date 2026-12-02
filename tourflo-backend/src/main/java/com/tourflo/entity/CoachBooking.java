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

    // bookingAmount is the amount requested from the customer; amountPaid is set only after capture.
    private Double bookingAmount;
    private Double amountPaid;

    // PENDING_PAYMENT, CONFIRMED, PAYMENT_FAILED, CANCELLED
    private String status = "PENDING_PAYMENT";
    private String paymentStatus = "CREATED";

    @Column(unique = true, length = 80)
    private String razorpayOrderId;

    @Column(length = 80)
    private String razorpayPaymentId;

    @Column(length = 80)
    private String razorpayRefundId;

    @Column(length = 40)
    private String refundStatus;

    private LocalDateTime bookedAt = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "route_id")
    private TourCoachRoute tourRoute;
}
