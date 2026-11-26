# 04 Developer Taskbook: 8-Week Roadmap

**EBIZ RESTAURANTOS**  
*Two-Month Detailed Developer Taskbook*  
*8 weeks • 40 workdays • 3 developers • 120 assigned implementation tasks*  
*Version 2.1 \| Full daily work instructions, concrete examples, handoff rules, acceptance tests, role isolation and pilot checkpoints.*

---

## 1. Project Objective & Team Ownership

Deliver a controlled restaurant POS pilot: Windows POS, menu and order entry, tables/KOT, payments and receipts, basic inventory and owner reporting, tenant onboarding, plan controls, and a single-device offline workflow.

| Developer | Role & Fixed Ownership | Focus Technologies |
| :--- | :--- | :--- |
| **Developer 1 (D1)** | Frontend / Desktop Lead | React + TypeScript + Electron + local SQLite + receipt printing |
| **Developer 2 (D2)** | Backend / Data Lead | NestJS + TypeScript + PostgreSQL + authentication + financial ledger + sync |
| **Developer 3 (D3)** | Admin / Kitchen / QA Lead | React owner admin + kitchen board + inventory UI + staging + UAT + documentation |

---

## 2. Daily Routine & Completion Standard

- **09:30–09:45**: Daily standup (what shipped yesterday, blocker, today’s dependency).
- **09:45–10:00**: Review API contract, sample fixtures, impacted modules and test accounts.
- **10:00–13:00**: Independent implementation.
- **14:00–16:30**: Integration and testing.
- **16:30–17:30**: Code review / staging demonstration.
- **Friday Gate**: Feature freeze by midday, run end-to-end demo, reconcile financial numbers, and reprioritize blocked work.

---

## 3. 8-Week Milestone Schedule

```
Week 1: Foundation and contracts (Auth, tenancy, catalog, POS shell, NestJS monorepo)
Week 2: Ordering and table workflows (Draft, confirm, KOT batches, table transfer/merge)
Week 3: Payments, receipts and printing (Split tenders, idempotent payments, thermal print)
Week 4: Inventory and purchasing (Ingredients, recipes BOM, stock movements, ledger)
Week 5: Reports, admin and subscription (Owner KPIs, tax summaries, plan enforcement)
Week 6: Offline MVP and sync (Local SQLite queue, sync protocol, reconnect recovery)
Week 7: Security, pilot hardening and deployment (Penetration tests, hardware drills, UAT)
Week 8: Release stabilization and controlled launch (Bug freeze, staff training, v1.0 pilot)
```

---

## 4. Weekly Deliverables & Gate Criteria

### Week 1: Foundation and Contracts
- **Gate**: Auth works for two separate restaurants; product catalog can be managed and added to a draft cart.
- **D1**: Repository setup, design tokens, POS React shell, login screen, catalog search, cart model.
- **D2**: NestJS monorepo, PostgreSQL Prisma migrations, Docker Compose, JWT roles, Menu CRUD.
- **D3**: Admin React shell, tenant selector, shared components, kitchen shell, test fixtures.

### Week 2: Ordering and Table Workflows
- **Gate**: A dine-in order moves from POS to kitchen without duplicate tickets; table status is correct.
- **D1**: Dine-in vs takeaway flows, order creation, edit/void with manager PIN, table transfer UI.
- **D2**: Order state machine, item pricing snapshot, KOT generation outbox, concurrency locks.
- **D3**: Table layout admin, KDS live order queue, KOT print preview template, status transitions.

### Week 3: Payments, Receipts and Printing
- **Gate**: Paid invoice and thermal receipt match test calculations, with no duplicate payment.
- **D1**: Split payment modal (Cash, UPI, Card), daily register open/close cash denomination UI.
- **D2**: Payments ledger schema, settlement endpoint, invoice sequences, cash reconciliation APIs.
- **D3**: 58mm/80mm ESC/POS thermal receipt templates, USB/LAN printer adapter, printer error tests.

### Week 4: Inventory and Purchasing
- **Gate**: Every configured stock movement is auditable and reconciles to the expected balance.
- **D1**: Stock alerts on POS, auto-disable 86'd items, inventory return forms.
- **D2**: Recipe/BOM mappings, stock reserve/consume on order events, atomic transaction ledger.
- **D3**: Inventory management UI, low-stock threshold dashboard, supplier goods receipt note (GRN).

### Week 5: Reports, Admin and Subscription
- **Gate**: Owner reports reconcile with paid invoices; onboarding and plan limits are enforced.
- **D1**: Cashier day-end report view, subscription renewal grace period banner.
- **D2**: Daily sales, tax slabs, tender aggregate APIs, plan entitlement guards.
- **D3**: Owner multi-branch command center, sales export to CSV/Excel, tenant registration wizard.

### Week 6: Offline MVP and Sync
- **Gate**: Offline sale survives restart and reconnects exactly once; unresolved conflicts are visible.
- **D1**: Electron local SQLite queue, offline cart/receipt printing, background sync retry.
- **D2**: Sync protocol, stable client UUIDs, idempotent batch ingestion, conflict resolution rules.
- **D3**: Device sync health dashboard, offline chaos test suite (simulate cut network).

### Week 7: Security, Pilot Hardening and Deployment
- **Gate**: One pilot restaurant completes UAT; backup restore, security and hardware checks pass.
- **D1**: Keyboard-first checkout shortcuts, pilot printer error fallbacks, license activation screen.
- **D2**: Automated daily database backups, rate limiting, role penetration tests, rollback drills.
- **D3**: Pilot UAT checklist, cashier video training guide, support escalation runbook.

### Week 8: Release Stabilization and Controlled Launch
- **Gate**: Controlled production pilot has owner sign-off, zero unresolved data-loss/payment P0 issues.
- **D1**: Final P0/P1 desktop polish, Windows installer MSI/EXE packaging, installer QA.
- **D2**: Database performance tuning, index optimization, v1.0 release notes.
- **D3**: On-site pilot staff training at Sai Hotel Pune, live launch sign-off, handover checklist.

---

## 5. Daily Ticket Template (For GitHub Issues)

```markdown
### [D##-DEV#] Feature / Bug Title
- **Assigned To**: Developer 1 / Developer 2 / Developer 3
- **Dependencies**: PR links, migration IDs or API contract version
- **Implementation**: Exact UI / service and validation rules
- **Example Input & Output**: Test input fixture and expected business outcome
- **Definition of Done**: Unit tests passing, integration demo completed, PR approved
- **Evidence**: Screenshots, API response, physical printer test photo
- **Blockers**: Issue description + owner + planned mitigation
```

