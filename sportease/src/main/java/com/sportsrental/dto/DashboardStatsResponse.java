package com.sportsrental.dto;

import com.sportsrental.model.Rental;
import java.util.List;

public class DashboardStatsResponse {

    private long totalUsers;
    private long totalEquipment;
    private long totalRentals;
    private long activeRentals;
    private long completedRentals;
    private long cancelledRentals;
    private double totalRevenue;
    private int totalStockUnits;
    private List<Rental> recentRentals;

    public DashboardStatsResponse() {}

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalEquipment() { return totalEquipment; }
    public void setTotalEquipment(long totalEquipment) { this.totalEquipment = totalEquipment; }

    public long getTotalRentals() { return totalRentals; }
    public void setTotalRentals(long totalRentals) { this.totalRentals = totalRentals; }

    public long getActiveRentals() { return activeRentals; }
    public void setActiveRentals(long activeRentals) { this.activeRentals = activeRentals; }

    public long getCompletedRentals() { return completedRentals; }
    public void setCompletedRentals(long completedRentals) { this.completedRentals = completedRentals; }

    public long getCancelledRentals() { return cancelledRentals; }
    public void setCancelledRentals(long cancelledRentals) { this.cancelledRentals = cancelledRentals; }

    public double getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(double totalRevenue) { this.totalRevenue = totalRevenue; }

    public int getTotalStockUnits() { return totalStockUnits; }
    public void setTotalStockUnits(int totalStockUnits) { this.totalStockUnits = totalStockUnits; }

    public List<Rental> getRecentRentals() { return recentRentals; }
    public void setRecentRentals(List<Rental> recentRentals) { this.recentRentals = recentRentals; }
}
