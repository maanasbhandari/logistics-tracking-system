package com.logistics.tracking.controller;

import com.logistics.tracking.dto.DashboardStatsDTO;
import com.logistics.tracking.service.ShipmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(originPatterns = "*")
public class DashboardController {

    private final ShipmentService shipmentService;

    @Autowired
    public DashboardController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(shipmentService.getDashboardStats());
    }
}
