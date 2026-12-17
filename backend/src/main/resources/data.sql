-- =============================================================================
-- LOGISTICS SHIPMENT AND DELIVERY TRACKING SYSTEM
-- Seed Data Script (MySQL InnoDB)
-- =============================================================================

USE logistics_tracking_db;

-- -----------------------------------------------------------------------------
-- 1. INSERT CUSTOMERS
-- -----------------------------------------------------------------------------
INSERT INTO customer (customer_id, customer_code, name, phone, email, customer_type) VALUES
(1, 'CUST-1001', 'Apex Electronics Pvt Ltd', '+91 98450 12345', 'logistics@apexelectronics.in', 'ENTERPRISE'),
(2, 'CUST-1002', 'Karnataka Pharma Dist.', '+91 98860 54321', 'orders@karnatakapharma.com', 'CORPORATE'),
(3, 'CUST-1003', 'Rohan Sharma', '+91 99001 88776', 'rohan.sharma99@gmail.com', 'RETAIL'),
(4, 'CUST-1004', 'Global Garments Export', '+91 97412 33445', 'dispatch@globalgarments.co.in', 'ENTERPRISE'),
(5, 'CUST-1005', 'Ananya Deshmukh', '+91 94481 99221', 'ananya.desh@outlook.com', 'RETAIL');

-- -----------------------------------------------------------------------------
-- 2. INSERT DRIVERS
-- -----------------------------------------------------------------------------
INSERT INTO driver (driver_id, driver_code, full_name, phone, licence_number, availability_status) VALUES
(1, 'DRV-201', 'Ramesh Kumar', '+91 91234 56780', 'KA04-2018-0045892', 'ON_DUTY'),
(2, 'DRV-202', 'Suresh Gowda', '+91 91234 56781', 'KA01-2019-0098451', 'AVAILABLE'),
(3, 'DRV-203', 'Vikram Singh', '+91 91234 56782', 'MH12-2020-0033145', 'AVAILABLE'),
(4, 'DRV-204', 'Abdul Malik', '+91 91234 56783', 'DL03-2017-0078129', 'OFF_DUTY'),
(5, 'DRV-205', 'Manoj Patil', '+91 91234 56784', 'KA05-2021-0012903', 'ON_DUTY');

-- -----------------------------------------------------------------------------
-- 3. INSERT HUBS
-- -----------------------------------------------------------------------------
INSERT INTO hub (hub_id, hub_code, hub_name, city, address, contact_number) VALUES
(1, 'HUB-BLR-01', 'Bengaluru Central Sorting Hub', 'Bengaluru', 'Plot 45, Peenya Industrial Area 2nd Phase', '+91 80 2839 0101'),
(2, 'HUB-BOM-01', 'Mumbai Gateway Logistics Hub', 'Mumbai', 'Bhiwandi Warehousing Complex, Unit 12', '+91 22 2789 4400'),
(3, 'HUB-DEL-01', 'Delhi North Fulfillment Hub', 'Delhi', 'Transport Nagar, GT Karnal Road, Block C', '+91 11 2390 8822'),
(4, 'HUB-HYD-01', 'Hyderabad Hi-Tech Logistics Park', 'Hyderabad', 'Near ORR Junction, Shamshabad', '+91 40 2400 6633'),
(5, 'HUB-MAA-01', 'Chennai Coastal Gateway Hub', 'Chennai', 'Guindy Industrial Estate, Road No. 4', '+91 44 2250 1122');

-- -----------------------------------------------------------------------------
-- 4. INSERT SHIPMENTS
-- -----------------------------------------------------------------------------
-- Shipment 1: DELIVERED (Bengaluru to Mumbai)
INSERT INTO shipment (shipment_id, tracking_number, customer_id, driver_id, origin_hub_id, destination_address, destination_city, created_date, expected_delivery_date, shipment_status, weight) VALUES
(1, 'TRK-2026-9001', 1, 1, 1, 'Unit 302, Nariman Point Commercial Tower', 'Mumbai', '2026-11-20 09:30:00', '2026-11-23 18:00:00', 'DELIVERED', 45.50);

-- Shipment 2: IN_TRANSIT (Bengaluru to Delhi)
INSERT INTO shipment (shipment_id, tracking_number, customer_id, driver_id, origin_hub_id, destination_address, destination_city, created_date, expected_delivery_date, shipment_status, weight) VALUES
(2, 'TRK-2026-9002', 2, 2, 1, 'Sector 18, Commercial Belt, Rohini', 'Delhi', '2026-11-24 11:00:00', '2026-11-28 17:00:00', 'IN_TRANSIT', 12.80);

-- Shipment 3: OUT_FOR_DELIVERY (Mumbai to Pune/Mumbai suburban)
INSERT INTO shipment (shipment_id, tracking_number, customer_id, driver_id, origin_hub_id, destination_address, destination_city, created_date, expected_delivery_date, shipment_status, weight) VALUES
(3, 'TRK-2026-9003', 3, 3, 2, 'Flat 501, Lake View Residency, Powai', 'Mumbai', '2026-11-25 14:15:00', '2026-11-27 12:00:00', 'OUT_FOR_DELIVERY', 3.20);

