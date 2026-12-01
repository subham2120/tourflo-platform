package com.tourflo.controller;

import com.tourflo.entity.CoachBooking;
import com.tourflo.entity.ServiceRequest;
import com.tourflo.entity.TourCoachRoute;
import com.tourflo.repository.CoachBookingRepository;
import com.tourflo.repository.ServiceRequestRepository;
import com.tourflo.repository.TourCoachRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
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
        return routeRepo.findByPickupCityContainingIgnoreCaseAndDestinationCityContainingIgnoreCase(pickup, destination);
    }

    @PostMapping("/{routeId}/book")
    @Transactional
    public ResponseEntity<?> bookTourSeat(@PathVariable Long routeId, @RequestBody Map<String, String> payload) {
        TourCoachRoute route = routeRepo.findById(routeId)
                .orElseThrow(() -> new RuntimeException("Route not found"));

        String seat = payload.get("seatNumber");
        if (route.getBookedSeats().contains(seat)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ye seat abhi book ho chuki hai!"));
        }

        route.getBookedSeats().add(seat);
        routeRepo.save(route);

        CoachBooking booking = new CoachBooking();
        booking.setPassengerName(payload.get("passengerName"));
        booking.setPassengerPhone(payload.get("passengerPhone"));
        booking.setSelectedBoardingPoint(payload.get("boardingPoint"));
        booking.setSeatNumber(seat);
        booking.setTravelDate(LocalDate.parse(payload.get("travelDate")));
        booking.setAmountPaid(route.getFarePerSeat());
        booking.setStatus("CONFIRMED");
        booking.setTourRoute(route);

        return ResponseEntity.ok(bookingRepo.save(booking));
    }

    @GetMapping("/my-tickets")
    public List<CoachBooking> getTicketsByPhone(@RequestParam String phone) {
        return bookingRepo.findByPassengerPhoneOrderByBookedAtDesc(phone);
    }

    @PutMapping("/bookings/{bookingId}/cancel")
    @Transactional
    public ResponseEntity<?> cancelBooking(@PathVariable Long bookingId) {
        CoachBooking booking = bookingRepo.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if ("CANCELLED".equals(booking.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ticket pehle se cancelled hai."));
        }

        booking.setStatus("CANCELLED");
        bookingRepo.save(booking);

        TourCoachRoute route = booking.getTourRoute();
        if (route != null && route.getBookedSeats() != null) {
            route.getBookedSeats().remove(booking.getSeatNumber());
            routeRepo.save(route);
        }

        return ResponseEntity.ok(Map.of("message", "Ticket cancelled & seat released!"));
    }

    // Rentals, LUXE Cabs, Corporate Pass, Corporate Tie-up, Ads, Careers
    @PostMapping("/service-request")
    public ResponseEntity<ServiceRequest> createServiceRequest(@RequestBody ServiceRequest req) {
        return ResponseEntity.ok(serviceRepo.save(req));
    }
}