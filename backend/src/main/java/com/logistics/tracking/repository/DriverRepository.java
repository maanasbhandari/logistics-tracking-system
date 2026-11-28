package com.logistics.tracking.repository;

import com.logistics.tracking.model.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByDriverCode(String driverCode);
    boolean existsByDriverCode(String driverCode);
    boolean existsByLicenceNumber(String licenceNumber);
    List<Driver> findByAvailabilityStatus(String availabilityStatus);
    long countByAvailabilityStatus(String availabilityStatus);
}
