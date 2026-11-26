# Master Execution Plan & Work Breakdown Structure

**Project**: EBIZ RestaurantOS  
**Document**: `plan.md`  
**Framework**: GSD Phased Milestones & Critical Path Scheduling

---

## 1. Work Breakdown Structure (WBS)

```mermaid
gantt
    title EBIZ RestaurantOS Master Execution Plan
    dateFormat  YYYY-MM-DD
    section Phase 1: Core System
    Data Layer & Prisma Setup     :done, 2026-11-01, 7d
    Auth & RBAC JWT System        :done, 2026-11-08, 5d
    Role Navigation & Layout Shell:done, 2026-11-13, 3d
    section Phase 2: Operations
    Waiter Table POS Module       :done, 2026-11-14, 2d
    Kitchen KDS & Live Stream     :done, 2026-11-15, 2d
    Cashier Billing & POS         :done, 2026-11-16, 1d
    section Phase 3: Modules
    Complete Pages Module         :active, 2026-11-16, 1d
    System Master Blueprints      :active, 2026-11-16, 1d
    section Phase 4: Inventory & Ext
    Recipe BOM & Stock Engine     :2026-11-17, 7d
    ESC/POS Hardware Bridge       :2026-11-24, 7d
    Offline SQLite Sync Agent     :2026-12-01, 10d
```

---

## 2. Critical Path Dependencies

1. **Authentication Gate**: `UserBranchMembership` must precede all operational endpoints to inject tenant and branch context into requests.
2. **Order Immutability Gate**: `OrderItem` creation must precede `KitchenTicket` generation. KOT items point back directly to order item rows.
3. **Billing Gate**: Orders must have an assigned `DiningTable` or customer reference before invoice settlement and table release.
4. **Export Gate**: Payment ledger rows must record matching tender amounts before sales tax exports are certified GSTR-1 compliant.

---

## 3. Risk Mitigation Matrix

| Risk Factor | Impact | Probability | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Kitchen Network Dropout** | Critical | Moderate | Local ticket queue with audio chime and fallback thermal print retries. |
| **Simultaneous Table Settlement** | High | Low | Database row-level locking + `Idempotency-Key` header verification. |
| **Cash Drawer Discrepancy** | High | High | Mandatory shift opening/closing float declarations and cashier sign-offs. |
| **Thermal Printer Paper Jam** | Medium | High | Visible printer status pill in topbar; manual reprint button on billing history. |
