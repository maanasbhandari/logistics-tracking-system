package com.logistics.tracking.dto;

import com.logistics.tracking.model.Shipment;
import com.logistics.tracking.model.TrackingEvent;
import java.util.List;

public class ShipmentTimelineDTO {

    private Shipment shipment;
    private List<TrackingEvent> events;
    private boolean isOverdue;

    public ShipmentTimelineDTO() {}

    public ShipmentTimelineDTO(Shipment shipment, List<TrackingEvent> events, boolean isOverdue) {
        this.shipment = shipment;
        this.events = events;
        this.isOverdue = isOverdue;
    }

    public Shipment getShipment() { return shipment; }
    public void setShipment(Shipment shipment) { this.shipment = shipment; }

    public List<TrackingEvent> getEvents() { return events; }
    public void setEvents(List<TrackingEvent> events) { this.events = events; }

    public boolean isOverdue() { return isOverdue; }
    public void setOverdue(boolean overdue) { isOverdue = overdue; }
}
