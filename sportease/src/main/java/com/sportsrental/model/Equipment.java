package com.sportsrental.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDateTime;

@Entity
@Table(name = "equipment")
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Equipment name is required")
    @Column(nullable = false, length = 150)
    private String name;

    @NotBlank(message = "Sport category is required")
    @Column(name = "sport_category", nullable = false, length = 50)
    private String sportCategory;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 80)
    private String brand;

    @NotNull(message = "Price per day is required")
    @Positive(message = "Price per day must be greater than zero")
    @Column(name = "price_per_day", nullable = false)
    private Double pricePerDay;

    @Column(name = "deposit_amount", nullable = false)
    private Double depositAmount = 0.0;

    @Enumerated(EnumType.STRING)
    @Column(name = "equipment_condition", nullable = false, length = 30)
    private EquipmentCondition condition = EquipmentCondition.EXCELLENT;

    @NotNull(message = "Total quantity is required")
    @Column(name = "total_quantity", nullable = false)
    private Integer totalQuantity = 1;

    @Column(name = "available_quantity", nullable = false)
    private Integer availableQuantity = 1;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Equipment() {}

    public Equipment(String name, String sportCategory, String description, String brand, 
                     Double pricePerDay, Double depositAmount, EquipmentCondition condition, 
                     Integer totalQuantity, String imageUrl) {
        this.name = name;
        this.sportCategory = sportCategory;
        this.description = description;
        this.brand = brand;
        this.pricePerDay = pricePerDay;
        this.depositAmount = depositAmount != null ? depositAmount : 0.0;
        this.condition = condition != null ? condition : EquipmentCondition.EXCELLENT;
        this.totalQuantity = totalQuantity != null ? totalQuantity : 1;
        this.availableQuantity = this.totalQuantity;
        this.imageUrl = imageUrl;
        this.createdAt = LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.availableQuantity == null) {
            this.availableQuantity = this.totalQuantity != null ? this.totalQuantity : 1;
        }
        if (this.depositAmount == null) {
            this.depositAmount = 0.0;
        }
        if (this.condition == null) {
            this.condition = EquipmentCondition.EXCELLENT;
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSportCategory() { return sportCategory; }
    public void setSportCategory(String sportCategory) { this.sportCategory = sportCategory; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public Double getPricePerDay() { return pricePerDay; }
    public void setPricePerDay(Double pricePerDay) { this.pricePerDay = pricePerDay; }

    public Double getDepositAmount() { return depositAmount; }
    public void setDepositAmount(Double depositAmount) { this.depositAmount = depositAmount; }

    public EquipmentCondition getCondition() { return condition; }
    public void setCondition(EquipmentCondition condition) { this.condition = condition; }

    public Integer getTotalQuantity() { return totalQuantity; }
    public void setTotalQuantity(Integer totalQuantity) { this.totalQuantity = totalQuantity; }

    public Integer getAvailableQuantity() { return availableQuantity; }
    public void setAvailableQuantity(Integer availableQuantity) { this.availableQuantity = availableQuantity; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
