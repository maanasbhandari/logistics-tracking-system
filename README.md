# 11. Logistics Shipment and Delivery Tracking System
**Domain:** Logistics / Transportation  
**Technology Stack:** Angular (Frontend) + Spring Boot 3 & Java 17 (Backend) + MySQL 8 (Database)

---

## 👥 Team Information — ALEPH(4)

| Sl. No. | Team Member Name | USN / Register Number | Role / Contribution |
| :---: | :--- | :--- | :--- |
| **1** | **Maanas Bhandari** | `1BM25AD030` | Full Stack Architecture & Integration |
| **2** | *[Team Member 2 - Click Edit to Add Name]* | `[Enter USN]` | *[Add contribution]* |
| **3** | *[Team Member 3 - Click Edit to Add Name]* | `[Enter USN]` | *[Add contribution]* |
| **4** | *[Team Member 4 - Click Edit to Add Name]* | `[Enter USN]` | *[Add contribution]* |

---

## 1. Project Overview
The **Logistics Shipment and Delivery Tracking System** is an enterprise-grade operational tracking portal developed for dispatch coordinators, hub operators, delivery supervisors, and customer service executives. It replaces prone-to-error spreadsheet tracking with a centralised web platform that manages customers, fleet drivers, regional delivery hubs, and consignments with real-time milestone event tracking and overdue delivery alerts.

---

## 2. System Architecture & Tech Stack

```
+-------------------------------------------------------------------------+
|                          Angular 17 Frontend                            |
|  (Bootstrap 5 + Standalone Components + Angular Router + HttpClient)    |
|   - Logistics Dashboard & Overdue Alerts                                |
|   - Master Directories (Customers, Drivers, Delivery Hubs)              |
|   - Shipment Registration & Assignment Form                             |
|   - Real-Time Milestone Tracking Timeline & Progress Stepper            |
+------------------------------------+------------------------------------+
                                     | JSON REST APIs (HTTP / Port 8080)
                                     v
+------------------------------------+------------------------------------+
|                       Spring Boot 3.2.5 Backend                         |
|  (Spring MVC REST Controllers + Spring Data JPA + Bean Validation)      |
|   - Controllers: Customer, Driver, Hub, Shipment, TrackingEvent         |
|   - Services: Business Rule Validation & Status Synchronisation         |
|   - Repositories: Spring Data JPA (Hibernate ORM)                       |
+------------------------------------+------------------------------------+
                                     | JDBC (Port 3306)
                                     v
+------------------------------------+------------------------------------+
|                          MySQL 8 Database                               |
|  (InnoDB Engine + Foreign Key Constraints + Audit Trail Event Ledger)   |
|   - 5 Main Entities: customer, driver, hub, shipment, tracking_event    |
+-------------------------------------------------------------------------+
```

---

## 3. Directory Layout
```
l&t project/
├── backend/                              # Spring Boot REST API
│   ├── pom.xml                           # Maven dependencies (Web, Data JPA, MySQL, Validation)
│   └── src/
│       └── main/
│           ├── java/com/logistics/tracking/
│           │   ├── TrackingApplication.java
│           │   ├── config/WebConfig.java          # CORS Configuration (Port 4200)
│           │   ├── controller/                    # REST API Endpoints
│           │   ├── dto/                           # Request/Response Data Transfer Objects
│           │   ├── exception/                     # Global Exception & Business Rule Handlers
│           │   ├── model/                         # JPA Entities (Customer, Driver, Hub, etc.)
│           │   ├── repository/                    # Spring Data JPA Repositories
│           │   └── service/                       # Business Logic & Status Synchronisation
│           └── resources/
│               ├── application.properties         # Server & MySQL Datasource Configuration
│               ├── schema.sql                     # DDL Schema Script
│               └── data.sql                       # Seed Data
├── frontend/                             # Angular 17 Single Page Application
│   ├── angular.json                      # Angular workspace configuration
│   ├── package.json                      # npm dependencies (Angular, Bootstrap 5, RxJS)
│   ├── tsconfig.json                     # TypeScript compiler configuration
│   └── src/
│       ├── index.html                    # App root HTML with Bootstrap & FontAwesome
│       ├── styles.css                    # Modern logistics design theme & timeline styling
│       ├── main.ts                       # Application entrypoint
│       └── app/
│           ├── app.component.ts/.html
│           ├── app.routes.ts             # Route definitions
│           ├── models/                   # TypeScript interfaces
│           ├── services/api.service.ts   # Centralised HttpClient Service
│           └── components/
│               ├── navbar/               # Global Navigation & Quick Track Search
│               ├── dashboard/            # KPI Metrics & Overdue Shipments Alert
│               ├── customer-management/  # Customer Master CRUD
│               ├── driver-management/    # Fleet Driver Master CRUD
│               ├── hub-management/       # Delivery Hub Directory CRUD
│               ├── shipment-management/  # Shipment Creation & Operations Form
│               └── tracking-timeline/    # Milestone Progress Stepper & Event History
├── database/                             # Database SQL Scripts
│   ├── schema.sql                        # MySQL InnoDB DDL
│   └── seed_data.sql                     # Realistic Indian logistics seed dataset
├── postman/                              # API Testing Evidence
│   └── Logistics_Tracking_System.postman_collection.json
├── screenshots/                          # 8 High-Resolution Step-by-Step Evidence Images
│   ├── screenshot1_project_setup.png
│   ├── screenshot2_dashboard.png
│   ├── screenshot3_create_shipment.png
│   ├── screenshot4_list_and_search.png
│   ├── screenshot5_update_record.png
│   ├── screenshot6_delete_and_validation.png
│   ├── screenshot7_postman_api.png
│   └── screenshot8_mysql_database.png
├── PROJECT_REPORT.md                     # Comprehensive Academic Project Report
├── PROJECT_REPORT.html                   # Formatted Printable Report with Embedded Evidence
└── README.md                             # Setup and Execution Instructions
```

