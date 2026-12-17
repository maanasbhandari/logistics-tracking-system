# Deployment Guide — Logistics Shipment & Delivery Tracking System

This repository is pre-configured for **one-command Docker deployment** as well as **cloud deployment** (Render / Railway / Vercel).

---

## Option A: One-Command Deployment with Docker Compose (Recommended)

This starts **MySQL 8** (auto-seeded with `schema.sql` & `seed_data.sql`), **Spring Boot 3 Backend**, and **Angular 17 Frontend (Nginx)** together.

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Steps
```bash
git clone https://github.com/maanasbhandari/logistics-tracking-system.git
cd logistics-tracking-system
docker compose up --build -d
```

Once containers are healthy:
* **Web Application (Angular + DVZ Analytics):** `http://localhost:4200`
* **Backend REST API:** `http://localhost:8080/api/shipments`
* **MySQL Database:** `localhost:3306` (`logistics_tracking_db`, user `root`, pass `root`)

---

## Option B: Cloud Deployment (Railway / Render + Vercel)

### 1. Deploy MySQL Database (Railway / Aiven / Clever Cloud)
1. Create a free managed MySQL 8 database.
2. Run `database/schema.sql` followed by `database/seed_data.sql` on the database.
3. Copy the JDBC URL, Username, and Password.

### 2. Deploy Spring Boot Backend (`backend/`) on Render or Railway
1. Connect this GitHub repository and either use the included `render.yaml` Blueprint (zero-config Docker + H2 auto-seeded via `DataInitializer`) or create a Web Service with **Root Directory** set to `backend` and **Docker** runtime.
2. For external MySQL instead of H2, set Environment Variables:
   * `PORT`: `8080`
   * `SPRING_DATASOURCE_URL`: `jdbc:mysql://<HOST>:<PORT>/<DB_NAME>?useSSL=true&serverTimezone=UTC`
   * `SPRING_DATASOURCE_USERNAME`: `<YOUR_DB_USER>`
   * `SPRING_DATASOURCE_PASSWORD`: `<YOUR_DB_PASSWORD>`
   * `SPRING_DATASOURCE_DRIVER_CLASS_NAME`: `com.mysql.cj.jdbc.Driver`
   * `SPRING_JPA_DIALECT`: `org.hibernate.dialect.MySQLDialect`
   * `SPRING_SQL_INIT_MODE`: `never`
3. Copy the live backend URL (e.g., `https://logistics-tracking-backend.onrender.com`).

### 3. Deploy Angular Frontend (`frontend/`) on Vercel
> **Standalone Vercel Support:** When deployed on Vercel without a live backend URL, the Angular app automatically runs with a `localStorage`-persisted seed dataset so Dashboard KPIs, CRUD forms, Milestone Tracking, and DVZ Analytics all work with zero backend/database errors.

1. Click **Fork** at the top-right of `https://github.com/maanasbhandari/logistics-tracking-system` (or import your own repo on [Vercel](https://vercel.com/new)).
2. Keep **Root Directory** at repo root (`.`) to use root `vercel.json`, **or** set **Root Directory** to `frontend` to use `frontend/vercel.json`:
   * **Framework Preset:** `Angular`
   * **Build Command:** `npm run build` (when Root Directory is `frontend`)
   * **Output Directory:** `dist/logistics-tracking-frontend/browser`
3. Click **Deploy**!
4. *(Optional)* To connect a live Spring Boot backend on Render, add `<script>window.__API_BASE_URL__ = 'https://your-backend.onrender.com/api';</script>` inside `frontend/src/index.html`.

### 4. Localhost Quick Run (No MySQL Required)
```bash
# Terminal 1: Backend with built-in H2 database
cd backend
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"

# Terminal 2: Angular Frontend
cd frontend
npm install
npm start
```
Open `http://localhost:4200`.

---

## Option C: Running the DVZ Pandas Analytics Script
```bash
pip install pandas matplotlib seaborn numpy
python dvz_analytics/logistics_dvz_analysis.py
```
All 8 visualizations are saved to `dvz_analytics/outputs/`.
