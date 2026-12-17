package com.logistics.tracking.controller;

import com.logistics.tracking.dto.TrackingEventRequestDTO;
import com.logistics.tracking.model.TrackingEvent;
import com.logistics.tracking.service.TrackingEventService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tracking-events")
@CrossOrigin(originPatterns = "*")
public class TrackingEventController {

    private final TrackingEventService trackingEventService;

    @Autowired
    public TrackingEventController(TrackingEventService trackingEventService) {
        this.trackingEventService = trackingEventService;
    }

    @GetMapping
    public ResponseEntity<List<TrackingEvent>> getAllEvents(@RequestParam(required = false) Long shipmentId) {
        if (shipmentId != null) {
            return ResponseEntity.ok(trackingEventService.getEventsForShipment(shipmentId));
        }
        return ResponseEntity.ok(trackingEventService.getAllEvents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrackingEvent> getEventById(@PathVariable Long id) {
        return ResponseEntity.ok(trackingEventService.getEventById(id));
    }

    @PostMapping
    public ResponseEntity<TrackingEvent> recordEvent(@Valid @RequestBody TrackingEventRequestDTO dto) {
        TrackingEvent event = trackingEventService.recordEvent(dto);
        return new ResponseEntity<>(event, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrackingEvent> updateEvent(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String remarks = body.get("remarks");
        String updatedBy = body.get("updatedBy");
        TrackingEvent updated = trackingEventService.updateEvent(id, remarks, updatedBy);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        trackingEventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
}
