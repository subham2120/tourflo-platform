package com.tourflo.controller;

import com.tourflo.entity.CoachBooking;
import com.tourflo.entity.ServiceRequest;
import com.tourflo.entity.TourCoachRoute;
import com.tourflo.repository.CoachBookingRepository;
import com.tourflo.repository.ServiceRequestRepository;
import com.tourflo.repository.TourCoachRepository;
import com.tourflo.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tours")
@RequiredArgsConstructor
public class TourCoachController {

    private static final int PAYMENT_HOLD_MINUTES = 10;

    private final TourCoachRepository routeRepo;
    private final CoachBookingRepository bookingRepo;
    private final ServiceRequestRepository serviceRepo;
    private final RazorpayService razorpayService;

    @GetMapping("/search")
    public List<TourCoachRoute> searchTours(
            @RequestParam(defaultValue = "") String pickup,
            @RequestParam(defaultValue = "") String destination) {
        return routeRepo
                .findByPickupCityContainingIgnoreCaseAndDestinationCityContainingIgnoreCase(
                        pickup, destination);
    }

    // Confirmed seats and seats with an active 10-minute payment attempt are unavailable.
    @GetMapping("/{routeId}/seats")
    public ResponseEntity<?> getBookedSeats(
            @PathVariable Long routeId,
            @RequestParam LocalDate date) {
        if (!routeRepo.existsById(routeId)) {
            return ResponseEntity.notFound().build();
        }
        List<String> reservedSeats = bookingRepo.findReservedSeats(
                routeId, date, LocalDateTime.now().minusMinutes(PAYMENT_HOLD_MINUTES));
        return ResponseEntity.ok(Map.of("bookedSeats", reservedSeats));
    }

    // Create a pending booking and a Razorpay order. Do not confirm a ticket here.
    @PostMapping("/{routeId}/payment/order")
    @Transactional
    public ResponseEntity<?> createPaymentOrder(
            @PathVariable Long routeId,
            @RequestBody Map<String, Object> payload) {

        String seat = value(payload, "seatNumber").toUpperCase();
        String name = value(payload, "passengerName");
        String phone = value(payload, "passengerPhone");
        String boardingPoint = value(payload, "boardingPoint");
        String dateText = value(payload, "travelDate");

        if (!seat.matches("^[1-8][A-D]$") || name.length() < 2 || name.length() > 80
                || !phone.matches("^[6-9][0-9]{9}$") || boardingPoint.isBlank() || dateText.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Enter a valid seat, passenger name, 10-digit mobile number, pickup stop and travel date."));
        }

        final LocalDate travelDate;
        try {
            travelDate = LocalDate.parse(dateText);
        } catch (DateTimeParseException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid travel date."));
        }
        if (travelDate.isBefore(LocalDate.now())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Past date booking is not allowed."));
        }

        TourCoachRoute route = routeRepo.findByIdForUpdate(routeId).orElse(null);
        if (route == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Route not found."));
        }

        int row = Character.digit(seat.charAt(0), 10);
        int column = "ABCD".indexOf(seat.charAt(1));
        int seatIndex = (row - 1) * 4 + column + 1;
        int capacity = route.getTotalSeats() == null ? 32 : route.getTotalSeats();
        if (seatIndex < 1 || seatIndex > capacity) {
            return ResponseEntity.badRequest().body(Map.of("message", "This seat is outside the bus capacity."));
        }

        boolean validBoardingPoint = route.getBoardingPoints() == null
                || route.getBoardingPoints().isEmpty()
                || route.getBoardingPoints().contains(boardingPoint)
                || boardingPoint.equalsIgnoreCase(route.getPickupCity());
        if (!validBoardingPoint) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid pickup stop."));
        }

