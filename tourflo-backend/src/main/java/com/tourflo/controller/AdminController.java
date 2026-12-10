package com.tourflo.controller;

import com.tourflo.entity.CoachBooking;
import com.tourflo.entity.ServiceRequest;
import com.tourflo.entity.TourCoachRoute;
import com.tourflo.repository.CoachBookingRepository;
import com.tourflo.repository.ServiceRequestRepository;
import com.tourflo.repository.TourCoachRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final TourCoachRepository routeRepo;
    private final CoachBookingRepository bookingRepo;
    private final ServiceRequestRepository serviceRepo;

    @PreAuthorize("hasAuthority('dashboard.view')")
    @GetMapping("/verify")
    public ResponseEntity<?> verify() {
        return ResponseEntity.ok(Map.of("authenticated", true));
    }

    // Complete Dashboard Statistics + City-wise Bus/Route Breakdown
    @PreAuthorize("hasAuthority('dashboard.view')")
    @GetMapping("/summary")
    public ResponseEntity<?> summary() {
        List<TourCoachRoute> allRoutes = routeRepo.findAll();

        Map<String, Long> busesByCity = allRoutes.stream()
                .collect(Collectors.groupingBy(
                        r -> (r.getPickupCity() == null || r.getPickupCity().isBlank())
                                ? "Other"
                                : r.getPickupCity().trim(),
                        TreeMap::new,
                        Collectors.counting()
                ));

        return ResponseEntity.ok(Map.of(
                "totalRoutes", (long) allRoutes.size(),
                "totalBookings", bookingRepo.count(),
                "confirmedBookings", bookingRepo.countByStatus("CONFIRMED"),
                "pendingPayments", bookingRepo.countByStatus("PENDING_PAYMENT"),
                "cancelledBookings", bookingRepo.countByStatus("CANCELLED"),
                "totalServiceRequests", serviceRepo.count(),
                "busesByCity", busesByCity
        ));
    }

    // View all AC bus routes
    @PreAuthorize("hasAuthority('routes.view')")
    @GetMapping("/routes")
    public ResponseEntity<?> getRoutes() {
        return ResponseEntity.ok(
                routeRepo.findAll(Sort.by(Sort.Direction.DESC, "id"))
        );
    }

    // Add new AC bus route
    @PreAuthorize("hasAuthority('routes.create')")
    @PostMapping("/routes")
    public ResponseEntity<?> addRoute(@RequestBody TourCoachRoute route) {
        if (route.getTourTitle() == null || route.getTourTitle().isBlank()
                || route.getPickupCity() == null || route.getPickupCity().isBlank()
                || route.getDestinationCity() == null || route.getDestinationCity().isBlank()
                || route.getDepartureTime() == null || route.getDepartureTime().isBlank()
                || route.getFarePerSeat() == null || route.getFarePerSeat() <= 0
                || route.getTotalSeats() == null || route.getTotalSeats() <= 0 || route.getTotalSeats() > 32) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter valid route details (1–32 seats and positive fare)."));
        }

        route.setId(null);
        route.setBusNumber(route.getBusNumber() == null ? "" : route.getBusNumber().trim().toUpperCase());
        route.setBookedSeats(new ArrayList<>());
        route.setBoardingPoints(cleanList(route.getBoardingPoints()));
        route.setSightseeingSpots(cleanList(route.getSightseeingSpots()));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(routeRepo.save(route));
    }

    // Edit existing AC bus route
    @PreAuthorize("hasAuthority('routes.update')")
    @PutMapping("/routes/{id}")
    public ResponseEntity<?> updateRoute(@PathVariable Long id,
                                         @RequestBody TourCoachRoute updated) {
        TourCoachRoute route = routeRepo.findById(id).orElse(null);
        if (route == null) {
            return ResponseEntity.notFound().build();
        }

        if (updated.getTourTitle() == null || updated.getTourTitle().isBlank()
                || updated.getPickupCity() == null || updated.getPickupCity().isBlank()
                || updated.getDestinationCity() == null || updated.getDestinationCity().isBlank()
                || updated.getDepartureTime() == null || updated.getDepartureTime().isBlank()
                || updated.getFarePerSeat() == null || updated.getFarePerSeat() <= 0
                || updated.getTotalSeats() == null || updated.getTotalSeats() <= 0 || updated.getTotalSeats() > 32) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid route details."));
        }

        route.setBusNumber(updated.getBusNumber() == null ? "" : updated.getBusNumber().trim().toUpperCase());
        route.setTourTitle(updated.getTourTitle().trim());
        route.setPickupCity(updated.getPickupCity().trim());
        route.setDestinationCity(updated.getDestinationCity().trim());
        route.setDepartureTime(updated.getDepartureTime().trim());
        route.setDuration(updated.getDuration());
        route.setEstimatedTravelMinutes(updated.getEstimatedTravelMinutes());
        route.setCoachType(updated.getCoachType());
        route.setFarePerSeat(updated.getFarePerSeat());
        route.setTotalSeats(updated.getTotalSeats());
        route.setBoardingPoints(cleanList(updated.getBoardingPoints()));
        route.setSightseeingSpots(cleanList(updated.getSightseeingSpots()));

        return ResponseEntity.ok(routeRepo.save(route));
    }

    // Safely delete a route
    @PreAuthorize("hasAuthority('routes.delete')")
    @DeleteMapping("/routes/{id}")
    @Transactional
    public ResponseEntity<?> deleteRoute(@PathVariable Long id,
                                         @RequestParam(defaultValue = "false") boolean force) {
        TourCoachRoute route = routeRepo.findById(id).orElse(null);
        if (route == null) {
            return ResponseEntity.notFound().build();
        }

        long linkedBookings = bookingRepo.countByTourRoute_Id(id);
        if (linkedBookings > 0 && !force) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "message", "This route has " + linkedBookings + " existing booking(s). Confirm force delete to detach historical bookings and remove the route.",
                    "bookingCount", linkedBookings
            ));
        }

        if (linkedBookings > 0) {
            List<CoachBooking> bookings = bookingRepo.findAll().stream()
                    .filter(b -> b.getTourRoute() != null && id.equals(b.getTourRoute().getId()))
                    .toList();
            for (CoachBooking b : bookings) {
                b.setTourRoute(null);
            }
            bookingRepo.saveAll(bookings);
        }

        routeRepo.delete(route);
        return ResponseEntity.ok(Map.of("message", "Route deleted successfully."));
    }

    // All passenger bookings
    @PreAuthorize("hasAuthority('bookings.view')")
    @GetMapping("/bookings")
    public ResponseEntity<?> getBookings() {
        return ResponseEntity.ok(
                bookingRepo.findAll(Sort.by(Sort.Direction.DESC, "bookedAt"))
        );
    }

    // All service inquiries
    @PreAuthorize("hasAuthority('customers.view')")
    @GetMapping("/service-requests")
    public ResponseEntity<?> getServiceRequests() {
        return ResponseEntity.ok(
                serviceRepo.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
        );
    }

    // Update inquiry status (SUBMITTED, CONTACTED, CLOSED)
    @PreAuthorize("hasAuthority('customers.manages')")
    @PutMapping("/service-requests/{id}/status")
    public ResponseEntity<?> updateRequestStatus(@PathVariable Long id,
                                                 @RequestBody Map<String, String> payload) {
        ServiceRequest request = serviceRepo.findById(id).orElse(null);
        if (request == null) {
            return ResponseEntity.notFound().build();
        }

        String status = payload.getOrDefault("status", "").trim().toUpperCase();
        if (!Set.of("SUBMITTED", "CONTACTED", "CLOSED").contains(status)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid inquiry status. Allowed: SUBMITTED, CONTACTED, CLOSED."));
        }

        request.setStatus(status);
        return ResponseEntity.ok(serviceRepo.save(request));
    }


    // ================= RENTAL ENQUIRY MANAGEMENT =================

    private static final Set<String> RENTAL_STATUSES = Set.of(
            "SUBMITTED",
            "CONTACTED",
            "QUOTE_SENT",
            "CONFIRMED",
            "CLOSED",
            "REJECTED"
    );

    @PreAuthorize("hasAuthority('rentals.view')")
    @GetMapping("/rentals/enquiries")
    public ResponseEntity<?> getRentalEnquiries() {
        return ResponseEntity.ok(
                serviceRepo.findByServiceTypeIgnoreCaseOrderByCreatedAtDesc(
                        "RENTALS"
                )
        );
    }

    @PreAuthorize("hasAuthority('rentals.manage')")
    @PutMapping("/rentals/enquiries/{id}")
    @Transactional
    public ResponseEntity<?> updateRentalEnquiry(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload
    ) {
        ServiceRequest request = serviceRepo.findById(id).orElse(null);

        if (request == null ||
                !"RENTALS".equalsIgnoreCase(request.getServiceType())) {
            return ResponseEntity.notFound().build();
        }

        String status = String.valueOf(
                payload.getOrDefault("status", request.getStatus())
        ).trim().toUpperCase();

        if (!RENTAL_STATUSES.contains(status)) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid rental enquiry status.")
            );
        }

        String notes = payload.containsKey("adminNotes")
                ? String.valueOf(payload.get("adminNotes"))
                : request.getAdminNotes();

        if (notes == null || "null".equals(notes)) {
            notes = "";
        }

        if (notes.length() > 4000) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Admin notes cannot exceed 4000 characters.")
            );
        }

        request.setStatus(status);
        request.setAdminNotes(notes);

        return ResponseEntity.ok(serviceRepo.save(request));
    }


    private List<String> cleanList(List<String> items) {
        if (items == null) return new ArrayList<>();
        return items.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}