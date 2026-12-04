package com.tourflo.controller;

import com.tourflo.entity.RentalContent;
import com.tourflo.repository.RentalContentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RentalContentController {
    private final RentalContentRepository repository;

    // Public page content: only active records are exposed.
    @GetMapping("/rentals/content")
    public List<RentalContent> publicContent() {
        return repository.findByActiveTrueOrderBySortOrderAsc();
    }

    @GetMapping("/admin/rentals/content")
    public List<RentalContent> adminContent() {
        return repository.findAll();
    }

    @PostMapping("/admin/rentals/content")
    public ResponseEntity<?> create(@RequestBody RentalContent item) {
        if (item.getContentKey() == null || item.getContentKey().isBlank()
                || item.getContentJson() == null || item.getContentJson().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Content key and JSON content are required."));
        }
        if (repository.findByContentKey(item.getContentKey().trim()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "Content key already exists."));
        }
        item.setId(null);
        item.setContentKey(item.getContentKey().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(item));
    }

    @PutMapping("/admin/rentals/content/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody RentalContent input) {
        RentalContent item = repository.findById(id).orElse(null);
        if (item == null) return ResponseEntity.notFound().build();
        if (input.getContentJson() == null || input.getContentJson().isBlank())
            return ResponseEntity.badRequest().body(Map.of("message", "Content JSON is required."));
        item.setContentJson(input.getContentJson());
        item.setActive(input.isActive());
        item.setSortOrder(input.getSortOrder());
        return ResponseEntity.ok(repository.save(item));
    }

    @DeleteMapping("/admin/rentals/content/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
