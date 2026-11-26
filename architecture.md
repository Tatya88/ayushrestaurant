# System Architecture & Technical Blueprint

**Project**: EBIZ RestaurantOS  
**Document**: `architecture.md`  
**Pattern**: Modular Monolith Backend + Role-Isolated Single-Page Application (SPA)

---

## 1. High-Level Architectural Diagram

```mermaid
flowchart TD
    subgraph ClientLayer ["Frontend Terminals (React 19 / TypeScript)"]
        A1["Super Admin Console (/super-admin)"]
        A2["Owner Command Center (/owner)"]
        A3["Waiter POS Tablet (/waiter)"]
        A4["Cashier Till (/billing)"]
        A5["Kitchen KDS Screen (/kitchen/live)"]
        A6["Customer Mobile Menu (/menu/:tableId)"]
        A7["Staff Roster & Duty Station (/staff)"]
    end

    subgraph EventBusLayer ["Client Reactive Operations Bus"]
        EB1["ebiz_waiter_call_event (Customer → Waiter)"]
        EB2["ebiz_food_ready_event (Kitchen → Waiter)"]
        EB3["ebiz_tables_updated (Cashier / Waiter / Customer)"]
        EB4["ebiz_kitchen_tickets_updated (Customer / Waiter → Chef)"]
        EB5["Web Audio Synthesizer (587Hz → 880Hz Chime)"]
    end

    subgraph GatewayLayer ["Reverse Proxy & Security"]
        GW["Vite / Nginx Gateway + JWT Validation"]
    end

    subgraph ServiceLayer ["Backend Core (NestJS Modular Monolith)"]
        S1["AuthModule (JWT, Passport, RolesGuard)"]
        S2["OrdersModule (Order Machine, Version Lock)"]
        S3["KitchenModule (KOT Outbox, Station Routing)"]
        S4["BillingModule (Tax Engine, Split Tenders)"]
        S5["DiningTablesModule (Floor Seating State)"]
        S6["MenuModule (Catalog, Modifier Sets)"]
        S7["SalesReportsModule (Aggregation Engine)"]
    end 

    subgraph DataLayer ["Persistence & Async Infrastructure"]
        DB[("PostgreSQL 17 (Prisma ORM)")]
        RD[("Redis 7 (Cache & BullMQ Job Queue)")]
        PRN["Hardware Adapter (ESC/POS 80mm Printer)"]
    end

    ClientLayer -->|HTTPS / REST / WebSocket| GW
    GW --> ServiceLayer
    ServiceLayer --> DB
    ServiceLayer --> RD
    ServiceLayer --> PRN
```

---

## 2. Monorepo Structure

```
ebiz-restaurantos/
├── apps/
│   └── admin-web/            # React 19 + TypeScript + Vite SPA
│       ├── src/
│       │   ├── pages/        # Modular page suite (Login, SuperAdmin, Owner, Waiter, KDS, etc.)
│       │   ├── components/   # Layout, Sidebar, Topbar, ProtectedRoute, PageHeader
│       │   ├── context/      # AuthContext, Session State
│       │   ├── config/       # Role-based navigation matrices
│       │   └── services/     # Typed API clients (Axios)
├── services/
│   └── api/                  # NestJS Core Backend Service
│       ├── src/
│       │   ├── auth/         # JWT strategies, guards, RBAC decorators
│       │   ├── billing/      # Invoice, discount & payment endpoints
│       │   ├── dining-tables/# Seating session and table occupancy
│       │   ├── kitchen/      # KOT dispatching and status lifecycle
│       │   ├── menu/         # Categories, items, price overrides
│       │   ├── orders/       # Order creation, item lines, versioning
│       │   ├── sales-reports/# Daily, weekly, monthly aggregations
│       │   └── prisma/       # PrismaService singleton
│       └── prisma/
│           ├── schema.prisma # PostgreSQL data schema & indexes
│           └── seed.ts       # Deterministic demo database seeder
└── infra/
    ├── compose.yaml          # Local PostgreSQL & Redis containers
    └── .env                  # Environment configuration
```

---

## 3. Core Architectural Principles

### 3.1 Modular Monolith Over Premature Microservices
The backend runs as a single NestJS application partitioned into high-cohesion, low-coupling Nest modules (`OrdersModule`, `KitchenModule`, `BillingModule`). This avoids distributed transaction failures, network serialization overhead, and multi-service deployment friction during initial scaling.

### 3.2 Tenant Isolation Model
Multi-tenancy is structured hierarchically:
- **Tenant (`Restaurant`)**: High-level organization entity (e.g., *Sai Hotel Group*).
- **Branch (`Branch`)**: Physical restaurant outlet (e.g., *Pune FC Road*, *Mumbai Bandra*).
- **User Branch Membership (`UserBranchMembership`)**: Many-to-many relationship linking users to branches with station roles (`WAITER`, `CASHIER`, `BRANCH_MANAGER`, `KITCHEN_STAFF`).
Requests carry tenant context within the validated JWT token; client-supplied tenant headers are strictly disregarded.

### 3.3 Transactional State Machine & Immutability
- **Orders**: Cannot be rewritten silently. Incremental additions produce appended line items with sequential version increments (`version`).
- **KOT Tickets**: Firing items creates an immutable `KitchenTicket` record. When additional items are added to an active table, a new incremental ticket is dispatched to the kitchen rather than editing previously dispatched tickets.
- **Invoices**: Settle into an immutable `PAID` state. Corrective actions require authorized credit notes or void audit trails.


### 3.4 Station Incident Reporting & Support Context
- **Incident Escalation Model**: All staff terminals (`WAITER`, `CASHIER`, `KITCHEN_STAFF`, `BRANCH_MANAGER`) connect to a unified terminal support line powered by `SupportContext`.
- **Tri-Level Incident Prioritization**:
  - `NORMAL`: Operational queries, menu clarifications, minor ledger discrepancies.
  - `URGENT`: Handheld EDC terminal bluetooth disconnection, slow 86'd item sync, table seating conflicts.
  - `CRITICAL`: 80mm thermal receipt printer jam during peak rush, billing network freeze, kitchen bump bar lockout.
- **Central Diagnostic Inbox**: Restaurant Owners and Platform Admins review incoming station incidents in a dedicated two-pane diagnostics center with one-click status transitions (`OPEN` → `IN_PROGRESS` → `RESOLVED`) and real-time response messaging.

### 3.5 Inventory Movement Audit Ledger & Stock Control
- **Full CRUD Capabilities**: Restaurant Owners, Branch Managers, and Kitchen Staff possess complete Create, Read, Update, and Delete permissions over raw materials and store stock.
- **Dual Quick Adjustment Channels**:
  - `+Stock (Intake)`: Records vendor delivery receipts, increments on-hand stock, and appends an `IN` ledger entry.
  - `-Waste (Spoilage)`: Records burnt, expired, or spilled goods, decrements on-hand stock, and appends an `OUT` ledger entry with reason notes.
- **Automated Purchase Order Generation**: Instantly scans low-stock and out-of-stock raw materials below their minimum thresholds and formats a consolidated vendor purchase order.
