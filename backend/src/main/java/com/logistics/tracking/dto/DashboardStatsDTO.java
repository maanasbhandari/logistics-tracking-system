package com.logistics.tracking.dto;

import java.util.Map;

public class DashboardStatsDTO {

    private long totalShipments;
    private long inTransitCount;
    private long outForDeliveryCount;
    private long deliveredCount;
    private long delayedCount;
    private long pendingCount;
    private long totalCustomers;
    private long totalDrivers;
    private long availableDrivers;
    private long totalHubs;
    private Map<String, Long> statusBreakdown;

    public DashboardStatsDTO() {}

    public long getTotalShipments() { return totalShipments; }
    public void setTotalShipments(long totalShipments) { this.totalShipments = totalShipments; }

    public long getInTransitCount() { return inTransitCount; }
    public void setInTransitCount(long inTransitCount) { this.inTransitCount = inTransitCount; }

    public long getOutForDeliveryCount() { return outForDeliveryCount; }
    public void setOutForDeliveryCount(long outForDeliveryCount) { this.outForDeliveryCount = outForDeliveryCount; }

    public long getDeliveredCount() { return deliveredCount; }
    public void setDeliveredCount(long deliveredCount) { this.deliveredCount = deliveredCount; }

    public long getDelayedCount() { return delayedCount; }
    public void setDelayedCount(long delayedCount) { this.delayedCount = delayedCount; }

    public long getPendingCount() { return pendingCount; }
    public void setPendingCount(long pendingCount) { this.pendingCount = pendingCount; }

    public long getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }

    public long getTotalDrivers() { return totalDrivers; }
    public void setTotalDrivers(long totalDrivers) { this.totalDrivers = totalDrivers; }

    public long getAvailableDrivers() { return availableDrivers; }
    public void setAvailableDrivers(long availableDrivers) { this.availableDrivers = availableDrivers; }

    public long getTotalHubs() { return totalHubs; }
    public void setTotalHubs(long totalHubs) { this.totalHubs = totalHubs; }

    public Map<String, Long> getStatusBreakdown() { return statusBreakdown; }
    public void setStatusBreakdown(Map<String, Long> statusBreakdown) { this.statusBreakdown = statusBreakdown; }
}