---

## 4. Quick Start & Execution Instructions

### Step 1: Database Setup (MySQL)
1. Open MySQL Workbench or MySQL Command Line Client.
2. Execute the schema and seed scripts:
   ```sql
   SOURCE C:/Users/MAANASBHANDARI/OneDrive/Desktop/l&t project/database/schema.sql;
   SOURCE C:/Users/MAANASBHANDARI/OneDrive/Desktop/l&t project/database/seed_data.sql;
   ```
3. Database `logistics_tracking_db` will be initialized with the 5 entities and sample records.

### Step 2: Backend Setup (Spring Boot)
1. Verify database credentials in `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/logistics_tracking_db?createDatabaseIfNotExist=true&useSSL=false
   spring.datasource.username=root
   spring.datasource.password=root
   ```
2. In terminal, navigate to `backend/` and run:
   ```powershell
   cd "backend"
   mvn clean spring-boot:run
   ```
3. The REST API will be active on **`http://localhost:8080/api`**.

### Step 3: Frontend Setup (Angular)
1. In a new terminal, navigate to `frontend/`:
   ```powershell
   cd "frontend"
   npm install
   npm start
   ```
2. Open your browser and navigate to **`http://localhost:4200`**.

---

## 5. REST API Endpoint Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/dashboard/stats` | Operational summary counts, status breakdown & overdue counter |
| **GET** | `/api/customers` | List all registered customers |
| **POST** | `/api/customers` | Register a new customer |
| **PUT** | `/api/customers/{id}` | Update customer details |
| **DELETE** | `/api/customers/{id}` | Delete customer (prohibited if shipments exist) |
| **GET** | `/api/drivers` | List all drivers (supports `?availability=AVAILABLE`) |
| **POST** | `/api/drivers` | Register a new fleet driver |
| **PUT** | `/api/drivers/{id}` | Update driver information or duty status |
| **DELETE** | `/api/drivers/{id}` | Delete driver (prohibited if active shipments exist) |
| **GET** | `/api/hubs` | List all regional delivery hubs |
| **POST** | `/api/hubs` | Add new delivery hub |
| **PUT** | `/api/hubs/{id}` | Update hub information |
| **DELETE** | `/api/hubs/{id}` | Delete hub |
| **GET** | `/api/shipments` | List all shipments |
| **GET** | `/api/shipments/overdue` | Retrieve shipments past expected delivery date |
| **GET** | `/api/shipments/{trackingNumber}/timeline` | Full consignment details + chronological milestones |
| **POST** | `/api/shipments` | Create consignment (auto-creates initial 'CREATED' event) |
| **PUT** | `/api/shipments/{id}` | Update address, driver, expected date, weight |
| **DELETE** | `/api/shipments/{id}` | Delete shipment (**BLOCKED** if tracking history exists) |
| **POST** | `/api/tracking-events` | Append milestone event (**synchronises shipment status**) |
| **PUT** | `/api/tracking-events/{id}` | Correct event milestone (requires explicit remarks) |

---

## 6. Key Business Rules Implemented
1. **Status Synchronisation:** Appending any tracking event automatically updates the parent shipment's current status (e.g. logging `DELIVERED` updates shipment status to `DELIVERED` and marks the driver as `AVAILABLE`).
2. **Audit Integrity (Delete Guard):** Shipments with tracking history cannot be deleted. Any attempt returns HTTP 400 with an explicit explanation.
3. **Date Validation:** Expected delivery date cannot be before the shipment's creation date.
4. **Unique Identifiers:** Enforces unique constraints on `trackingNumber`, `licenceNumber`, `customerCode`, and `hubCode`.
