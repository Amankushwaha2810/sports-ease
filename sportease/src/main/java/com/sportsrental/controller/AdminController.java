package com.sportsrental.controller;

import com.sportsrental.dto.DashboardStatsResponse;
import com.sportsrental.model.Equipment;
import com.sportsrental.model.Rental;
import com.sportsrental.model.RentalStatus;
import com.sportsrental.model.User;
import com.sportsrental.service.EquipmentService;
import com.sportsrental.service.RentalService;
import com.sportsrental.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final RentalService rentalService;
    private final EquipmentService equipmentService;
    private final UserService userService;

    @Autowired
    public AdminController(RentalService rentalService,
                           EquipmentService equipmentService,
                           UserService userService) {
        this.rentalService = rentalService;
        this.equipmentService = equipmentService;
        this.userService = userService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
        return ResponseEntity.ok(rentalService.getDashboardStats());
    }

    // Equipment CRUD
    @GetMapping("/equipment")
    public ResponseEntity<List<Equipment>> getAllEquipment() {
        return ResponseEntity.ok(equipmentService.getAllEquipment());
    }

    @PostMapping("/equipment")
    public ResponseEntity<?> addEquipment(@Valid @RequestBody Equipment equipment) {
        try {
            Equipment saved = equipmentService.saveEquipment(equipment);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/equipment/{id}")
    public ResponseEntity<?> updateEquipment(@PathVariable Long id, @Valid @RequestBody Equipment equipment) {
        try {
            Equipment updated = equipmentService.updateEquipment(id, equipment);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/equipment/{id}")
    public ResponseEntity<?> deleteEquipment(@PathVariable Long id) {
        try {
            equipmentService.deleteEquipment(id);
            return ResponseEntity.ok(Map.of("message", "Equipment #" + id + " deleted successfully."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Rental Operations
    @GetMapping("/rentals")
    public ResponseEntity<List<Rental>> getAllRentals() {
        return ResponseEntity.ok(rentalService.getAllRentals());
    }

    @PutMapping("/rentals/{id}/status")
    public ResponseEntity<?> updateRentalStatus(
            @PathVariable Long id,
            @RequestParam RentalStatus status) {
        try {
            Rental updated = rentalService.updateRentalStatus(id, status);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Users
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }
}
