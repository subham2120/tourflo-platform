package com.tourflo.dto;

import java.time.LocalDateTime;

public record BusAssignmentResponse(
        Long id,
        Long driverId,
        String driverName,
        String driverPhone,
        Long busId,
        String registrationNumber,
        String busName,
        LocalDateTime assignedAt,
        LocalDateTime returnedAt,
        Double startingKm,
        Double endingKm,
        String status,
        String assignedBy,
        String receivedBy,
        String remarks
) {}