package com.sportsrental.repository;

import com.sportsrental.model.Equipment;
import com.sportsrental.model.EquipmentCondition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    List<Equipment> findBySportCategoryIgnoreCase(String sportCategory);

    List<Equipment> findByCondition(EquipmentCondition condition);

    @Query("SELECT e FROM Equipment e WHERE " +
           "(:category IS NULL OR :category = '' OR LOWER(e.sportCategory) = LOWER(:category)) AND " +
           "(:condition IS NULL OR e.condition = :condition) AND " +
           "(:maxPrice IS NULL OR e.pricePerDay <= :maxPrice) AND " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           " LOWER(e.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(e.brand) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(e.sportCategory) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Equipment> searchEquipment(
            @Param("keyword") String keyword,
            @Param("category") String category,
            @Param("condition") EquipmentCondition condition,
            @Param("maxPrice") Double maxPrice
    );

    @Query("SELECT COALESCE(SUM(e.totalQuantity), 0) FROM Equipment e")
    Integer sumTotalStock();
}
