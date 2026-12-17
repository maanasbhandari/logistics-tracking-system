package com.logistics.tracking.controller;

import com.logistics.tracking.dto.ShipmentRequestDTO;
import com.logistics.tracking.dto.ShipmentTimelineDTO;
import com.logistics.tracking.model.Shipment;
import com.logistics.tracking.service.ShipmentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shipments")
@CrossOrigin(originPatterns = "*")
public class ShipmentController {

    private final ShipmentService shipmentService;

    @Autowired
    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @GetMapping
    public ResponseEntity<List<Shipment>> getAllShipments() {
        return ResponseEntity.ok(shipmentService.getAllShipments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Shipment> getShipmentById(@PathVariable Long id) {
        return ResponseEntity.ok(shipmentService.getShipmentById(id));
    }

    @GetMapping("/tracking/{trackingNumber}")
    public ResponseEntity<Shipment> getShipmentByTrackingNumber(@PathVariable String trackingNumber) {
        return ResponseEntity.ok(shipmentService.getShipmentByTrackingNumber(trackingNumber));
    }

    @GetMapping("/{trackingNumber}/timeline")
    public ResponseEntity<ShipmentTimelineDTO> getShipmentTimeline(@PathVariable String trackingNumber) {
        return ResponseEntity.ok(shipmentService.getShipmentTimeline(trackingNumber));
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<Shipment>> getOverdueShipments() {
        return ResponseEntity.ok(shipmentService.getOverdueShipments());
    }

    @PostMapping
    public ResponseEntity<Shipment> createShipment(@Valid @RequestBody ShipmentRequestDTO dto) {
        Shipment created = shipmentService.createShipment(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Shipment> updateShipment(@PathVariable Long id, @Valid @RequestBody ShipmentRequestDTO dto) {
        Shipment updated = shipmentService.updateShipment(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteShipment(@PathVariable Long id) {
        shipmentService.deleteShipment(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Shipment deleted successfully.");
        return ResponseEntity.ok(response);
    }
}
