# Logistics Shipment and Delivery Tracking System
**Domain:** Logistics / Transportation

---

## 1. Student and Project Details

| Field | Student to complete |
| :--- | :--- |
| **Group / Team / Batch Name** | **ALEPH(4)** |
| **Team Members & Register Numbers (USN)** | 1. **GAGAN PERVAJE** (`1BM25AD015`)<br>2. **NAYAN SARDA** (`1BM25AD034`)<br>3. **BODDEPALLI SAI SUDARSHAN** (`1BM25AD010`)<br>4. **MAANAS BHANDARI** (`1BM25AD030`) |
| **Project Title** | 11. Logistics Shipment and Delivery Tracking System |
| **Course / Lab / Batch** | Full Stack Web Development Laboratory (Angular + Spring Boot + MySQL) |
| **Submission Date** | 26-11-2026 |

---

## 2. Problem Statement and Proposed Solution

### Problem Statement
Logistics coordinators and dispatchers frequently struggle with spreadsheet-based consignment tracking. Spreadsheets lack validation, real-time status synchronization, and relational integrity. In high-volume operations, coordinators cannot quickly identify delayed or overdue consignments, drivers' real-time assignments are obscured, and providing accurate milestone updates to customers is difficult and error-prone.

### Proposed Solution
Develop a responsive **Logistics Shipment and Delivery Tracking System** to manage master directories (Customers, Drivers, Delivery Hubs) and operational transactions (Shipment Creation, Driver Assignment, and Milestone Event Recording). 

* **Core Objectives:**
  * Provide operational shipment tracking with full chronological milestone event history.
  * Deliver real-time status reporting with an **Overdue Delivery Dashboard** that flags consignments exceeding their expected delivery timestamp.
  * Synchronise shipment status automatically whenever a tracking milestone is recorded.
  * Preserve audit integrity by enforcing business rules (such as prohibiting deletion of shipments that already have recorded milestone history).
* **Project Scope:**
  * Exactly **five main persistent entities** (Customer, Driver, Hub, Shipment, TrackingEvent). Destination address fields are stored directly on the `Shipment` entity to avoid unnecessary entity proliferation.
  * Excluded features as per guidelines: GPS live tracking, route optimisation algorithms, customer SMS gateways, and complex security/RBAC.
* **Target Users:**
  * Dispatch coordinators, regional hub operators, fleet delivery supervisors, and customer service executives.
* **Core Modules:**
  1. *Customer and Driver Master Management*
  2. *Delivery Hub Directory and Shipment Registration*
  3. *Driver / Hub Assignment Module*
  4. *Shipment Status Event Milestone Recorder*
  5. *Delayed & Delivered Operational Dashboard*
* **Expected Outcome:**
  * A working Angular application communicating via HTTP REST APIs with a Spring Boot backend, persisting normalized relational data in MySQL InnoDB tables with foreign key constraints.

---

## 3. Webpage Design and Frontend Implementation

| Angular / UI Area | Required Implementation and Explanation |
| :--- | :--- |
| **Dashboard** | Displays summary KPI cards (Total Consignments, In-Transit, Delivered, Overdue/Delayed). Features a dedicated **Overdue Shipments Banner & Table** that highlights consignments exceeding expected delivery dates. |
| **Master Data Pages** | Dedicated views for **Customers**, **Drivers**, and **Delivery Hubs**. Provides instant client-side search filtering, modal forms for adding/editing records, and safe delete actions protected by dependency checks. |
| **Transaction Pages** | **Shipment Registration & Operations Page** allows staff to create consignments with Customer, Origin Hub, and Driver dropdowns. The **Tracking Timeline Page** renders a visual 5-stage progress stepper and chronological event history. |
| **Angular Components** | Modern standalone components (`NavbarComponent`, `DashboardComponent`, `ShipmentManagementComponent`, `TrackingTimelineComponent`, `CustomerManagementComponent`, `DriverManagementComponent`, `HubManagementComponent`). |
| **Angular Services** | Centralised `ApiService` wrapping Angular `HttpClient`. Exposes strongly-typed Observable methods for GET, POST, PUT, and DELETE operations with centralized error handling via RxJS `catchError`. |
| **Forms & Validation** | Applied required field validation, date validation (expected delivery date cannot precede creation date), positive cargo weight constraints, email formatting, and unique identifier validation. |
| **Styling & Navigation** | Clean modern CSS with Bootstrap 5 and FontAwesome 6 icons. Angular Router manages route navigation and parameter routing (`/tracking/:trackingNumber`). |

---

## 4. Entities, Tables and CRUD Operations

