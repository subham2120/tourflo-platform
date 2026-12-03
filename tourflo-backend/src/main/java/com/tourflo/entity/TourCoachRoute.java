package com.tourflo.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@Table(name = "tour_coach_routes")
public class TourCoachRoute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 40)
    private String busNumber; // e.g. MH-01-TF-409

    private String tourTitle;

    private String pickupCity;

    private String destinationCity;

    private String duration;

    @Column(name = "estimated_travel_minutes")
    private Integer estimatedTravelMinutes;

    private String departureTime;

    private String coachType;

    private Double farePerSeat;

    private Integer totalSeats = 32;

    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> boardingPoints = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> sightseeingSpots = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> bookedSeats = new ArrayList<>();
}