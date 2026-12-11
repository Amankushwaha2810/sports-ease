package com.sportsrental.controller;

import com.sportsrental.dto.BookingRequest;
import com.sportsrental.dto.BookingResponse;
import com.sportsrental.model.Rental;
import com.sportsrental.service.RentalService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService rentalService;

    @Autowired
    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @PostMapping("/book")
    public ResponseEntity<BookingResponse> bookEquipment(
            @RequestParam(required = false) Long userId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @Valid @RequestBody BookingRequest request) {

        Long effectiveUserId = userId != null ? userId : headerUserId;
        if (effectiveUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new BookingResponse(false, "User ID is required to complete booking. Please log in.", null));
        }

        try {
            Rental rental = rentalService.createBooking(effectiveUserId, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new BookingResponse(true, "Booking confirmed successfully! Rental ID: #" + rental.getId(), rental));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(new BookingResponse(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new BookingResponse(false, "Failed to create booking: " + e.getMessage(), null));
        }
    }

    @GetMapping("/my-rentals")
    public ResponseEntity<?> getMyRentals(
            @RequestParam(required = false) Long userId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId) {

        Long effectiveUserId = userId != null ? userId : headerUserId;
        if (effectiveUserId == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User authentication required. Please log in.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<Rental> rentals = rentalService.getUserRentals(effectiveUserId);
        return ResponseEntity.ok(rentals);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRentalById(@PathVariable Long id) {
        try {
            Rental rental = rentalService.getRentalById(id);
            return ResponseEntity.ok(rental);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelRental(
            @PathVariable Long id,
            @RequestParam(required = false) Long userId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId) {

        Long effectiveUserId = userId != null ? userId : headerUserId;
        if (effectiveUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "User authentication required."));
        }

        try {
            Rental cancelled = rentalService.cancelRental(id, effectiveUserId, false);
            return ResponseEntity.ok(Map.of("success", true, "message", "Rental #" + id + " has been cancelled.", "rental", cancelled));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
