package com.logistics.tracking.repository;

import com.logistics.tracking.model.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByTrackingNumber(String trackingNumber);

    boolean existsByTrackingNumber(String trackingNumber);

    List<Shipment> findByShipmentStatus(String status);

    List<Shipment> findByDestinationCityIgnoreCase(String city);

    // Overdue shipments: expected delivery date is before now and not DELIVERED or CANCELLED
    @Query("SELECT s FROM Shipment s WHERE s.expectedDeliveryDate < :now AND s.shipmentStatus NOT IN ('DELIVERED', 'CANCELLED')")
    List<Shipment> findOverdueShipments(@Param("now") LocalDateTime now);

    long countByShipmentStatus(String status);

    @Query("SELECT COUNT(s) FROM Shipment s WHERE s.expectedDeliveryDate < :now AND s.shipmentStatus NOT IN ('DELIVERED', 'CANCELLED')")
    long countOverdueShipments(@Param("now") LocalDateTime now);

    List<Shipment> findByCustomerCustomerId(Long customerId);

    List<Shipment> findByDriverDriverId(Long driverId);
}
