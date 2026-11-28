package com.logistics.tracking.service;

import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.model.Hub;
import com.logistics.tracking.repository.HubRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class HubService {

    private final HubRepository hubRepository;

    @Autowired
    public HubService(HubRepository hubRepository) {
        this.hubRepository = hubRepository;
    }

    public List<Hub> getAllHubs() {
        return hubRepository.findAll();
    }

    public Hub getHubById(Long id) {
        return hubRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hub not found with id: " + id));
    }

    public Hub createHub(Hub hub) {
        if (hubRepository.existsByHubCode(hub.getHubCode())) {
            throw new BusinessRuleException("Hub code already exists: " + hub.getHubCode());
        }
        return hubRepository.save(hub);
    }

    public Hub updateHub(Long id, Hub updated) {
        Hub existing = getHubById(id);
        if (!existing.getHubCode().equals(updated.getHubCode()) &&
                hubRepository.existsByHubCode(updated.getHubCode())) {
            throw new BusinessRuleException("Hub code already exists: " + updated.getHubCode());
        }
        existing.setHubCode(updated.getHubCode());
        existing.setHubName(updated.getHubName());
        existing.setCity(updated.getCity());
        existing.setAddress(updated.getAddress());
        existing.setContactNumber(updated.getContactNumber());
        return hubRepository.save(existing);
    }

    public void deleteHub(Long id) {
        Hub hub = getHubById(id);
        hubRepository.delete(hub);
    }
}