### Persistent Entities Specification (Exactly 5 Entities)

| Entity / Table | Fields (PK/FK shown) | Purpose & Relationship |
| :--- | :--- | :--- |
| **Customer** | `customerId` (PK), `customerCode`, `name`, `phone`, `email`, `customerType` | Represents shippers. A customer can create many shipments (1-to-Many with Shipment). |
| **Driver** | `driverId` (PK), `driverCode`, `fullName`, `phone`, `licenceNumber`, `availabilityStatus` | Fleet drivers. A driver can be assigned to multiple shipments over time (1-to-Many with Shipment). |
| **Hub** | `hubId` (PK), `hubCode`, `hubName`, `city`, `address`, `contactNumber` | Sorting and delivery facilities. A hub handles incoming and outgoing shipments (1-to-Many). |
| **Shipment** | `shipmentId` (PK), `trackingNumber`, `customerId` (FK), `driverId` (FK nullable), `originHubId` (FK), `destinationAddress`, `destinationCity`, `createdDate`, `expectedDeliveryDate`, `shipmentStatus`, `weight` | Core consignment transaction. Destination address is stored directly on the shipment. Belongs to one Customer, has an Origin Hub and an optional assigned Driver. |
| **TrackingEvent** | `eventId` (PK), `shipmentId` (FK), `eventDateTime`, `eventStatus`, `hubId` (FK nullable), `remarks`, `updatedBy` | Append-only milestone history. One shipment has many tracking events (1-to-Many with TrackingEvent). |

### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    CUSTOMER ||--o{ SHIPMENT : "places (1:M)"
    DRIVER ||--o{ SHIPMENT : "assigned_to (1:M)"
    HUB ||--o{ SHIPMENT : "originates_from (1:M)"
    HUB ||--o{ TRACKING_EVENT : "reports_at (1:M)"
    SHIPMENT ||--o{ TRACKING_EVENT : "has_history (1:M)"

    CUSTOMER {
        bigint customer_id PK
        varchar customer_code UK
        varchar name
        varchar phone
        varchar email
        varchar customer_type
    }

    DRIVER {
        bigint driver_id PK
        varchar driver_code UK
        varchar full_name
        varchar phone
        varchar licence_number UK
        varchar availability_status
    }

    HUB {
        bigint hub_id PK
        varchar hub_code UK
        varchar hub_name
        varchar city
        varchar address
        varchar contact_number
    }

    SHIPMENT {
        bigint shipment_id PK
        varchar tracking_number UK
        bigint customer_id FK
        bigint driver_id FK
        bigint origin_hub_id FK
        varchar destination_address
        varchar destination_city
        datetime created_date
        datetime expected_delivery_date
        varchar shipment_status
        decimal weight
    }

    TRACKING_EVENT {
        bigint event_id PK
        bigint shipment_id FK
        datetime event_date_time
        varchar event_status
        bigint hub_id FK
        varchar remarks
        varchar updated_by
    }
```

### CRUD & Business Rules Implemented
1. **Status Synchronisation:** Appending a `TrackingEvent` automatically synchronizes the parent `Shipment`'s status (e.g. logging `DELIVERED` updates the shipment to `DELIVERED` and marks the assigned driver as `AVAILABLE`).
2. **Audit Deletion Guard:** Shipments that have recorded tracking history (>1 milestone event or beyond `CREATED`) cannot be deleted. Any attempt returns HTTP 400 Bad Request with an explicit explanation.
3. **Append-Only Milestones:** Historical milestone events cannot be deleted; corrections are permitted only through explicit updates with explanatory remarks.

---

## 5. Frontend, Backend, Database and Connectivity

```
[ Angular 17 UI ] <--- JSON / HTTP ---> [ Spring Boot REST API ] <--- JDBC ---> [ MySQL 8 InnoDB ]
  - Components                             - Controllers                          - customer
  - Angular Router                         - Service Layer (Rules)                - driver
  - HttpClient Services                    - Repositories (JPA)                   - hub
  - Bootstrap 5 Theme                      - Global Exception Handler             - shipment
                                                                                  - tracking_event
```

### REST API Endpoints Summary

| Method | Endpoint Path | Request Payload / Params | Response | Description |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/dashboard/stats` | None | `DashboardStatsDTO` | Returns KPI counters and status counts. |
| **GET** | `/api/customers` | None | `List<Customer>` | Fetches all registered customer profiles. |
| **POST** | `/api/customers` | `Customer` JSON | `201 Created` | Registers a new customer. |
| **PUT** | `/api/customers/{id}` | `Customer` JSON | `200 OK` | Updates existing customer details. |
| **DELETE** | `/api/customers/{id}` | Path variable | `200 OK` / `400 Bad Request` | Deletes customer (blocked if shipments exist). |
| **GET** | `/api/drivers` | Optional `?availability` | `List<Driver>` | Lists fleet drivers. |
| **POST** | `/api/drivers` | `Driver` JSON | `201 Created` | Registers a driver. |
| **PUT** | `/api/drivers/{id}` | `Driver` JSON | `200 OK` | Updates driver profile or duty status. |
| **DELETE** | `/api/drivers/{id}` | Path variable | `200 OK` / `400 Bad Request` | Deletes driver (blocked if active consignments). |
| **GET** | `/api/hubs` | None | `List<Hub>` | Lists delivery hubs. |
| **POST** | `/api/hubs` | `Hub` JSON | `201 Created` | Registers a new hub. |
| **GET** | `/api/shipments` | None | `List<Shipment>` | Lists all shipments. |
| **GET** | `/api/shipments/overdue` | None | `List<Shipment>` | Fetches consignments past expected delivery date. |
| **GET** | `/api/shipments/{trk}/timeline` | Tracking Number | `ShipmentTimelineDTO` | Returns shipment details + milestone history. |
| **POST** | `/api/shipments` | `ShipmentRequestDTO` | `201 Created` | Creates consignment & initial `CREATED` event. |
| **PUT** | `/api/shipments/{id}` | `ShipmentRequestDTO` | `200 OK` | Updates consignment address, driver, or ETA. |
| **DELETE** | `/api/shipments/{id}` | Path variable | `200 OK` / `400 Bad Request` | Deletes shipment (guarded by history check). |
| **POST** | `/api/tracking-events` | `TrackingEventRequestDTO` | `201 Created` | Appends milestone and updates shipment status. |
| **PUT** | `/api/tracking-events/{id}` | Remarks JSON | `200 OK` | Updates milestone event remarks. |

---

## 6. Back-end Server Implementation

* **Framework:** Spring Boot 3.2.5 running on Java 17.
* **Architecture:** Three-tiered architecture:
  1. **Controller Layer:** `@RestController` classes exposing REST endpoints, consuming and producing `application/json`.
  2. **Service Layer:** Annotated with `@Service` and `@Transactional`. Enforces domain rules, checks date consistency, handles status synchronization, and raises `BusinessRuleException` or `ResourceNotFoundException`.
  3. **Repository Layer:** Extends `JpaRepository<T, ID>` with custom JPQL queries (`findOverdueShipments`, `countOverdueShipments`).
* **Database Persistence:** Real MySQL database running on `localhost:3306`, configured via `spring.datasource.*` in `application.properties`. Hibernate maps entity classes to InnoDB tables with foreign key cascades and check constraints.

---

## 7. Screenshots: Step-by-Step Evidence

### Screenshot 1 – Project Setup
*Shows Angular and Spring Boot project structure, key folders, `pom.xml`, `package.json`, and terminal server execution.*

![Screenshot 1 - Project Setup](screenshots/screenshot1_project_setup.png)

---

### Screenshot 2 – Home / Dashboard
*Shows the main operations dashboard, KPI summary counters, secondary master metrics, overdue shipments alert, and recent shipments.*

![Screenshot 2 - Dashboard](screenshots/screenshot2_dashboard.png)

---

### Screenshot 3 – Create Operation
*Shows valid shipment creation form with Customer, Hub, and Driver assignment, and auto-generated tracking barcode `TRK-2026-9999`.*

![Screenshot 3 - Create Shipment](screenshots/screenshot3_create_shipment.png)

---

### Screenshot 4 – Read / List & Tracking Timeline
*Shows shipment list with status filtering, and the detailed Tracking Timeline page (`/tracking/TRK-2026-9001`) with visual milestone stepper.*

![Screenshot 4 - Read List & Timeline](screenshots/screenshot4_list_and_search.png)

---

### Screenshot 5 – Update Operation
*Shows editing an existing consignment record (`TRK-2026-9002`), modifying destination address and driver assignment, and persisting changes.*

![Screenshot 5 - Update Record](screenshots/screenshot5_update_record.png)

---

### Screenshot 6 – Delete / Status & Business Rule Validation
*Shows rejection of deletion attempt on `TRK-2026-9001` due to existing milestone history, alongside permitted deletion of draft record.*

![Screenshot 6 - Delete & Validation](screenshots/screenshot6_delete_and_validation.png)

---

### Screenshot 7 – API / Backend (Postman Evidence)
*Shows Postman collection executing `GET /api/shipments/{trk}/timeline` (200 OK) and negative test rejecting duplicate tracking number (400 Bad Request).*

![Screenshot 7 - Postman API](screenshots/screenshot7_postman_api.png)

---

### Screenshot 8 – Database Persistence (MySQL Evidence)
*Shows MySQL Workbench schema inspection for `logistics_tracking_db`, query execution against `shipment` table, and foreign key evidence.*

![Screenshot 8 - MySQL Database](screenshots/screenshot8_mysql_database.png)

---

## 8. Source Code and GitHub Link

* **Local Repository Folder:** `C:\Users\MAANASBHANDARI\OneDrive\Desktop\l&t project`
* **GitHub Repository URL:** `https://github.com/maanasbhandari/logistics-tracking-system` *(Ready for push)*
* **Included Files:**
  * Complete Angular frontend source code (`package.json`, `angular.json`, `src/app/...`)
  * Complete Spring Boot backend source code (`pom.xml`, `application.properties`, Java source files)
  * MySQL DDL and sample data scripts (`database/schema.sql`, `database/seed_data.sql`)
  * Ready-to-import Postman collection (`postman/Logistics_Tracking_System.postman_collection.json`)
  * Setup instructions in `README.md`

---

## 9. Testing and Results

### Project-Specific Test Scenarios Executed

1. **Scenario 1 - Create customer, driver, and hub; register a shipment:**
   * Customer `Apex Electronics Pvt Ltd`, Driver `Ramesh Kumar`, and Hub `Bengaluru Central Sorting Hub` were verified. Registered consignment `TRK-2026-9001` with weight `45.50 kg`. Successfully created and initial `CREATED` tracking milestone generated.
2. **Scenario 2 - Assign a driver and record pickup / in-transit / delivered events:**
   * Assigned Driver `Ramesh Kumar` to `TRK-2026-9001`. Sequentially logged `PICKED_UP`, `IN_TRANSIT`, `ARRIVED_AT_HUB`, `OUT_FOR_DELIVERY`, and `DELIVERED`. Shipment's `shipmentStatus` automatically synchronized to `DELIVERED`. Driver availability updated to `AVAILABLE`.
3. **Scenario 3 - Search using tracking number and verify timeline order:**
   * Searched `TRK-2026-9001` in quick track search bar. Navigated to `/tracking/TRK-2026-9001`. Verified all 6 events displayed in chronological order with visual milestone progress stepper completed.
4. **Scenario 4 - Attempt duplicate tracking number and invalid expected date:**
   * Submitted duplicate `TRK-2026-9001` via POST. Server rejected with HTTP 400: *"Tracking number already exists: TRK-2026-9001"*. Submitted expected delivery date `2020-01-01` (prior to creation date). Server rejected with HTTP 400: *"Expected delivery date cannot be before created date"*.
5. **Scenario 5 - Verify overdue shipment dashboard using a past expected date:**
   * Shipment `TRK-2026-9004` had expected delivery date `2026-11-22` (past due). Dashboard detected the overdue condition, displayed `1` in the Overdue KPI card, and highlighted the consignment in the Overdue Shipments alert table.

### Test Execution Matrix

| Test Case | Steps / Input | Expected Result | Actual Result |
| :--- | :--- | :--- | :---: |
| **Create / Read** | Create consignment via Angular form or POST API and load list/timeline. | Record persists in MySQL and is displayed in UI table and timeline. | **Pass** |
| **Update** | Modify destination address and driver assignment for `TRK-2026-9002`. | Updated values persist in MySQL and reflect across page refreshes. | **Pass** |
| **Delete / Status** | Attempt delete on active shipment `TRK-2026-9001` with tracking history. | Operation rejected with HTTP 400; audit history preserved; draft record deletion allowed. | **Pass** |
| **Invalid Input** | Submit empty required fields or negative weight via form/API. | Validation error returned; no invalid row inserted in database. | **Pass** |
| **Business Rule** | Append `DELIVERED` tracking event to in-transit shipment. | Shipment status synchronized to `DELIVERED`; assigned driver freed up. | **Pass** |

---

## 10. Final Submission Checklist

- [x] **Problems, objective, target users, scope, and workflow are thoroughly explained.**
- [x] **Angular UI uses components, routing, reactive forms, and HttpClient services.**
- [x] **Spring Boot backend uses controller, service, and repository layers.**
- [x] **MySQL schema, PK/FK relationships, and ER diagram are included.**
- [x] **Full CRUD is implemented for the 5 entities, with documented status and deletion rules.**
- [x] **REST APIs are tested using Postman and integrated with the Angular frontend.**
- [x] **All 8 required step-by-step screenshots are included and documented.**
