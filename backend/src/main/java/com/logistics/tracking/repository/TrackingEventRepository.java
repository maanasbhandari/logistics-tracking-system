package com.logistics.tracking.repository;

import com.logistics.tracking.model.TrackingEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrackingEventRepository extends JpaRepository<TrackingEvent, Long> {

    List<TrackingEvent> findByShipmentShipmentIdOrderByEventDateTimeDesc(Long shipmentId);

    List<TrackingEvent> findByShipmentShipmentIdOrderByEventDateTimeAsc(Long shipmentId);

    long countByShipmentShipmentId(Long shipmentId);

    Optional<TrackingEvent> findFirstByShipmentShipmentIdOrderByEventDateTimeDesc(Long shipmentId);
}
