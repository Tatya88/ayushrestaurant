# Product Requirements Document (PRD)

**Project**: EBIZ RestaurantOS  
**Document**: `prd.md`  
**Version**: 2.1 (Production Baseline)  
**Target Market**: Independent dining establishments, quick-service restaurants (QSR), bars, and multi-outlet hotel dining groups in India & South Asia.

---

## 1. Executive Summary & Vision

EBIZ RestaurantOS is a multi-tenant, cloud-and-edge restaurant operating system designed to replace fragmented POS, KDS, inventory, and billing tools. It provides deterministic table order synchronization, real-time Kitchen Order Ticket (KOT) routing, multi-tender payment reconciliation (UPI, Cash, Card, Split), and consolidated multi-branch financial accounting.

### Core Business Objectives
- **Zero-Loss Table Turnover**: Prevent order loss, duplicate kitchen tickets, or unbilled tables during peak service hours.
- **Strict Role Isolation**: Guarantee that staff (Waiters, Chefs, Cashiers, Managers) access only the tools and data required for their station, while Organization Owners and Platform Superadmins retain global oversight.
- **Tax & Regulatory Compliance**: Provide automated CGST/SGST composite restaurant tax calculations, GSTR-1 compliant sales registers, and continuous audit trails.

---

## 2. Target Personas & Access Hierarchy

| Persona | Primary Interface | Core Responsibilities | Security Boundaries |
| :--- | :--- | :--- | :--- |
| **Platform Admin** | Super Admin Portal (`/super-admin/dashboard`) | Provision tenant restaurants, manage global subscriptions, monitor node health. | Strictly prohibited from viewing guest PII or accessing tenant cash registers without an audited support authorization. |
| **Organization Owner** | Owner Command Center (`/owner/dashboard`) | Multi-branch analytics, gross revenue consolidation, tax profile configuration, managerial staff assignments. | Limited strictly to branches owned by their organization. Cannot cross-read other tenant groups. |
| **Branch Manager** | Branch Dashboard (`/owner/dashboard`, `/staff`, `/reports`) | Floor operations, table status, shift allocations, void approvals, daily till reconciliation. | Restricted to their assigned branch outlet. |
| **Cashier** | Billing POS (`/billing`) | Invoice generation, discount application (0–15%), tender capture (Cash, UPI, Card, Split), thermal printing. | Cannot alter finalized bills or modify system-wide tax rules. |
| **Waiter / Captain** | Table POS (`/waiter/orders`) | Guest seating, floor plan navigation, order draft, KOT firing, course additions, bill request. | Cannot settle bills, void paid orders, or access financial ledgers. |
| **Kitchen Staff / Chef** | Kitchen KDS & Live Stream (`/kitchen/dashboard`, `/kitchen/live`) | Order item preparation, ticket lifecycle advancement (`New` &rarr; `Preparing` &rarr; `Ready` &rarr; `Served`), station alerts. | Zero access to payment systems, pricing, or customer data. |

---

## 3. Product Scope by Milestone

### P0: Production Pilot Baseline (Active)
- Database-backed multi-tenant JWT authentication with bcrypt password hashing (`/api/v1/auth/login`, `/me`, `/refresh`, `/logout`).
- Terminal Support & Help Desk (`/support`) for all station roles with emergency hotline and central Owner/Admin Support Inbox.
- Raw Stock & Store Inventory Full CRUD (`/inventory`) with Add/Edit/Delete, Quick Restock intake, Quick Spoilage wastage logging, and PO generation.
- Waiter Table POS with floor plan, live seating duration counter, cover counts, 86'd stockout protection, and menu item ordering.
- Live KOT dispatch engine with kitchen Kanban board, progressive SLA timers (<10m, 10-20m, >20m breached alert), and 86'd item controls.
- Cashier POS supporting Shift Opening/Closing Float Drawer Reconciliation, Equal Split payments, discount rules, GST calculations, and ESC/POS thermal invoice printing.
- Consolidated multi-branch analytics with daily sales, customer count, and average order value (AOV) tracking.

### P1: Operational Expansion
- Split/merge table sessions with lineage tracking.
- Recipe bill of materials (BOM) automatic stock deductions.
- Direct dynamic UPI integration with payment status callbacks.
- Supplier purchase orders and goods received notes (GRN).

### P2: Enterprise & Growth
- Offline-first SQLite local agent sync with conflict resolution.
- QR customer self-ordering and digital tab tracking.
- Swiggy / Zomato direct aggregator menu & order ingestion.

---

## 4. Key Performance Indicators (KPIs)

- **Order-to-KOT Latency**: < 250 ms from Captain click to Kitchen KDS appearance.
- **POS Checkout Duration**: < 15 seconds to settle and print a receipt.
- **Audit Consistency**: 100% reconciliation between payment ledger items and issued tax invoices.
- **Zero Silent Failures**: All network or printer faults must trigger visible operator alerts and auto-retry queues.
 