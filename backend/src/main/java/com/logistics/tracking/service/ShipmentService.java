package com.logistics.tracking.service;

import com.logistics.tracking.dto.DashboardStatsDTO;
import com.logistics.tracking.dto.ShipmentRequestDTO;
import com.logistics.tracking.dto.ShipmentTimelineDTO;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.model.*;
import com.logistics.tracking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;
    private final TrackingEventRepository trackingEventRepository;

    @Autowired
    public ShipmentService(ShipmentRepository shipmentRepository,
                           CustomerRepository customerRepository,
                           DriverRepository driverRepository,
                           HubRepository hubRepository,
                           TrackingEventRepository trackingEventRepository) {
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    public List<Shipment> getAllShipments() {
        return shipmentRepository.findAll();
    }

    public Shipment getShipmentById(Long id) {
        return shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with id: " + id));
    }

    public Shipment getShipmentByTrackingNumber(String trackingNumber) {
        return shipmentRepository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with tracking number: " + trackingNumber));
    }

    public ShipmentTimelineDTO getShipmentTimeline(String trackingNumber) {
        Shipment shipment = getShipmentByTrackingNumber(trackingNumber);
        List<TrackingEvent> events = trackingEventRepository.findByShipmentShipmentIdOrderByEventDateTimeAsc(shipment.getShipmentId());
        boolean isOverdue = shipment.getExpectedDeliveryDate().isBefore(LocalDateTime.now()) &&
                !"DELIVERED".equals(shipment.getShipmentStatus()) &&
                !"CANCELLED".equals(shipment.getShipmentStatus());

        return new ShipmentTimelineDTO(shipment, events, isOverdue);
    }

    public List<Shipment> getOverdueShipments() {
        return shipmentRepository.findOverdueShipments(LocalDateTime.now());
    }

    public Shipment createShipment(ShipmentRequestDTO dto) {
        // Validate tracking number uniqueness if provided
        String trackingNumber = dto.getTrackingNumber();
        if (trackingNumber != null && !trackingNumber.trim().isEmpty()) {
            if (shipmentRepository.existsByTrackingNumber(trackingNumber.trim())) {
                throw new BusinessRuleException("Tracking number already exists: " + trackingNumber);
            }
        } else {
            // Auto-generate tracking number: TRK-YEAR-RANDOM
            trackingNumber = "TRK-" + LocalDateTime.now().getYear() + "-" + (1000 + (int)(Math.random() * 9000));
        }

        // Validate customer
        Customer customer = customerRepository.findById(dto.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + dto.getCustomerId()));

        // Validate origin hub
        Hub originHub = hubRepository.findById(dto.getOriginHubId())
                .orElseThrow(() -> new ResourceNotFoundException("Origin Hub not found with id: " + dto.getOriginHubId()));

        // Validate optional driver
        Driver driver = null;
        if (dto.getDriverId() != null) {
            driver = driverRepository.findById(dto.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + dto.getDriverId()));
        }

        LocalDateTime createdDate = dto.getCreatedDate() != null ? dto.getCreatedDate() : LocalDateTime.now();

        // Business rule: Expected delivery date must not be before creation date
        if (dto.getExpectedDeliveryDate().isBefore(createdDate)) {
            throw new BusinessRuleException("Expected delivery date (" + dto.getExpectedDeliveryDate() +
                    ") cannot be before created date (" + createdDate + ").");
        }

        Shipment shipment = new Shipment();
        shipment.setTrackingNumber(trackingNumber);
        shipment.setCustomer(customer);
        shipment.setOriginHub(originHub);
        shipment.setDriver(driver);
        shipment.setDestinationAddress(dto.getDestinationAddress());
        shipment.setDestinationCity(dto.getDestinationCity());
        shipment.setCreatedDate(createdDate);
        shipment.setExpectedDeliveryDate(dto.getExpectedDeliveryDate());
        shipment.setShipmentStatus(dto.getShipmentStatus() != null ? dto.getShipmentStatus() : "CREATED");
        shipment.setWeight(dto.getWeight());

        Shipment savedShipment = shipmentRepository.save(shipment);

        // Auto-create initial tracking event
        TrackingEvent initialEvent = new TrackingEvent();
        initialEvent.setShipment(savedShipment);
        initialEvent.setEventDateTime(createdDate);
        initialEvent.setEventStatus("CREATED");
        initialEvent.setHub(originHub);
        initialEvent.setRemarks("Shipment registered and label generated at " + originHub.getHubName());
        initialEvent.setUpdatedBy("System_Coordinator");
        trackingEventRepository.save(initialEvent);

        return savedShipment;
    }

    public Shipment updateShipment(Long id, ShipmentRequestDTO dto) {
        Shipment existing = getShipmentById(id);

        if (dto.getCustomerId() != null && !dto.getCustomerId().equals(existing.getCustomer().getCustomerId())) {
            Customer customer = customerRepository.findById(dto.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + dto.getCustomerId()));
            existing.setCustomer(customer);
        }

        if (dto.getOriginHubId() != null && !dto.getOriginHubId().equals(existing.getOriginHub().getHubId())) {
            Hub hub = hubRepository.findById(dto.getOriginHubId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hub not found: " + dto.getOriginHubId()));
            existing.setOriginHub(hub);
        }

        if (dto.getDriverId() != null) {
            Driver driver = driverRepository.findById(dto.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found: " + dto.getDriverId()));
            existing.setDriver(driver);
        } else if (dto.getDriverId() == null) {
            existing.setDriver(null);
        }

        if (dto.getDestinationAddress() != null) existing.setDestinationAddress(dto.getDestinationAddress());
        if (dto.getDestinationCity() != null) existing.setDestinationCity(dto.getDestinationCity());
        if (dto.getWeight() != null) existing.setWeight(dto.getWeight());

        if (dto.getExpectedDeliveryDate() != null) {
            if (dto.getExpectedDeliveryDate().isBefore(existing.getCreatedDate())) {
                throw new BusinessRuleException("Expected delivery date cannot be before created date.");
            }
            existing.setExpectedDeliveryDate(dto.getExpectedDeliveryDate());
        }

        if (dto.getShipmentStatus() != null) {
            existing.setShipmentStatus(dto.getShipmentStatus());
        }

        return shipmentRepository.save(existing);
    }

    /**
     * BUSINESS RULE: Prevent deletion of shipments with tracking history.
     */
    public void deleteShipment(Long id) {
        Shipment shipment = getShipmentById(id);
        long eventCount = trackingEventRepository.countByShipmentShipmentId(id);

        // If shipment has more than the initial creation event or is in-progress/delivered, prevent deletion!
        if (eventCount > 1 || !"CREATED".equals(shipment.getShipmentStatus())) {
            throw new BusinessRuleException("Cannot delete shipment " + shipment.getTrackingNumber() +
                    " because it has " + eventCount + " recorded tracking events. Deletion prohibited for audit integrity.");
        }

        // If only 1 creation event exists, remove that event and then the shipment
        List<TrackingEvent> events = trackingEventRepository.findByShipmentShipmentIdOrderByEventDateTimeAsc(id);
        trackingEventRepository.deleteAll(events);
        shipmentRepository.delete(shipment);
    }

    public DashboardStatsDTO getDashboardStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();
        stats.setTotalShipments(shipmentRepository.count());
        stats.setInTransitCount(shipmentRepository.countByShipmentStatus("IN_TRANSIT"));
        stats.setOutForDeliveryCount(shipmentRepository.countByShipmentStatus("OUT_FOR_DELIVERY"));
        stats.setDeliveredCount(shipmentRepository.countByShipmentStatus("DELIVERED"));
        stats.setDelayedCount(shipmentRepository.countOverdueShipments(LocalDateTime.now()));
        stats.setPendingCount(shipmentRepository.countByShipmentStatus("CREATED"));

        stats.setTotalCustomers(customerRepository.count());
        stats.setTotalDrivers(driverRepository.count());
        stats.setAvailableDrivers(driverRepository.countByAvailabilityStatus("AVAILABLE"));
        stats.setTotalHubs(hubRepository.count());

        Map<String, Long> statusMap = new HashMap<>();
        statusMap.put("CREATED", stats.getPendingCount());
        statusMap.put("PICKED_UP", shipmentRepository.countByShipmentStatus("PICKED_UP"));
        statusMap.put("IN_TRANSIT", stats.getInTransitCount());
        statusMap.put("OUT_FOR_DELIVERY", stats.getOutForDeliveryCount());
        statusMap.put("DELIVERED", stats.getDeliveredCount());
        statusMap.put("DELAYED", stats.getDelayedCount());
        stats.setStatusBreakdown(statusMap);

        return stats;
    }
}