-- Shipment 4: DELAYED / OVERDUE (Expected delivery date is past due)
INSERT INTO shipment (shipment_id, tracking_number, customer_id, driver_id, origin_hub_id, destination_address, destination_city, created_date, expected_delivery_date, shipment_status, weight) VALUES
(4, 'TRK-2026-9004', 4, 5, 3, 'B-44 Industrial Park, Okhla Phase 3', 'Delhi', '2026-11-18 10:00:00', '2026-11-22 17:00:00', 'DELAYED', 180.00);

-- Shipment 5: CREATED / PENDING DISPATCH
INSERT INTO shipment (shipment_id, tracking_number, customer_id, driver_id, origin_hub_id, destination_address, destination_city, created_date, expected_delivery_date, shipment_status, weight) VALUES
(5, 'TRK-2026-9005', 5, NULL, 1, 'House 22, 4th Cross, Malleshwaram', 'Bengaluru', '2026-11-26 15:45:00', '2026-11-29 18:00:00', 'CREATED', 1.50);

-- -----------------------------------------------------------------------------
-- 5. INSERT TRACKING EVENTS (Milestones)
-- -----------------------------------------------------------------------------
-- Events for Shipment 1 (TRK-2026-9001 -> DELIVERED)
INSERT INTO tracking_event (event_id, shipment_id, event_date_time, event_status, hub_id, remarks, updated_by) VALUES
(1, 1, '2026-11-20 09:35:00', 'CREATED', 1, 'Consignment registered and barcode generated', 'Coordinator_BLR'),
(2, 1, '2026-11-20 14:20:00', 'PICKED_UP', 1, 'Picked up by Driver Ramesh Kumar', 'Ramesh Kumar (DRV-201)'),
(3, 1, '2026-11-21 08:00:00', 'IN_TRANSIT', 1, 'Departed Bengaluru Sorting Facility towards Mumbai Hub', 'Supervisor_Suresh'),
(4, 1, '2026-11-22 16:45:00', 'ARRIVED_AT_HUB', 2, 'Received at Mumbai Gateway Logistics Hub', 'HubOperator_BOM'),
(5, 1, '2026-11-23 09:15:00', 'OUT_FOR_DELIVERY', 2, 'Assigned to local delivery van for final drop', 'Ramesh Kumar (DRV-201)'),
(6, 1, '2026-11-23 15:30:00', 'DELIVERED', 2, 'Delivered to Mr. Verma at reception with signature', 'Ramesh Kumar (DRV-201)');

-- Events for Shipment 2 (TRK-2026-9002 -> IN_TRANSIT)
INSERT INTO tracking_event (event_id, shipment_id, event_date_time, event_status, hub_id, remarks, updated_by) VALUES
(7, 2, '2026-11-24 11:05:00', 'CREATED', 1, 'Pharma parcel booked with temperature care flag', 'Coordinator_BLR'),
(8, 2, '2026-11-24 16:30:00', 'PICKED_UP', 1, 'Loaded on long-haul container vehicle', 'Suresh Gowda (DRV-202)'),
(9, 2, '2026-11-25 07:15:00', 'IN_TRANSIT', 1, 'En route via NH-44 towards Delhi Transit Corridor', 'Dispatch_HQ');

-- Events for Shipment 3 (TRK-2026-9003 -> OUT_FOR_DELIVERY)
INSERT INTO tracking_event (event_id, shipment_id, event_date_time, event_status, hub_id, remarks, updated_by) VALUES
(10, 3, '2026-11-25 14:20:00', 'CREATED', 2, 'E-commerce retail shipment logged', 'Coordinator_BOM'),
(11, 3, '2026-11-26 08:10:00', 'ARRIVED_AT_HUB', 2, 'Sorted into Powai delivery cluster', 'HubOperator_BOM'),
(12, 3, '2026-11-26 10:45:00', 'OUT_FOR_DELIVERY', 2, 'Driver out for doorstep delivery', 'Vikram Singh (DRV-203)');

-- Events for Shipment 4 (TRK-2026-9004 -> DELAYED)
INSERT INTO tracking_event (event_id, shipment_id, event_date_time, event_status, hub_id, remarks, updated_by) VALUES
(13, 4, '2026-11-18 10:05:00', 'CREATED', 3, 'Heavy export textile cargo registered', 'Coordinator_DEL'),
(14, 4, '2026-11-19 12:00:00', 'PICKED_UP', 3, 'Cargo loaded onto truck DL-01-A-8821', 'Manoj Patil (DRV-205)'),
(15, 4, '2026-11-21 18:30:00', 'EXCEPTION', 3, 'Interstate transit checkpost delay due to documentation review', 'ControlTower_North'),
(16, 4, '2026-11-24 14:00:00', 'IN_TRANSIT', 3, 'Clearance obtained; revised ETA communicated to consignee', 'Supervisor_Manoj');

-- Events for Shipment 5 (TRK-2026-9005 -> CREATED)
INSERT INTO tracking_event (event_id, shipment_id, event_date_time, event_status, hub_id, remarks, updated_by) VALUES
(17, 5, '2026-11-26 15:45:00', 'CREATED', 1, 'Shipment manifested at Bengaluru Central. Awaiting driver assignment.', 'Coordinator_BLR');
