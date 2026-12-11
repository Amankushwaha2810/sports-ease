package com.sportsrental.service;

import com.sportsrental.dto.AvailabilityResponse;
import com.sportsrental.dto.BookingRequest;
import com.sportsrental.dto.DashboardStatsResponse;
import com.sportsrental.model.*;
import com.sportsrental.repository.EquipmentRepository;
import com.sportsrental.repository.RentalRepository;
import com.sportsrental.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final EquipmentRepository equipmentRepository;
    private final UserRepository userRepository;

    private static final List<RentalStatus> ACTIVE_STATUSES = Arrays.asList(
            RentalStatus.BOOKED,
            RentalStatus.ACTIVE
    );

    @Autowired
    public RentalService(RentalRepository rentalRepository,
                         EquipmentRepository equipmentRepository,
                         UserRepository userRepository) {
        this.rentalRepository = rentalRepository;
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
    }

    /**
     * Check availability of an equipment item for a specific date range.
     * Prevents double-booking and validates date ranges.
     */
    public AvailabilityResponse checkAvailability(Long equipmentId, LocalDate startDate, LocalDate endDate) {
        Equipment equipment = equipmentRepository.findById(equipmentId)
                .orElseThrow(() -> new IllegalArgumentException("Equipment not found with ID: " + equipmentId));

        validateDates(startDate, endDate);

        int bookedCount = rentalRepository.countOverlappingRentals(
                equipmentId,
                startDate,
                endDate,
                ACTIVE_STATUSES
        );

        int totalStock = equipment.getTotalQuantity() != null ? equipment.getTotalQuantity() : 1;
        int availableUnits = Math.max(0, totalStock - bookedCount);
        boolean isAvailable = availableUnits > 0;

        int rentalDays = calculateRentalDays(startDate, endDate);
        double totalAmount = rentalDays * equipment.getPricePerDay();

        AvailabilityResponse response = new AvailabilityResponse();
        response.setEquipmentId(equipment.getId());
        response.setEquipmentName(equipment.getName());
        response.setStartDate(startDate);
        response.setEndDate(endDate);
        response.setRentalDays(rentalDays);
        response.setPricePerDay(equipment.getPricePerDay());
        response.setTotalAmount(totalAmount);
        response.setDepositAmount(equipment.getDepositAmount() != null ? equipment.getDepositAmount() : 0.0);
        response.setTotalStock(totalStock);
        response.setBookedUnits(bookedCount);
        response.setAvailableUnits(availableUnits);
        response.setAvailable(isAvailable);
        response.setMessage(isAvailable
                ? "Equipment is available! (" + availableUnits + " unit" + (availableUnits > 1 ? "s" : "") + " remaining for selected dates)"
                : "Equipment is fully booked for the selected date range. Please choose different dates.");

        return response;
    }

    /**
     * Create a new booking / rental.
     */
    @Transactional
    public Rental createBooking(Long userId, BookingRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        Equipment equipment = equipmentRepository.findById(request.getEquipmentId())
                .orElseThrow(() -> new IllegalArgumentException("Equipment not found with ID: " + request.getEquipmentId()));

        LocalDate startDate = request.getStartDate();
        LocalDate endDate = request.getEndDate();
        validateDates(startDate, endDate);

        // Check availability
        int bookedCount = rentalRepository.countOverlappingRentals(
                equipment.getId(),
                startDate,
                endDate,
                ACTIVE_STATUSES
        );

        int totalStock = equipment.getTotalQuantity() != null ? equipment.getTotalQuantity() : 1;
        if (bookedCount >= totalStock) {
            throw new IllegalStateException("Sorry, this equipment has just been booked for the requested dates. Please choose another date range.");
        }

        int rentalDays = calculateRentalDays(startDate, endDate);
        double pricePerDay = equipment.getPricePerDay();
        double totalAmount = rentalDays * pricePerDay;
        double depositAmount = equipment.getDepositAmount() != null ? equipment.getDepositAmount() : 0.0;

        Rental rental = new Rental(
                user,
                equipment,
                startDate,
                endDate,
                rentalDays,
                pricePerDay,
                totalAmount,
                depositAmount,
                request.getDeliveryAddress(),
                request.getContactPhone() != null ? request.getContactPhone() : user.getPhone(),
                request.getNotes()
        );

        rental.setStatus(RentalStatus.BOOKED);
        return rentalRepository.save(rental);
    }

    public List<Rental> getUserRentals(Long userId) {
        return rentalRepository.findByUserIdOrderByBookingDateDesc(userId);
    }

    public List<Rental> getAllRentals() {
        return rentalRepository.findAllByOrderByBookingDateDesc();
    }

    public Rental getRentalById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Rental not found with ID: " + id));
    }

    @Transactional
    public Rental updateRentalStatus(Long rentalId, RentalStatus newStatus) {
        Rental rental = getRentalById(rentalId);
        rental.setStatus(newStatus);
        return rentalRepository.save(rental);
    }

    @Transactional
    public Rental cancelRental(Long rentalId, Long userId, boolean isAdmin) {
        Rental rental = getRentalById(rentalId);

        if (!isAdmin && !rental.getUser().getId().equals(userId)) {
            throw new SecurityException("You are not authorized to cancel this rental.");
        }

        if (rental.getStatus() == RentalStatus.COMPLETED) {
            throw new IllegalStateException("Completed rentals cannot be cancelled.");
        }

        rental.setStatus(RentalStatus.CANCELLED);
        return rentalRepository.save(rental);
    }

    public DashboardStatsResponse getDashboardStats() {
        DashboardStatsResponse stats = new DashboardStatsResponse();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalEquipment(equipmentRepository.count());
        stats.setTotalRentals(rentalRepository.count());
        stats.setActiveRentals(rentalRepository.countByStatus(RentalStatus.ACTIVE) + rentalRepository.countByStatus(RentalStatus.BOOKED));
        stats.setCompletedRentals(rentalRepository.countByStatus(RentalStatus.COMPLETED));
        stats.setCancelledRentals(rentalRepository.countByStatus(RentalStatus.CANCELLED));

        Double revenue = rentalRepository.sumTotalRevenue();
        stats.setTotalRevenue(revenue != null ? revenue : 0.0);

        Integer stockUnits = equipmentRepository.sumTotalStock();
        stats.setTotalStockUnits(stockUnits != null ? stockUnits : 0);

        stats.setRecentRentals(rentalRepository.findTop10ByOrderByBookingDateDesc());
        return stats;
    }

    public int calculateRentalDays(LocalDate startDate, LocalDate endDate) {
        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        return (int) Math.max(1, days);
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException("Start date and End date cannot be empty.");
        }
        LocalDate today = LocalDate.now();
        if (startDate.isBefore(today)) {
            throw new IllegalArgumentException("Start date cannot be in the past.");
        }
        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("End date cannot be before start date.");
        }
        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        if (days > 60) {
            throw new IllegalArgumentException("Maximum rental period is 60 days.");
        }
    }
}
