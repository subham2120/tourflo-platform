
package com.tourflo.controller;

import com.tourflo.entity.CoachBooking;
import com.tourflo.entity.ServiceRequest;
import com.tourflo.entity.TourCoachRoute;
import com.tourflo.repository.CoachBookingRepository;
import com.tourflo.repository.ServiceRequestRepository;
import com.tourflo.repository.TourCoachRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tours")
@RequiredArgsConstructor
public class TourCoachController {

    private final TourCoachRepository routeRepo;
    private final CoachBookingRepository bookingRepo;
    private final ServiceRequestRepository serviceRepo;

    @GetMapping("/search")
    public List<TourCoachRoute> searchTours(
            @RequestParam(defaultValue = "") String pickup,
            @RequestParam(defaultValue = "") String destination) {

        return routeRepo
                .findByPickupCityContainingIgnoreCaseAndDestinationCityContainingIgnoreCase(
                        pickup, destination
                );
    }

    // Get seats booked for a particular date
    @GetMapping("/{routeId}/seats")
    public ResponseEntity<?> getBookedSeats(
            @PathVariable Long routeId,
            @RequestParam LocalDate date) {

        if (!routeRepo.existsById(routeId)) {
            return ResponseEntity.notFound().build();
        }

        List<String> bookedSeats = bookingRepo
                .findByTourRoute_IdAndTravelDateAndStatus(
                        routeId, date, "CONFIRMED"
                )
                .stream()
                .map(CoachBooking::getSeatNumber)
                .toList();

        return ResponseEntity.ok(Map.of("bookedSeats", bookedSeats));
    }

    // Book a seat safely
    @PostMapping("/{routeId}/book")
    @Transactional
    public ResponseEntity<?> bookTourSeat(
            @PathVariable Long routeId,
            @RequestBody Map<String, String> payload) {

        String seat = payload.getOrDefault("seatNumber", "")
                .trim().toUpperCase();

        String name = payload.getOrDefault("passengerName", "").trim();
        String phone = payload.getOrDefault("passengerPhone", "").trim();
        String boardingPoint = payload.getOrDefault("boardingPoint", "").trim();

        if (!seat.matches("^[1-8][A-D]$")
                || name.isBlank()
                || phone.isBlank()
                || boardingPoint.isBlank()
                || payload.get("travelDate") == null) {

            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Please enter valid booking details."
            ));
        }

        final LocalDate travelDate;

        try {
            travelDate = LocalDate.parse(payload.get("travelDate"));
        } catch (DateTimeParseException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid travel date.")
            );
        }

        if (travelDate.isBefore(LocalDate.now())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Past date booking is not allowed.")
            );
        }

        // Lock route while checking and saving a booking
        TourCoachRoute route = routeRepo
                .findByIdForUpdate(routeId)
                .orElse(null);

        if (route == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Route not found."));
        }

        boolean validBoardingPoint =
                route.getBoardingPoints() == null
                        || route.getBoardingPoints().isEmpty()
                        || route.getBoardingPoints().contains(boardingPoint)
                        || boardingPoint.equalsIgnoreCase(route.getPickupCity());

        if (!validBoardingPoint) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid pickup stop.")
            );
        }

        boolean alreadyBooked = bookingRepo
                .existsByTourRoute_IdAndTravelDateAndSeatNumberAndStatus(
                        routeId, travelDate, seat, "CONFIRMED"
                );

        if (alreadyBooked) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of(
                            "message",
                            "Seat already booked for this date. Select another seat."
                    ));
        }

        CoachBooking booking = new CoachBooking();

        booking.setPassengerName(name);
        booking.setPassengerPhone(phone);
        booking.setSelectedBoardingPoint(boardingPoint);
        booking.setSeatNumber(seat);
        booking.setTravelDate(travelDate);
        booking.setAmountPaid(route.getFarePerSeat());
        booking.setStatus("CONFIRMED");
        booking.setTourRoute(route);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingRepo.save(booking));
    }

    // My bookings
    @GetMapping({"/my-tickets", "/bookings"})
    public List<CoachBooking> getTicketsByPhone(
            @RequestParam String phone) {

        return bookingRepo
                .findByPassengerPhoneOrderByBookedAtDesc(phone.trim());
    }

    // Cancel booking
    @PutMapping("/bookings/{bookingId}/cancel")
    @Transactional
    public ResponseEntity<?> cancelBooking(
            @PathVariable Long bookingId) {

        CoachBooking booking = bookingRepo
                .findById(bookingId)
                .orElse(null);

        if (booking == null) {
            return ResponseEntity.notFound().build();
        }

        if ("CANCELLED".equals(booking.getStatus())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Ticket already cancelled.")
            );
        }

        if (booking.getTourRoute() != null) {
            routeRepo.findByIdForUpdate(
                    booking.getTourRoute().getId()
            );
        }

        booking.setStatus("CANCELLED");
        bookingRepo.save(booking);

        return ResponseEntity.ok(
                Map.of("message", "Ticket cancelled and seat released!")
        );
    }

    // Other service requests
    @PostMapping("/service-request")
    public ResponseEntity<ServiceRequest> createServiceRequest(
            @RequestBody ServiceRequest req) {

        return ResponseEntity.ok(serviceRepo.save(req));
    }
}
