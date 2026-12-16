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
1. Connect this GitHub repository and set **Root Directory** to `backend`.
2. Choose **Docker** runtime (uses `backend/Dockerfile` automatically).
3. Set Environment Variables:
   * `PORT`: `8080`
   * `SPRING_DATASOURCE_URL`: `jdbc:mysql://<HOST>:<PORT>/<DB_NAME>?useSSL=true&serverTimezone=UTC`
   * `SPRING_DATASOURCE_USERNAME`: `<YOUR_DB_USER>`
   * `SPRING_DATASOURCE_PASSWORD`: `<YOUR_DB_PASSWORD>`
4. Copy the live backend URL (e.g., `https://logistics-api.onrender.com`).

### 3. Deploy Angular Frontend (`frontend/`) on Vercel or Netlify
1. Connect this GitHub repository and set **Root Directory** to `frontend`.
2. Build Command: `npm run build`
3. Output Directory: `dist/logistics-tracking-frontend/browser`
4. In `frontend/src/index.html`, add `<script>window.__API_BASE_URL__ = 'https://logistics-api.onrender.com/api';</script>` before `</head>`, or configure a Vercel rewrite from `/api/:path*` to `https://logistics-api.onrender.com/api/:path*`.

---

## Option C: Running the DVZ Pandas Analytics Script
```bash
pip install pandas matplotlib seaborn numpy
python dvz_analytics/logistics_dvz_analysis.py
```
All 8 visualizations are saved to `dvz_analytics/outputs/`.
