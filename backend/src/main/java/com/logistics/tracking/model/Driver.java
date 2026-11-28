package com.logistics.tracking.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "driver")
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "driver_id")
    private Long driverId;

    @NotBlank(message = "Driver code is required")
    @Size(max = 30)
    @Column(name = "driver_code", nullable = false, unique = true, length = 30)
    private String driverCode;

    @NotBlank(message = "Full name is required")
    @Size(max = 100)
    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @NotBlank(message = "Phone number is required")
    @Size(max = 20)
    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @NotBlank(message = "Licence number is required")
    @Size(max = 50)
    @Column(name = "licence_number", nullable = false, unique = true, length = 50)
    private String licenceNumber;

    @NotBlank(message = "Availability status is required")
    @Column(name = "availability_status", nullable = false, length = 30)
    private String availabilityStatus = "AVAILABLE"; // AVAILABLE, ON_DUTY, OFF_DUTY

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Driver() {}

    public Driver(String driverCode, String fullName, String phone, String licenceNumber, String availabilityStatus) {
        this.driverCode = driverCode;
        this.fullName = fullName;
        this.phone = phone;
        this.licenceNumber = licenceNumber;
        this.availabilityStatus = availabilityStatus;
    }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public String getDriverCode() { return driverCode; }
    public void setDriverCode(String driverCode) { this.driverCode = driverCode; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getLicenceNumber() { return licenceNumber; }
    public void setLicenceNumber(String licenceNumber) { this.licenceNumber = licenceNumber; }

    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
