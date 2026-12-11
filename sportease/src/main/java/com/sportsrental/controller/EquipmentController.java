package com.sportsrental.controller;

import com.sportsrental.dto.AvailabilityCheckRequest;
import com.sportsrental.dto.AvailabilityResponse;
import com.sportsrental.model.Equipment;
import com.sportsrental.model.EquipmentCondition;
import com.sportsrental.service.EquipmentService;
import com.sportsrental.service.RentalService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private final EquipmentService equipmentService;
    private final RentalService rentalService;

    @Autowired
    public EquipmentController(EquipmentService equipmentService, RentalService rentalService) {
        this.equipmentService = equipmentService;
        this.rentalService = rentalService;
    }

    @GetMapping
    public ResponseEntity<List<Equipment>> getAllEquipment(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) EquipmentCondition condition,
            @RequestParam(required = false) Double maxPrice) {

        List<Equipment> list = equipmentService.searchEquipment(keyword, category, condition, maxPrice);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getEquipmentById(@PathVariable Long id) {
        try {
            Equipment equipment = equipmentService.getEquipmentById(id);
            return ResponseEntity.ok(equipment);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        List<String> categories = Arrays.asList(
                "Cricket", "Football", "Badminton", "Tennis", "Basketball", "Gym & Fitness", "Cycling", "Table Tennis"
        );
        return ResponseEntity.ok(categories);
    }

    @PostMapping("/check-availability")
    public ResponseEntity<?> checkAvailability(@Valid @RequestBody AvailabilityCheckRequest request) {
        try {
            AvailabilityResponse response = rentalService.checkAvailability(
                    request.getEquipmentId(),
                    request.getStartDate(),
                    request.getEndDate()
            );
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("available", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("available", false);
            error.put("message", "Unable to check availability at this time.");
            return ResponseEntity.internalServerError().body(error);
        }
    }
}
