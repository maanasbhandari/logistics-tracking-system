package com.logistics.tracking.config;

import com.logistics.tracking.model.*;
import com.logistics.tracking.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Database-agnostic idempotent seed initializer (works identically on MySQL 8 and H2).
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;
    private final ShipmentRepository shipmentRepository;
    private final TrackingEventRepository trackingEventRepository;

    public DataInitializer(CustomerRepository customerRepository,
                           DriverRepository driverRepository,
                           HubRepository hubRepository,
                           ShipmentRepository shipmentRepository,
                           TrackingEventRepository trackingEventRepository) {
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
        this.shipmentRepository = shipmentRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (customerRepository.count() > 0 || hubRepository.count() > 0 || shipmentRepository.count() > 0) {
            return;
        }

        List<Customer> customers = customerRepository.saveAll(List.of(
                new Customer("CUST-1001", "Apex Electronics Pvt Ltd", "+91 98450 12345", "logistics@apexelectronics.in", "ENTERPRISE"),
                new Customer("CUST-1002", "Karnataka Pharma Dist.", "+91 98860 54321", "orders@karnatakapharma.com", "CORPORATE"),
                new Customer("CUST-1003", "Rohan Sharma", "+91 99001 88776", "rohan.sharma99@gmail.com", "RETAIL"),
                new Customer("CUST-1004", "Global Garments Export", "+91 97412 33445", "dispatch@globalgarments.co.in", "ENTERPRISE"),
                new Customer("CUST-1005", "Ananya Deshmukh", "+91 94481 99221", "ananya.desh@outlook.com", "RETAIL")
        ));

        List<Driver> drivers = driverRepository.saveAll(List.of(
                new Driver("DRV-201", "Ramesh Kumar", "+91 91234 56780", "KA04-2018-0045892", "ON_DUTY"),
                new Driver("DRV-202", "Suresh Gowda", "+91 91234 56781", "KA01-2019-0098451", "AVAILABLE"),
                new Driver("DRV-203", "Vikram Singh", "+91 91234 56782", "MH12-2020-0033145", "AVAILABLE"),
                new Driver("DRV-204", "Abdul Malik", "+91 91234 56783", "DL03-2017-0078129", "OFF_DUTY"),
                new Driver("DRV-205", "Manoj Patil", "+91 91234 56784", "KA05-2021-0012903", "ON_DUTY")
        ));

        List<Hub> hubs = hubRepository.saveAll(List.of(
                new Hub("HUB-BLR-01", "Bengaluru Central Sorting Hub", "Bengaluru", "Plot 45, Peenya Industrial Area 2nd Phase", "+91 80 2839 0101"),
                new Hub("HUB-BOM-01", "Mumbai Gateway Logistics Hub", "Mumbai", "Bhiwandi Warehousing Complex, Unit 12", "+91 22 2789 4400"),
                new Hub("HUB-DEL-01", "Delhi North Fulfillment Hub", "Delhi", "Transport Nagar, GT Karnal Road, Block C", "+91 11 2390 8822"),
                new Hub("HUB-HYD-01", "Hyderabad Hi-Tech Logistics Park", "Hyderabad", "Near ORR Junction, Shamshabad", "+91 40 2400 6633"),
                new Hub("HUB-MAA-01", "Chennai Coastal Gateway Hub", "Chennai", "Guindy Industrial Estate, Road No. 4", "+91 44 2250 1122")
        ));

        Shipment s1 = createShipment("TRK-2026-9001", customers.get(0), drivers.get(0), hubs.get(0),
                "Unit 302, Nariman Point Commercial Tower", "Mumbai",
                LocalDateTime.of(2026, 11, 20, 9, 30), LocalDateTime.of(2026, 11, 23, 18, 0),
                "DELIVERED", new BigDecimal("45.50"));

        Shipment s2 = createShipment("TRK-2026-9002", customers.get(1), drivers.get(1), hubs.get(0),
                "Sector 18, Commercial Belt, Rohini", "Delhi",
                LocalDateTime.of(2026, 11, 24, 11, 0), LocalDateTime.of(2026, 11, 28, 17, 0),
                "IN_TRANSIT", new BigDecimal("12.80"));

        Shipment s3 = createShipment("TRK-2026-9003", customers.get(2), drivers.get(2), hubs.get(1),
                "Flat 501, Lake View Residency, Powai", "Mumbai",
                LocalDateTime.of(2026, 11, 25, 14, 15), LocalDateTime.of(2026, 11, 27, 12, 0),
                "OUT_FOR_DELIVERY", new BigDecimal("3.20"));

        Shipment s4 = createShipment("TRK-2026-9004", customers.get(3), drivers.get(4), hubs.get(2),
                "B-44 Industrial Park, Okhla Phase 3", "Delhi",
                LocalDateTime.of(2026, 11, 18, 10, 0), LocalDateTime.of(2026, 11, 22, 17, 0),
                "DELAYED", new BigDecimal("180.00"));

        Shipment s5 = createShipment("TRK-2026-9005", customers.get(4), null, hubs.get(0),
                "House 22, 4th Cross, Malleshwaram", "Bengaluru",
                LocalDateTime.of(2026, 11, 26, 15, 45), LocalDateTime.of(2026, 11, 29, 18, 0),
                "CREATED", new BigDecimal("1.50"));

        shipmentRepository.saveAll(List.of(s1, s2, s3, s4, s5));

        trackingEventRepository.saveAll(List.of(
                createEvent(s1, LocalDateTime.of(2026, 11, 20, 9, 35), "CREATED", hubs.get(0), "Consignment registered and barcode generated", "Coordinator_BLR"),
                createEvent(s1, LocalDateTime.of(2026, 11, 20, 14, 20), "PICKED_UP", hubs.get(0), "Picked up by Driver Ramesh Kumar", "Ramesh Kumar (DRV-201)"),
                createEvent(s1, LocalDateTime.of(2026, 11, 21, 8, 0), "IN_TRANSIT", hubs.get(0), "Departed Bengaluru Sorting Facility towards Mumbai Hub", "Supervisor_Suresh"),
                createEvent(s1, LocalDateTime.of(2026, 11, 22, 16, 45), "ARRIVED_AT_HUB", hubs.get(1), "Received at Mumbai Gateway Logistics Hub", "HubOperator_BOM"),
                createEvent(s1, LocalDateTime.of(2026, 11, 23, 9, 15), "OUT_FOR_DELIVERY", hubs.get(1), "Assigned to local delivery van for final drop", "Ramesh Kumar (DRV-201)"),
                createEvent(s1, LocalDateTime.of(2026, 11, 23, 15, 30), "DELIVERED", hubs.get(1), "Delivered to Mr. Verma at reception with signature", "Ramesh Kumar (DRV-201)"),

                createEvent(s2, LocalDateTime.of(2026, 11, 24, 11, 5), "CREATED", hubs.get(0), "Pharma parcel booked with temperature care flag", "Coordinator_BLR"),
                createEvent(s2, LocalDateTime.of(2026, 11, 24, 16, 30), "PICKED_UP", hubs.get(0), "Loaded on long-haul container vehicle", "Suresh Gowda (DRV-202)"),
                createEvent(s2, LocalDateTime.of(2026, 11, 25, 7, 15), "IN_TRANSIT", hubs.get(0), "En route via NH-44 towards Delhi Transit Corridor", "Dispatch_HQ"),

                createEvent(s3, LocalDateTime.of(2026, 11, 25, 14, 20), "CREATED", hubs.get(1), "E-commerce retail shipment logged", "Coordinator_BOM"),
                createEvent(s3, LocalDateTime.of(2026, 11, 26, 8, 10), "ARRIVED_AT_HUB", hubs.get(1), "Sorted into Powai delivery cluster", "HubOperator_BOM"),
                createEvent(s3, LocalDateTime.of(2026, 11, 26, 10, 45), "OUT_FOR_DELIVERY", hubs.get(1), "Driver out for doorstep delivery", "Vikram Singh (DRV-203)"),

                createEvent(s4, LocalDateTime.of(2026, 11, 18, 10, 5), "CREATED", hubs.get(2), "Heavy export textile cargo registered", "Coordinator_DEL"),
                createEvent(s4, LocalDateTime.of(2026, 11, 19, 12, 0), "PICKED_UP", hubs.get(2), "Cargo loaded onto truck DL-01-A-8821", "Manoj Patil (DRV-205)"),
                createEvent(s4, LocalDateTime.of(2026, 11, 21, 18, 30), "EXCEPTION", hubs.get(2), "Interstate transit checkpost delay due to documentation review", "ControlTower_North"),
                createEvent(s4, LocalDateTime.of(2026, 11, 24, 14, 0), "IN_TRANSIT", hubs.get(2), "Clearance obtained; revised ETA communicated to consignee", "Supervisor_Manoj"),

                createEvent(s5, LocalDateTime.of(2026, 11, 26, 15, 45), "CREATED", hubs.get(0), "Shipment manifested at Bengaluru Central. Awaiting driver assignment.", "Coordinator_BLR")
        ));
    }

    private Shipment createShipment(String trackingNumber, Customer customer, Driver driver, Hub originHub,
                                    String destinationAddress, String destinationCity,
                                    LocalDateTime createdDate, LocalDateTime expectedDeliveryDate,
                                    String status, BigDecimal weight) {
        Shipment s = new Shipment();
        s.setTrackingNumber(trackingNumber);
        s.setCustomer(customer);
        s.setDriver(driver);
        s.setOriginHub(originHub);
        s.setDestinationAddress(destinationAddress);
        s.setDestinationCity(destinationCity);
        s.setCreatedDate(createdDate);
        s.setExpectedDeliveryDate(expectedDeliveryDate);
        s.setShipmentStatus(status);
        s.setWeight(weight);
        return s;
    }

    private TrackingEvent createEvent(Shipment shipment, LocalDateTime eventDateTime, String status,
                                      Hub hub, String remarks, String updatedBy) {
        TrackingEvent ev = new TrackingEvent();
        ev.setShipment(shipment);
        ev.setEventDateTime(eventDateTime);
        ev.setEventStatus(status);
        ev.setHub(hub);
        ev.setRemarks(remarks);
        ev.setUpdatedBy(updatedBy);
        return ev;
    }
}
