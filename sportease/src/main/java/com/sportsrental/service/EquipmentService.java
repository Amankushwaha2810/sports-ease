package com.sportsrental.service;

import com.sportsrental.model.Equipment;
import com.sportsrental.model.EquipmentCondition;
import com.sportsrental.repository.EquipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;

    @Autowired
    public EquipmentService(EquipmentRepository equipmentRepository) {
        this.equipmentRepository = equipmentRepository;
    }

    public List<Equipment> getAllEquipment() {
        return equipmentRepository.findAll();
    }

    public Equipment getEquipmentById(Long id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Equipment not found with ID: " + id));
    }

    public List<Equipment> searchEquipment(String keyword, String category, EquipmentCondition condition, Double maxPrice) {
        return equipmentRepository.searchEquipment(
                keyword != null && !keyword.trim().isEmpty() ? keyword.trim() : null,
                category != null && !category.trim().isEmpty() ? category.trim() : null,
                condition,
                maxPrice
        );
    }

    public List<Equipment> getByCategory(String category) {
        return equipmentRepository.findBySportCategoryIgnoreCase(category);
    }

    @Transactional
    public Equipment saveEquipment(Equipment equipment) {
        if (equipment.getTotalQuantity() == null || equipment.getTotalQuantity() <= 0) {
            equipment.setTotalQuantity(1);
        }
        if (equipment.getAvailableQuantity() == null) {
            equipment.setAvailableQuantity(equipment.getTotalQuantity());
        }
        if (equipment.getDepositAmount() == null) {
            equipment.setDepositAmount(0.0);
        }
        if (equipment.getCondition() == null) {
            equipment.setCondition(EquipmentCondition.EXCELLENT);
        }
        return equipmentRepository.save(equipment);
    }

    @Transactional
    public Equipment updateEquipment(Long id, Equipment updated) {
        Equipment existing = getEquipmentById(id);
        existing.setName(updated.getName());
        existing.setSportCategory(updated.getSportCategory());
        existing.setDescription(updated.getDescription());
        existing.setBrand(updated.getBrand());
        existing.setPricePerDay(updated.getPricePerDay());
        existing.setDepositAmount(updated.getDepositAmount() != null ? updated.getDepositAmount() : 0.0);
        existing.setCondition(updated.getCondition());
        existing.setTotalQuantity(updated.getTotalQuantity());
        existing.setAvailableQuantity(updated.getAvailableQuantity() != null ? updated.getAvailableQuantity() : updated.getTotalQuantity());
        if (updated.getImageUrl() != null && !updated.getImageUrl().trim().isEmpty()) {
            existing.setImageUrl(updated.getImageUrl());
        }
        return equipmentRepository.save(existing);
    }

    @Transactional
    public void deleteEquipment(Long id) {
        if (!equipmentRepository.existsById(id)) {
            throw new IllegalArgumentException("Equipment not found with ID: " + id);
        }
        equipmentRepository.deleteById(id);
    }

    public long getTotalEquipmentCount() {
        return equipmentRepository.count();
    }

    public int getTotalStockUnits() {
        Integer sum = equipmentRepository.sumTotalStock();
        return sum != null ? sum : 0;
    }
}
