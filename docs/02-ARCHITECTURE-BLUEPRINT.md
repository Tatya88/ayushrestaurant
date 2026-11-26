# 02 Product Architecture & Blueprint

**EBIZ / RESTAURANTOS**  
*Complete product, operations and backend blueprint*  
*Discovery specification • Version 2.0 • November 2026*  
*Scope: single outlet &rarr; multi-branch restaurant group &rarr; multi-tenant SaaS. Focus: predictable POS operations, KOT, billing, role isolation, reports, permissions and profitable growth.*

---

## 1. System Architecture

```
   [ Owner / Group Admin ]      [ Branch Manager ]      [ Cashier / Waiter ]
              │                         │                        │
              ▼                         ▼                        ▼
       [ Admin Web ]            [ POS + Captain App ]    [ Kitchen Display ]
              │                         │                        │
              └─────────────────────────┼────────────────────────┘
                                        ▼
                              [ NestJS API + RBAC ]
                                        │
             ┌──────────────────────────┼──────────────────────────┐
             ▼                          ▼                          ▼
   [ PostgreSQL + Prisma ]     [ Redis + Job Queue ]   [ Printer / Payment Adapters ]
```

---

## 2. Executive Decisions

1. **Modular Monolith**: Build one modular monolith in NestJS first; separate into microservices only when operational scale justifies it.
2. **Tenancy Hierarchy**: A subscription tenant (organization) owns one or more branches; an owner sees permitted consolidated reports; staff are strictly branch-scoped.
3. **Immutable Records**: The order, production ticket (KOT), bill, payment and invoice are different immutable business records with controlled state transitions.
4. **Offline Resilience**: Support restaurant deployment across Windows POS and cloud; add offline queue and sync only after online workflows are reliable.
5. **Scoped MVP**: Use a narrow eight-week MVP; advanced AI, marketplace settlement and franchise controls are later phases.

---

## 3. Personas and Role Access

| Role | Can Do | Cannot Do By Default |
| :--- | :--- | :--- |
| **Platform Superadmin** | Manage SaaS tenants, plans, support tools | Read customer payment data without audited support access |
| **Organization Owner** | All authorized branch sales, staff, customers, settings | Access another organization |
| **Branch Manager** | Branch menus, void approvals, reports | See other branches unless assigned |
| **Cashier** | Checkout, settlement, shift opening/closing | Alter tax setup or other users' shifts |
| **Waiter / Captain** | Assign table, save/confirm orders, request bill | Approve own high-value void |
| **Chef / KDS** | Acknowledge, prepare, mark ready, re-fire with reason | Change prices and invoices |
| **Inventory / Purchaser** | BOM, stock movements, orders to suppliers | Void posted payments |
| **Accountant** | Tax exports, reconciliations, invoices | Edit original transaction history |

---

## 4. Product Map: Feature Groups

| Area | Baseline / Essential | Growth / Optional |
| :--- | :--- | :--- |
| **Tenant Onboarding** | Signup, plan, trial, organization, branch setup, device pairing, tax profile | Assisted migration, rollout wizard, white-label |
| **POS + Seating** | Floor plan, table status, dine-in, takeaway, delivery, quick service | Waitlist, reservations, cover count, table time |
| **Ordering** | Draft, modifiers, combos, notes, availability, add-on KOT | Seat-wise orders, course pacing, QR orders |
| **Kitchen** | Routing by station, KOT, prep states, cancellations | Capacity throttling, cook-time forecasting |
| **Billing** | Tax engine, rounding, service fee, discounts, proforma bill | Group invoice, corporate billing, advance deposits |
| **Payments** | Cash, card, UPI, partial/split tenders, refunds | Gateway webhooks, tips, gift cards, wallets |
| **Table Controls** | Move, merge, split, transfer waiter, audit log | Banquet join, multiple active tabs per table |
| **Menu** | Items, categories, size/variant, branch prices, combos | Time windows, ingredient availability, localization |
| **Inventory** | Recipes/BOM, consumption, stocktake, waste, purchase | Forecasting, inter-branch transfers, central kitchen |
| **Customer CRM** | Profiles, consent, feedback, purchase history | Loyalty, tiers, vouchers, campaigns |
| **Reports** | Day close, cash drawer, sales, taxes, KOT time, discounts | Cost/margin, cohort, forecasting |
| **Owner HQ** | All branches, permitted drilldowns, comparisons | Anomaly alerts, franchise royalties |
| **Staff** | Roles, audit trail, cashier shifts, approvals | Attendance, scheduling, incentive accounting |
| **Integrations** | Printer, PDF receipt, export/import, backups | Aggregators, accounting, WhatsApp, third-party API |
| **Reliability** | Retry, idempotency, device health, alerting, backup | Offline-first sync, edge device failover |

---

## 5. Transaction Flow & Edge Cases

```
Select Table / Channel &rarr; Draft Cart + Validation &rarr; Confirm + Lock Price &rarr; Persist Order + KOT Event &rarr; Kitchen Accept / Prep / Ready &rarr; Bill Preview / Split / Merge &rarr; Payment Captured &rarr; Invoice Issued + Table Free
```

- **Order acceptance**: Atomic database transaction freezing item price/tax snapshots, recording audit events, and producing KOT batches.
- **Edge cases**:
  - Two cashiers press confirm simultaneously: Row locking + idempotency key &rarr; exactly one confirmed order.
  - Kitchen printer offline: Persist KOT, retry queue & fallback display; never silently drop tickets.
  - 86'd item after confirmation: Coordinated substitution/void with kitchen acknowledgement.
  - Network timeout after payment: Reconcile by transaction reference before retrying.

---

## 6. Table Merge, Transfer and Split Rules

| Operation | Example | Backend Invariant |
| :--- | :--- | :--- |
| **Transfer** | Move T6 guests to T9 | Keep same order ID and history; update seating session |
| **Merge** | T1 ₹800 + T2 ₹600 &rarr; T1 | Preserve both order IDs + immutable lineage; new combined bill context |
| **Split by Item** | Separate food by person | Line quantity allocations sum exactly to ordered quantity |
| **Split Equally** | ₹1,200 among 3 | Rounding remainder assigned deterministically |
| **Partial Payment** | ₹500 UPI + remainder cash | Tender ledger never exceeds allowed unpaid amount |
| **Unmerge / Undo** | Staff merged wrong table | Allowed only before bill/tender finalization; audit approval required |

---

## 7. Multi-Branch SaaS Data Model

```
               [ SaaS Tenant / Organization ]
                             │
                             ▼
                [ Owner + Central Dashboard ]
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
    [ Branch A ]        [ Branch B ]        [ Branch C ]
         │                   │                   │
         ▼                   ▼                   ▼
  [ Branch Bills ]    [ Group CRM ]       [ Branch Inventory ]
```

- **Isolation Rules**: Authenticate user, derive tenant from trusted server session, enforce composite `tenantId + branchId` checks on all database operations.

---

## 8. Prioritized Release Roadmap

- **P0 – 8-week MVP**: Reliable sale from menu to paid invoice (org/branch/user + menu + tables + orders/KOT + bills + payments + shift close + basic HQ sales).
- **P1 – Next Release**: Operational depth (merge/split, void/refund, advanced reports, modifiers, printer routing, basic inventory).
- **P2 – Growth**: CRM/loyalty, QR reservations, third-party connectors, central kitchen.
- **P3 – Differentiator**: Predictive ordering, food-waste analytics, fraud anomaly, advanced offline sync.

