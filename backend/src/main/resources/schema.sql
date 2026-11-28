-- =============================================================================
-- LOGISTICS SHIPMENT AND DELIVERY TRACKING SYSTEM
-- Database Schema Script (MySQL InnoDB)
-- Compliant with Domain: Logistics / Transportation Specification
-- =============================================================================

DROP DATABASE IF EXISTS logistics_tracking_db;
CREATE DATABASE logistics_tracking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE logistics_tracking_db;

-- -----------------------------------------------------------------------------
-- 1. CUSTOMER TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE customer (
    customer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    customer_type VARCHAR(30) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_customer_type CHECK (customer_type IN ('RETAIL', 'CORPORATE', 'ENTERPRISE'))
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 2. DRIVER TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE driver (
    driver_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    driver_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    licence_number VARCHAR(50) NOT NULL UNIQUE,
    availability_status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_driver_status CHECK (availability_status IN ('AVAILABLE', 'ON_DUTY', 'OFF_DUTY'))
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 3. HUB TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE hub (
    hub_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hub_code VARCHAR(30) NOT NULL UNIQUE,
    hub_name VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    address VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 4. SHIPMENT TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE shipment (
    shipment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tracking_number VARCHAR(40) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    driver_id BIGINT NULL,
    origin_hub_id BIGINT NOT NULL,
    destination_address VARCHAR(255) NOT NULL,
    destination_city VARCHAR(50) NOT NULL,
    created_date DATETIME NOT NULL,
    expected_delivery_date DATETIME NOT NULL,
    shipment_status VARCHAR(30) NOT NULL DEFAULT 'CREATED',
    weight DECIMAL(8,2) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_shipment_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE RESTRICT,
    CONSTRAINT fk_shipment_driver FOREIGN KEY (driver_id) REFERENCES driver(driver_id) ON DELETE SET NULL,
    CONSTRAINT fk_shipment_origin_hub FOREIGN KEY (origin_hub_id) REFERENCES hub(hub_id) ON DELETE RESTRICT,
    CONSTRAINT chk_shipment_status CHECK (shipment_status IN ('CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELAYED', 'CANCELLED')),
    CONSTRAINT chk_positive_weight CHECK (weight > 0)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 5. TRACKING_EVENT TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE tracking_event (
    event_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shipment_id BIGINT NOT NULL,
    event_date_time DATETIME NOT NULL,
    event_status VARCHAR(30) NOT NULL,
    hub_id BIGINT NULL,
    remarks VARCHAR(255) NULL,
    updated_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_shipment FOREIGN KEY (shipment_id) REFERENCES shipment(shipment_id) ON DELETE RESTRICT,
    CONSTRAINT fk_event_hub FOREIGN KEY (hub_id) REFERENCES hub(hub_id) ON DELETE SET NULL,
    CONSTRAINT chk_event_status CHECK (event_status IN ('CREATED', 'PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_HUB', 'OUT_FOR_DELIVERY', 'DELIVERED', 'EXCEPTION'))
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- INDEXES FOR PERFORMANCE & SEARCH
-- -----------------------------------------------------------------------------
CREATE INDEX idx_shipment_tracking_no ON shipment(tracking_number);
CREATE INDEX idx_shipment_status ON shipment(shipment_status);
CREATE INDEX idx_shipment_expected_date ON shipment(expected_delivery_date);
CREATE INDEX idx_tracking_shipment_id ON tracking_event(shipment_id);
CREATE INDEX idx_tracking_date ON tracking_event(event_date_time);
