# Local Development & Infrastructure Setup Guide

**Project**: EBIZ RestaurantOS  
**Document**: `setup.md`  
**Prerequisites**: Node.js 20+, Docker & Docker Compose, Git

---

## 1. Quickstart Commands

```bash
# 1. Clone repository
git clone https://github.com/your-org/ebiz-restaurantos.git
cd ebiz-restaurantos

# 2. Boot Local PostgreSQL 17 & Redis 7 Infrastructure
docker compose -f infra/compose.yaml up -d

# 3. Install Root Dependencies
npm install --prefix apps/admin-web
npm install --prefix services/api

# 4. Initialize Database Schema & Seed Data
npm --prefix services/api run prisma:generate
npm --prefix services/api run prisma:migrate
npm --prefix services/api run prisma:seed

# 5. Start Backend API Service (Runs on http://localhost:3000)
npm --prefix services/api run start:dev

# 6. Start Admin & POS Web Application (Runs on http://localhost:5173)
npm --prefix apps/admin-web run dev
```

---

## 2. Infrastructure Configuration

### PostgreSQL Container
- **Port**: `5433` (mapped from standard container 5432 to prevent conflict with local Postgres instances)
- **User**: `ebizdev`
- **Database**: `ebiz_restaurantos`
- **Environment**: Defined in `infra/.env` (`POSTGRES_PASSWORD=<your-postgres-password>`)

### Redis Container
- **Port**: `6379`
- **Persistence**: Append-only file (`--appendonly yes`) enabled for BullMQ ticket persistence.

---

## 3. Seed Accounts & Credentials

The seed script creates the canonical `RestaurantOS Demo Kitchen` hierarchy with cryptographic passphrases stored in the secure handover vault (`backups/owner-credentials-vault.json`):

| Email | Role | Accessible Stations |
| :--- | :--- | :--- |
| `admin.demo@ebiz-restaurantos.internal` | `PLATFORM_ADMIN` | Global Tenants, Outlets, Subscriptions |
| `owner.demo@ebiz-restaurantos.internal` | `ORGANIZATION_OWNER` | Multi-branch analytics, Live Orders, Staff, Settings |
| `manager.demo@ebiz-restaurantos.internal` | `BRANCH_MANAGER` | Branch Floor, Staff Shifts, Tables, POS |
| `cashier.demo@ebiz-restaurantos.internal` | `CASHIER` | Cashier Billing POS (`/billing`), Receipt Printing |
| `waiter.demo@ebiz-restaurantos.internal` | `WAITER` | Table Order POS (`/waiter/orders`), KOT Firing |
| `chef.demo@ebiz-restaurantos.internal` | `KITCHEN_STAFF` | Kitchen KDS Kanban (`/kitchen/dashboard`), Live Stream (`/kitchen/live`) |

---

## 4. Verification & Build Checks

Always verify builds before committing code:
```bash
# Verify Admin Web TypeScript & Vite Bundle
npm --prefix apps/admin-web run build

# Verify Backend NestJS Compilation
npm --prefix services/api run build
```
Both commands must finish with exit code `0`.
