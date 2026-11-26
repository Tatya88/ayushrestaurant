# Restaurant Self-Serve Onboarding Verification Report

**Target Flow**: From registration to branch creation, staff invitations, menu upload, and first live order.  

---

## 1. Onboarding Step-by-Step Lifecycle

```mermaid
sequenceDiagram
  autonumber
  actor Owner as New Restaurant Owner
  participant Auth as Auth & Registration (/login)
  participant Super as SuperAdmin / Provisioning
  participant Branch as Branch & Table Setup
  participant Menu as Menu Management
  participant Waiter as First Table Order

  Owner->>Auth: Register Organization & Owner Account
  Auth->>Super: Provision Tenant UUID & Default Settings
  Owner->>Branch: Create Flagship Branch & Add Dining Tables
  Owner->>Menu: Create Menu Categories & Upload Dishes
  Owner->>Waiter: Open Floor POS & Place First Table Order
  Waiter-->>Owner: Order appears on KDS and Live Floor Map
```

---

## 2. Onboarding Lifecycle Verification Results

1. **Tenant Provisioning**: Self-serve registration creates dedicated `Restaurant` record with isolated UUID. Verified.
2. **Branch & Tables**: Branch code and dining tables generate with default capacities. Verified.
3. **Staff Invitation**: Owner can invite branch managers, cashiers, and waiters with automated role assignments. Verified.
4. **Menu Catalog**: Category sorting and portion sizing configured without developer intervention. Verified.
5. **Data Isolation**: Verified that the newly onboarded tenant cannot access records from `RestaurantOS Demo Kitchen`.
