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

### 3. Deploy Angular Frontend (`frontend/`) on Vercel
> **Important for Teammates/Collaborators:** Vercel does not allow importing someone else's personal GitHub repository directly even if you are a Collaborator. Either **Fork** this repository to your own GitHub account first, or have the repo owner import it on Vercel.

1. Click **Fork** at the top-right of `https://github.com/maanasbhandari/logistics-tracking-system` (to copy it to your own GitHub account).
2. On [Vercel](https://vercel.com/new), import **your forked repository**.
3. Set **Root Directory** to `frontend` (click **Edit** next to Root Directory and select `frontend`).
4. **Framework Preset:** `Angular`
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist/logistics-tracking-frontend/browser`
7. Click **Deploy**! (`frontend/vercel.json` is already included so Angular routing works without 404 errors.)
8. *(Optional)* To connect a live Spring Boot backend on Render, add `<script>window.__API_BASE_URL__ = 'https://your-backend.onrender.com/api';</script>` inside `frontend/src/index.html`.

---

## Option C: Running the DVZ Pandas Analytics Script
```bash
pip install pandas matplotlib seaborn numpy
python dvz_analytics/logistics_dvz_analysis.py
```
All 8 visualizations are saved to `dvz_analytics/outputs/`.
