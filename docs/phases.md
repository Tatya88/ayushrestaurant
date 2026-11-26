# Phased Roadmap & Release Strategy

**Project**: EBIZ RestaurantOS  
**Document**: `phases.md`  
**Execution Methodology**: Phased Milestone Execution (GSD, BMAD, gstack)

---

## 1. 8-Week Roadmap Overview

```
Week 1: Core Foundation & Security Setup (Auth, Tenant Models, Catalog, POS Shell)
Week 2: Order Lifecycle & Kitchen Tickets (Dine-in, KOT Batches, Table Locks)
Week 3: Billing, Payments & ESC/POS Printing (Multi-tender, Invoices, Thermal Receipts)
Week 4: Stock, Recipes & Inventory Tracking (BOM Deductions, Wastage, Reorder Alerts)
Week 5: Reporting, Tax Exports & SaaS Plan Engine (Daily Till Reconcile, GSTR-1, Org Controls)
Week 6: Offline Resilience & Edge Synchronization (Local SQLite Cache, Conflict Engine)
Week 7: Hardware Drills & Pilot Hardening (LAN Printers, Network Drop Simulations, UAT)
Week 8: Staged Production Rollout (Staff Training, Sai Hotel Pilot Launch, Audit Verification)
```

---

## 2. Phase Breakdown & Gate Criteria

### Phase 1: Core Foundation & Role Isolation (Completed)
- **Status**: Verified in Production Baseline.
- **Key Deliverables**:
  - NestJS modular monolith with Prisma ORM and PostgreSQL 17.
  - Multi-tenant data isolation with `Restaurant`, `Branch`, `User`, `UserBranchMembership`.
  - Secure bcrypt password hashing and Passport JWT authentication (`/api/v1/auth/login`, `/me`).
  - React 19 administrative portal with role-isolated navigation (`PLATFORM_ADMIN`, `ORGANIZATION_OWNER`, `BRANCH_MANAGER`, `CASHIER`, `WAITER`, `KITCHEN_STAFF`).
- **Gate Criteria Met**: All 6 persona test accounts log in and access strictly permitted routes.

### Phase 2: Live Operations & Kitchen Dispatch (Completed)
- **Status**: Verified in Production Baseline.
- **Key Deliverables**:
  - Waiter Table POS with dynamic dining room table maps and item search.
  - Transactional order creation with atomic KOT record emission.
  - Kitchen KDS Kanban dashboard (`/kitchen/dashboard`) and real-time live streaming queue (`/kitchen/live`).
  - Audio alert integration on incoming kitchen tickets.
- **Gate Criteria Met**: Placing a 4-item order in Waiter POS displays instantly on KDS with 0 duplicate tickets.

### Phase 3: Billing POS, Taxes & Multi-Tender Settlement (Completed)
- **Status**: Verified in Production Baseline.
- **Key Deliverables**:
  - Interactive Cashier checkout terminal (`/billing`).
  - Multi-tender payment capture: Cash, UPI, Card, and Custom Split Tender.
  - 5% composite restaurant GST engine (split 2.5% CGST + 2.5% SGST) and optional service charge.
  - Thermal ESC/POS receipt generation (80mm format) with auto-cut commands.
- **Gate Criteria Met**: Settling a ₹1,450 bill via Split (₹1,000 UPI + ₹450 Cash) produces matching ledger rows and releases table.

### Phase 4: Inventory, Stock & Recipes BOM (In Progress)
- **Target Completion**: Week 4 Milestone.
- **Key Deliverables**:
  - Ingredient inventory catalog with unit conversions (kg, g, L, ml, pcs).
  - Recipe Bill of Materials (BOM) linking menu items to raw material consumption.
  - Automatic inventory deduction upon KOT status changing to `PREPARING`.
  - Low-stock threshold alerts on Waiter POS and Kitchen KDS.
- **Gate Criteria**: Ordering 10 plates of Paneer Butter Masala deducts exactly 2 kg paneer and 500 ml cream from branch stock.

### Phase 5: Financial Intelligence & Enterprise Hardening (Next)
- **Target Completion**: Weeks 5–8.
- **Key Deliverables**:
  - Automated day-end till closing and cash drawer discrepancy tracking.
  - GSTR-1 compliant tax output registers and CSV/Excel exports.
  - Offline-resilient edge gateway for continuous operation during ISP blackouts.
  - Aggregator webhook receivers for Swiggy and Zomato order routing.
