# EBIZ RestaurantOS

A modern, multi-tenant restaurant POS and cloud management platform designed for independent restaurants and multi-branch chains.

---

## 📑 Complete Engineering Documentation

The repository includes the full technical specifications converted from our internal blueprints:

- 📄 [Product Requirements Document (PRD-001)](./docs/01-PRD-001.md) — Product vision, user personas, release scope, and acceptance criteria.
- 🏗️ [Product Architecture & Blueprint](./docs/02-ARCHITECTURE-BLUEPRINT.md) — Multi-tenant data model, transaction flow, table merge/split rules.
- 🔌 [Backend API Contract (API-003)](./docs/03-API-CONTRACT.md) — REST `/api/v1` routes, DTOs, idempotency, and status machines.
- 🗓️ [8-Week Developer Taskbook](./docs/04-DEVELOPER-TASKBOOK.md) — 40 workdays, 3-developer ownership matrix (D1/D2/D3), and weekly gate criteria.
- 📚 [Documentation Hub](./docs/README.md) — Master documentation index.

---

## 💻 Applications & Modules

- **`apps/admin-web`** — Modern React & Vite frontend containing:
  - 👑 **Super Admin Dashboard**: Multi-tenant metrics, subscriptions, restaurants, branches, orders, users & support.
  - 🏢 **Owner Dashboard**: Branch analytics, table occupancy, sales and cash flow.
  - 🍳 **Kitchen Dashboard (KDS)**: Station queues, order timers, prep/ready status.
  - ⚡ **Live Kitchen Display (KOT)**: Real-time ticket feed wired to the backend API.
  - 📦 **Inventory Dashboard**: Ingredient tracking, threshold warnings, stock movements.
- **`services/api`** — NestJS modular backend with PostgreSQL 17, Prisma 7, and Redis 7.
- **`infra`** — Docker Compose configuration for PostgreSQL and Redis services.

---

## 🚀 One-Command Launch

To start the entire platform (Infrastructure + Backend API + Frontend) in one command:

### Windows PowerShell:
```powershell
.\run.ps1
```
*(or run `npm start` / `npm run dev` from root)*

### Windows Command Prompt / Double Click:
Double click **`run.bat`** or run:
```cmd
run.bat
```

This will automatically:
1. Start PostgreSQL (port 5433) and Redis (port 6379) in Docker.
2. Launch the NestJS backend API on `http://localhost:3000`.
3. Launch the Vite frontend web application on `http://localhost:5173`.
4. Open your browser directly to `http://localhost:5173`.

---

## 🛠️ Manual Step-by-Step Setup Guide
Ensure **Docker Desktop** is running, then run:
```powershell
cd infra
docker-compose up -d
```
*(Postgres runs on port `5433` to prevent Windows conflicts; Redis on `6379`).*

### 2. Run Backend API
```powershell
cd services/api
npm install
npx prisma migrate dev
npm run start:dev
```
Backend API will be live at: **http://localhost:3000**

### 3. Run Admin & Kitchen Web Frontend
```powershell
cd apps/admin-web
npm install
npm run dev
```
Frontend Web App will be live at: **http://localhost:5173**

---

## 🔒 Security & Guidelines
- Never commit database credentials, `.env` files, or production secrets.
- All mutating financial operations require an `Idempotency-Key` header.
- Tenancy is verified server-side; client-provided tenant headers are never trusted.

Copyright &copy; 2026 EBIZ Technology Solutions. All rights reserved.
