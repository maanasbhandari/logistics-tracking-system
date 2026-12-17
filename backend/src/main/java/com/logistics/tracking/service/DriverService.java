package com.logistics.tracking.service;

import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.model.Driver;
import com.logistics.tracking.repository.DriverRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DriverService {

    private final DriverRepository driverRepository;
    private final ShipmentRepository shipmentRepository;

    @Autowired
    public DriverService(DriverRepository driverRepository, ShipmentRepository shipmentRepository) {
        this.driverRepository = driverRepository;
        this.shipmentRepository = shipmentRepository;
    }

    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }

    public Driver getDriverById(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + id));
    }

    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByAvailabilityStatus("AVAILABLE");
    }

    public Driver createDriver(Driver driver) {
        if (driverRepository.existsByDriverCode(driver.getDriverCode())) {
            throw new BusinessRuleException("Driver code already exists: " + driver.getDriverCode());
        }
        if (driverRepository.existsByLicenceNumber(driver.getLicenceNumber())) {
            throw new BusinessRuleException("Licence number already registered: " + driver.getLicenceNumber());
        }
        return driverRepository.save(driver);
    }

    public Driver updateDriver(Long id, Driver updated) {
        Driver existing = getDriverById(id);
        if (!existing.getDriverCode().equals(updated.getDriverCode()) &&
                driverRepository.existsByDriverCode(updated.getDriverCode())) {
            throw new BusinessRuleException("Driver code already taken: " + updated.getDriverCode());
        }
        if (!existing.getLicenceNumber().equals(updated.getLicenceNumber()) &&
                driverRepository.existsByLicenceNumber(updated.getLicenceNumber())) {
            throw new BusinessRuleException("Licence number already registered: " + updated.getLicenceNumber());
        }
        existing.setDriverCode(updated.getDriverCode());
        existing.setFullName(updated.getFullName());
        existing.setPhone(updated.getPhone());
        existing.setLicenceNumber(updated.getLicenceNumber());
        existing.setAvailabilityStatus(updated.getAvailabilityStatus());
        return driverRepository.save(existing);
    }

    public void deleteDriver(Long id) {
        Driver driver = getDriverById(id);
        long activeAssignments = shipmentRepository.findByDriverDriverId(id).stream()
                .filter(s -> !"DELIVERED".equals(s.getShipmentStatus()) && !"CANCELLED".equals(s.getShipmentStatus()))
                .count();
        if (activeAssignments > 0) {
            throw new BusinessRuleException("Cannot delete driver with active in-progress shipments (" + activeAssignments + ").");
        }
        driverRepository.delete(driver);
    }
}
