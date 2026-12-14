
package com.tourflo.controller;

import com.tourflo.dto.OwnerDtos.*;
import com.tourflo.entity.AppUser;
import com.tourflo.service.OwnerService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner")
@RequiredArgsConstructor
public class OwnerController {

    private final OwnerService ownerService;

    @PostMapping("/profile")
    public OwnerProfileResponse createProfile(
            @AuthenticationPrincipal AppUser user,
            @RequestBody OwnerProfileRequest request) {
        return ownerService.createProfile(user, request);
    }

    @GetMapping("/profile")
    public OwnerProfileResponse getMyProfile(
            @AuthenticationPrincipal AppUser user) {
        return ownerService.getMyProfile(user);
    }

    @PostMapping("/vehicles")
    public VehicleResponse addVehicle(
            @AuthenticationPrincipal AppUser user,
            @RequestBody VehicleRequest request) {
        return ownerService.addVehicle(user, request);
    }

    @GetMapping("/vehicles")
    public List<VehicleResponse> getMyVehicles(
            @AuthenticationPrincipal AppUser user) {
        return ownerService.getMyVehicles(user);
    }
}
