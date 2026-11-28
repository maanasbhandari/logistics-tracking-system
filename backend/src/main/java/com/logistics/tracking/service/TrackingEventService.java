package com.logistics.tracking.service;

import com.logistics.tracking.dto.TrackingEventRequestDTO;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.model.Driver;
import com.logistics.tracking.model.Hub;
import com.logistics.tracking.model.Shipment;
import com.logistics.tracking.model.TrackingEvent;
import com.logistics.tracking.repository.DriverRepository;
import com.logistics.tracking.repository.HubRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import com.logistics.tracking.repository.TrackingEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class TrackingEventService {

    private final TrackingEventRepository trackingEventRepository;
    private final ShipmentRepository shipmentRepository;
    private final HubRepository hubRepository;
    private final DriverRepository driverRepository;

    @Autowired
    public TrackingEventService(TrackingEventRepository trackingEventRepository,
                                ShipmentRepository shipmentRepository,
                                HubRepository hubRepository,
                                DriverRepository driverRepository) {
        this.trackingEventRepository = trackingEventRepository;
        this.shipmentRepository = shipmentRepository;
        this.hubRepository = hubRepository;
        this.driverRepository = driverRepository;
    }

    public List<TrackingEvent> getAllEvents() {
        return trackingEventRepository.findAll();
    }

    public TrackingEvent getEventById(Long id) {
        return trackingEventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking event not found with id: " + id));
    }

    public List<TrackingEvent> getEventsForShipment(Long shipmentId) {
        return trackingEventRepository.findByShipmentShipmentIdOrderByEventDateTimeDesc(shipmentId);
    }

    /**
     * BUSINESS RULE: Append milestone event and synchronize shipment status.
     */
    public TrackingEvent recordEvent(TrackingEventRequestDTO dto) {
        Shipment shipment = shipmentRepository.findById(dto.getShipmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with id: " + dto.getShipmentId()));

        Hub hub = null;
        if (dto.getHubId() != null) {
            hub = hubRepository.findById(dto.getHubId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hub not found with id: " + dto.getHubId()));
        }

        TrackingEvent event = new TrackingEvent();
        event.setShipment(shipment);
        event.setEventDateTime(LocalDateTime.now());
        event.setEventStatus(dto.getEventStatus());
        event.setHub(hub != null ? hub : shipment.getOriginHub());
        event.setRemarks(dto.getRemarks());
        event.setUpdatedBy(dto.getUpdatedBy() != null ? dto.getUpdatedBy() : "Operator");

        TrackingEvent savedEvent = trackingEventRepository.save(event);

        // Synchronize Shipment Status with the latest event
        String newStatus = dto.getEventStatus();
        if ("ARRIVED_AT_HUB".equals(newStatus)) {
            shipment.setShipmentStatus("IN_TRANSIT");
        } else if ("EXCEPTION".equals(newStatus)) {
            shipment.setShipmentStatus("DELAYED");
        } else {
            shipment.setShipmentStatus(newStatus);
        }
        shipmentRepository.save(shipment);

        // Update driver status if applicable
        Driver driver = shipment.getDriver();
        if (driver != null) {
            if ("DELIVERED".equals(newStatus)) {
                driver.setAvailabilityStatus("AVAILABLE");
                driverRepository.save(driver);
            } else if ("OUT_FOR_DELIVERY".equals(newStatus)) {
                driver.setAvailabilityStatus("ON_DUTY");
                driverRepository.save(driver);
            }
        }

        return savedEvent;
    }

    /**
     * BUSINESS RULE: Tracking events are append-only; update permitted only with explicit remarks.
     */
    public TrackingEvent updateEvent(Long eventId, String remarks, String updatedBy) {
        TrackingEvent event = getEventById(eventId);
        if (remarks == null || remarks.trim().isEmpty()) {
            throw new BusinessRuleException("Event correction requires an explicit explanation in remarks.");
        }
        event.setRemarks(remarks);
        event.setUpdatedBy(updatedBy != null ? updatedBy : "Supervisor_Correction");
        return trackingEventRepository.save(event);
    }

    public void deleteEvent(Long eventId) {
        // Enforce audit integrity
        throw new BusinessRuleException("Deletion of historical tracking events is prohibited for audit integrity.");
    }
}
