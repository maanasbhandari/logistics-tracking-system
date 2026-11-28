package com.logistics.tracking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TrackingApplication {

    public static void main(String[] args) {
        SpringApplication.run(TrackingApplication.class, args);
        System.out.println("====================================================================");
        System.out.println("  Logistics Shipment and Delivery Tracking System Backend Started!  ");
        System.out.println("  REST APIs available at: http://localhost:8080/api                ");
        System.out.println("====================================================================");
    }
}
