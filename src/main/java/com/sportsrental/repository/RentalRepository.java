package com.sportsrental.repository;

import com.sportsrental.model.Rental;
import com.sportsrental.model.RentalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {

    List<Rental> findByUserIdOrderByBookingDateDesc(Long userId);

    List<Rental> findAllByOrderByBookingDateDesc();

    List<Rental> findTop10ByOrderByBookingDateDesc();

    long countByStatus(RentalStatus status);

    @Query("SELECT r FROM Rental r WHERE r.equipment.id = :equipmentId " +
           "AND r.status IN :statuses " +
           "AND r.startDate <= :endDate " +
           "AND r.endDate >= :startDate")
    List<Rental> findOverlappingRentals(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("statuses") Collection<RentalStatus> statuses
    );

    @Query("SELECT COUNT(r) FROM Rental r WHERE r.equipment.id = :equipmentId " +
           "AND r.status IN :statuses " +
           "AND r.startDate <= :endDate " +
           "AND r.endDate >= :startDate")
    int countOverlappingRentals(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("statuses") Collection<RentalStatus> statuses
    );

    @Query("SELECT COALESCE(SUM(r.totalAmount), 0.0) FROM Rental r WHERE r.status IN ('BOOKED', 'ACTIVE', 'COMPLETED')")
    Double sumTotalRevenue();
}