        LocalDateTime pendingSince = LocalDateTime.now().minusMinutes(PAYMENT_HOLD_MINUTES);
        if (bookingRepo.countActiveSeatReservations(routeId, travelDate, seat, pendingSince) > 0) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "message", "Seat already booked or temporarily held. Select another seat."));
        }

        if (route.getFarePerSeat() == null || route.getFarePerSeat() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("message", "Route fare is not configured."));
        }

        long amountPaise;
        try {
            amountPaise = BigDecimal.valueOf(route.getFarePerSeat())
                    .movePointRight(2).longValueExact();
        } catch (ArithmeticException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid route fare."));
        }

        CoachBooking booking = new CoachBooking();
        booking.setPassengerName(name);
        booking.setPassengerPhone(phone);
        booking.setSelectedBoardingPoint(boardingPoint);
        booking.setSeatNumber(seat);
        booking.setTravelDate(travelDate);
        booking.setBookingAmount(route.getFarePerSeat());
        booking.setAmountPaid(null);
        booking.setStatus("PENDING_PAYMENT");
        booking.setPaymentStatus("ORDER_CREATING");
        booking.setBookedAt(LocalDateTime.now());
        booking.setTourRoute(route);
        booking = bookingRepo.saveAndFlush(booking);

        try {
            Map<String, Object> order = razorpayService.createOrder(
                    amountPaise,
                    "tourflo_" + booking.getId(),
                    Map.of("bookingId", String.valueOf(booking.getId()),
                            "routeId", String.valueOf(routeId),
                            "seat", seat,
                            "travelDate", travelDate.toString()));

            String orderId = String.valueOf(order.get("id"));
            if (orderId.isBlank() || "null".equals(orderId)) {
                throw new IllegalStateException("Razorpay did not return an order ID.");
            }

            booking.setRazorpayOrderId(orderId);
            booking.setPaymentStatus("ORDER_CREATED");
            bookingRepo.save(booking);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "bookingId", booking.getId(),
                    "razorpayOrderId", orderId,
                    "keyId", razorpayService.getKeyId(),
                    "amount", amountPaise,
                    "currency", "INR",
                    "name", "Tourflo",
                    "description", route.getTourTitle() + " - Seat " + seat
            ));
        } catch (RuntimeException ex) {
            booking.setStatus("PAYMENT_FAILED");
            booking.setPaymentStatus("ORDER_FAILED");
            bookingRepo.save(booking);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                    "message", "Could not create Razorpay order: " + safeMessage(ex)));
        }
    }

    // A seat becomes CONFIRMED only after signature, order and captured amount are checked.
    @PostMapping("/payments/verify")
    @Transactional
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, Object> payload) {
        long bookingId;
        try {
            bookingId = Long.parseLong(value(payload, "bookingId"));
        } catch (NumberFormatException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid booking ID."));
        }

        String callbackOrderId = value(payload, "razorpayOrderId");
        String paymentId = value(payload, "razorpayPaymentId");
        String signature = value(payload, "razorpaySignature");

        CoachBooking booking = bookingRepo.findByIdForUpdate(bookingId).orElse(null);
        if (booking == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Booking not found."));
        }
        if ("CONFIRMED".equals(booking.getStatus())
                && paymentId.equals(booking.getRazorpayPaymentId())) {
            return ResponseEntity.ok(booking);
        }
        if (!"PENDING_PAYMENT".equals(booking.getStatus())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "message", "This booking is no longer awaiting payment."));
        }
        if (booking.getRazorpayOrderId() == null
                || !booking.getRazorpayOrderId().equals(callbackOrderId)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Payment order does not match this booking."));
        }
        if (!razorpayService.verifyPaymentSignature(
                booking.getRazorpayOrderId(), paymentId, signature)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Payment signature verification failed."));
        }

        try {
            long expectedPaise = BigDecimal.valueOf(booking.getBookingAmount())
                    .movePointRight(2).longValueExact();
            Map<String, Object> payment = razorpayService.fetchPayment(paymentId);

            if (!booking.getRazorpayOrderId().equals(String.valueOf(payment.get("order_id")))
                    || !"INR".equals(String.valueOf(payment.get("currency")))
                    || numberValue(payment.get("amount")) != expectedPaise) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "Payment amount or order details do not match this booking."));
            }

            String paymentStatus = String.valueOf(payment.get("status"));
            if ("authorized".equalsIgnoreCase(paymentStatus)) {
                payment = razorpayService.capturePayment(paymentId, expectedPaise);
                paymentStatus = String.valueOf(payment.get("status"));
            }
            if (!"captured".equalsIgnoreCase(paymentStatus)) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                        "message", "Payment has not been captured yet. Please check the payment status."));
            }

            Long routeId = booking.getTourRoute().getId();
            routeRepo.findByIdForUpdate(routeId);
            long anotherReservation = bookingRepo.countOtherActiveSeatReservations(
                    routeId, booking.getTravelDate(), booking.getSeatNumber(), booking.getId(),
                    LocalDateTime.now().minusMinutes(PAYMENT_HOLD_MINUTES));

            if (anotherReservation > 0) {
                Map<String, Object> refund = razorpayService.createFullRefund(
                        paymentId, expectedPaise, "tourflo_conflict_" + booking.getId());
                booking.setRazorpayPaymentId(paymentId);
                booking.setRazorpayRefundId(String.valueOf(refund.get("id")));
                booking.setRefundStatus(String.valueOf(refund.get("status")));
                booking.setPaymentStatus("REFUND_REQUESTED");
                booking.setStatus("CANCELLED");
                bookingRepo.save(booking);
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                        "message", "Seat was booked by another passenger. A full refund has been requested."));
            }

            booking.setRazorpayPaymentId(paymentId);
            booking.setAmountPaid(booking.getBookingAmount());
            booking.setPaymentStatus("CAPTURED");
            booking.setStatus("CONFIRMED");
            return ResponseEntity.ok(bookingRepo.save(booking));
        } catch (RazorpayService.RazorpayApiException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                    "message", "Razorpay verification/capture request failed: " + safeMessage(ex)));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                    "message", "Payment verification could not be completed: " + safeMessage(ex)));
        }
    }

    // Retired endpoint: direct free booking must not bypass payment verification.
    @PostMapping("/{routeId}/book")
    public ResponseEntity<?> directBookingDisabled(@PathVariable Long routeId) {
        return ResponseEntity.status(HttpStatus.GONE).body(Map.of(
                "message", "Direct booking is disabled. Create a payment order to book this seat."));
    }

    @GetMapping({"/my-tickets", "/bookings"})
    public List<CoachBooking> getTicketsByPhone(@RequestParam String phone) {
        return bookingRepo.findByPassengerPhoneOrderByBookedAtDesc(phone.trim());
    }

    // Pending orders are cancelled directly. Captured payments are refunded before the seat is released.
    @PutMapping("/bookings/{bookingId}/cancel")
    @Transactional
    public ResponseEntity<?> cancelBooking(@PathVariable Long bookingId) {
        CoachBooking booking = bookingRepo.findByIdForUpdate(bookingId).orElse(null);
        if (booking == null) {
            return ResponseEntity.notFound().build();
        }
        if ("CANCELLED".equals(booking.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ticket already cancelled."));
        }

        if ("PENDING_PAYMENT".equals(booking.getStatus())
                || "PAYMENT_FAILED".equals(booking.getStatus())) {
            booking.setStatus("CANCELLED");
            booking.setPaymentStatus("CANCELLED");
            bookingRepo.save(booking);
            return ResponseEntity.ok(Map.of("message", "Pending booking cancelled and seat released."));
        }

        if ("CONFIRMED".equals(booking.getStatus())
                && booking.getRazorpayPaymentId() != null
                && !booking.getRazorpayPaymentId().isBlank()) {
            try {
                long amountPaise = BigDecimal.valueOf(booking.getAmountPaid() == null
                                ? booking.getBookingAmount() : booking.getAmountPaid())
                        .movePointRight(2).longValueExact();
                Map<String, Object> refund = razorpayService.createFullRefund(
                        booking.getRazorpayPaymentId(), amountPaise,
                        "tourflo_cancel_" + booking.getId());
                booking.setRazorpayRefundId(String.valueOf(refund.get("id")));
                booking.setRefundStatus(String.valueOf(refund.get("status")));
                booking.setPaymentStatus("REFUND_REQUESTED");
                booking.setStatus("CANCELLED");
                bookingRepo.save(booking);
                return ResponseEntity.ok(Map.of(
                        "message", "Ticket cancelled. Full refund request submitted to Razorpay.",
                        "refundStatus", booking.getRefundStatus()));
            } catch (RuntimeException ex) {
                return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                        "message", "Refund could not be requested. Ticket has not been cancelled: " + safeMessage(ex)));
            }
        }

        // Backward compatibility for older local demo tickets created before payment integration.
        booking.setStatus("CANCELLED");
        booking.setPaymentStatus("NOT_APPLICABLE");
        bookingRepo.save(booking);
        return ResponseEntity.ok(Map.of("message", "Legacy demo ticket cancelled and seat released."));
    }


    @PostMapping("/service-request")
    public ResponseEntity<?> createServiceRequest(
            @RequestBody ServiceRequest req
    ) {
        if (req == null ||
                req.getServiceType() == null ||
                req.getServiceType().isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Service type is required.")
            );
        }

        // Create a fresh entity so customers cannot set admin status/notes.
        ServiceRequest request = new ServiceRequest();

        request.setServiceType(req.getServiceType().trim().toUpperCase());
        request.setCustomerName(req.getCustomerName());
        request.setPhoneOrEmail(req.getPhoneOrEmail());
        request.setCity(req.getCity());
        request.setDetails(req.getDetails());

        if ("RENTALS".equalsIgnoreCase(request.getServiceType())) {
            request.setTripScope(req.getTripScope());
            request.setTripMode(req.getTripMode());
            request.setPickupLocation(req.getPickupLocation());
            request.setDropLocation(req.getDropLocation());
            request.setTravelDateTime(req.getTravelDateTime());
            request.setPassengerTier(req.getPassengerTier());
            request.setTripPurpose(req.getTripPurpose());
        }

        request.setStatus("SUBMITTED");
        request.setAdminNotes(null);
        request.setCreatedAt(LocalDateTime.now());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(serviceRepo.save(request));
    }


    private static String value(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        return value == null ? "" : String.valueOf(value).trim();
    }

    private static long numberValue(Object value) {
        if (value instanceof Number number) return number.longValue();
        try {
            return Long.parseLong(String.valueOf(value));
        } catch (RuntimeException ex) {
            return -1L;
        }
    }

    private static String safeMessage(RuntimeException ex) {
        String message = ex.getMessage();
        if (message == null || message.isBlank()) return "Unexpected payment error.";
        return message.length() > 240 ? message.substring(0, 240) : message;
    }
}
