package com.logistics.tracking.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "hub")
public class Hub {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "hub_id")
    private Long hubId;

    @NotBlank(message = "Hub code is required")
    @Size(max = 30)
    @Column(name = "hub_code", nullable = false, unique = true, length = 30)
    private String hubCode;

    @NotBlank(message = "Hub name is required")
    @Size(max = 100)
    @Column(name = "hub_name", nullable = false, length = 100)
    private String hubName;

    @NotBlank(message = "City is required")
    @Size(max = 50)
    @Column(name = "city", nullable = false, length = 50)
    private String city;

    @NotBlank(message = "Address is required")
    @Size(max = 255)
    @Column(name = "address", nullable = false, length = 255)
    private String address;

    @NotBlank(message = "Contact number is required")
    @Size(max = 20)
    @Column(name = "contact_number", nullable = false, length = 20)
    private String contactNumber;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Hub() {}

    public Hub(String hubCode, String hubName, String city, String address, String contactNumber) {
        this.hubCode = hubCode;
        this.hubName = hubName;
        this.city = city;
        this.address = address;
        this.contactNumber = contactNumber;
    }

    public Long getHubId() { return hubId; }
    public void setHubId(Long hubId) { this.hubId = hubId; }

    public String getHubCode() { return hubCode; }
    public void setHubCode(String hubCode) { this.hubCode = hubCode; }

    public String getHubName() { return hubName; }
    public void setHubName(String hubName) { this.hubName = hubName; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
