package com.logistics.tracking.controller;

import com.logistics.tracking.model.Hub;
import com.logistics.tracking.service.HubService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hubs")
@CrossOrigin(originPatterns = "*")
public class HubController {

    private final HubService hubService;

    @Autowired
    public HubController(HubService hubService) {
        this.hubService = hubService;
    }

    @GetMapping
    public ResponseEntity<List<Hub>> getAllHubs() {
        return ResponseEntity.ok(hubService.getAllHubs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Hub> getHubById(@PathVariable Long id) {
        return ResponseEntity.ok(hubService.getHubById(id));
    }

    @PostMapping
    public ResponseEntity<Hub> createHub(@Valid @RequestBody Hub hub) {
        Hub created = hubService.createHub(hub);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Hub> updateHub(@PathVariable Long id, @Valid @RequestBody Hub hub) {
        Hub updated = hubService.updateHub(id, hub);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteHub(@PathVariable Long id) {
        hubService.deleteHub(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Hub deleted successfully.");
        return ResponseEntity.ok(response);
    }
}
