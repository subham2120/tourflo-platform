
package com.tourflo.controller;

import com.tourflo.entity.RentalOccasion;
import com.tourflo.repository.RentalOccasionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class RentalOccasionController {

    private final RentalOccasionRepository repository;

    public RentalOccasionController(RentalOccasionRepository repository) {
        this.repository = repository;
    }

    // PUBLIC: Active occasions for Rentals page
    @GetMapping("/tours/rentals/occasions")
    public List<RentalOccasion> getPublicOccasions() {
        return repository.findByActiveTrueOrderByDisplayOrderAsc();
    }

    // ADMIN: Get all occasions
    @PreAuthorize("hasAuthority('rentals.view')")
    @GetMapping("/admin/rentals/occasions")
    public List<RentalOccasion> getAllOccasions() {
        return repository.findAllByOrderByDisplayOrderAsc();
    }

    // ADMIN: Add occasion
    @PreAuthorize("hasAuthority('rentals.manage')")
    @PostMapping("/admin/rentals/occasions")
    public RentalOccasion createOccasion(
            @RequestBody RentalOccasion occasion) {

        occasion.setId(null);
        return repository.save(occasion);
    }

    // ADMIN: Update occasion
    @PreAuthorize("hasAuthority('rentals.manage')")
    @PutMapping("/admin/rentals/occasions/{id}")
    public ResponseEntity<RentalOccasion> updateOccasion(
            @PathVariable Long id,
            @RequestBody RentalOccasion updated) {

        return repository.findById(id)
                .map(existing -> {
                    existing.setTitle(updated.getTitle());
                    existing.setDescription(updated.getDescription());
                    existing.setPurposeTag(updated.getPurposeTag());
                    existing.setDisplayOrder(updated.getDisplayOrder());
                    existing.setActive(updated.getActive());

                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ADMIN: Delete occasion
    @PreAuthorize("hasAuthority('rentals.manage')")
    @DeleteMapping("/admin/rentals/occasions/{id}")
    public ResponseEntity<Void> deleteOccasion(@PathVariable Long id) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
