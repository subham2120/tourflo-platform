
package com.tourflo.controller;

import com.tourflo.dto.OwnerDriverDtos.*;
import com.tourflo.entity.AppUser;
import com.tourflo.service.OwnerDriverService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/drivers")
@RequiredArgsConstructor
public class OwnerDriverController {

    private final OwnerDriverService driverService;

    @PostMapping
    public DriverResponse addDriver(
            @AuthenticationPrincipal AppUser user,
            @RequestBody DriverRequest request
    ) {
        return driverService.addDriver(user, request);
    }

    @GetMapping
    public List<DriverResponse> getMyDrivers(
            @AuthenticationPrincipal AppUser user
    ) {
        return driverService.getMyDrivers(user);
    }

    @GetMapping("/{id}")
    public DriverResponse getMyDriver(
            @AuthenticationPrincipal AppUser user,
            @PathVariable Long id
    ) {
        return driverService.getMyDriver(user, id);
    }
}
