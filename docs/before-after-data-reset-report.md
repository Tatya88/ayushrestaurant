# Before & After Data Reset Report: EBIZ RestaurantOS

**Audit Timestamp**: 2026-11-26T14:57:13Z  
**Target Environment**: Local PostgreSQL 17 (`localhost:5433` / Docker container `ebiz-postgres`)  
**Database**: `ebiz_restaurantos`  
**Execution Script**: `scripts/reset-and-seed-demo-kitchen.cjs`  

---

## 1. Executive Summary
The scoped clean-slate reset has successfully purged the prototype test restaurant (`Sai Hotel & Fine Dining`), historical test orders, and dirty KOT tickets. It has established exactly **ONE** canonical, synthetic demo restaurant: **`RestaurantOS Demo Kitchen`**, complete with:
- 1 flagship branch (`Flagship Demo Outlet`, code `DEMO-HQ-01`)
- 6 role accounts equipped with 24-character cryptographic passphrases
- 6 employee staff profiles with shifts closed (`OFF_DUTY`)
- 8 pristine dining tables (`Table D-01` to `Table D-08`), all in `AVAILABLE` status with zero active carts
- 5 menu categories & 11 curated dishes
- **Zero** pending tickets, orders, or unfulfilled bills

---

## 2. Table Record Count Comparison

| PostgreSQL Table | Pre-Reset Count | Post-Reset Count | Net Delta | Description / Status |
| :--- | :---: | :---: | :---: | :--- |
| **`Restaurant`** | 1 | 1 | 0 | Replaced `Sai Hotel` with `RestaurantOS Demo Kitchen` |
| **`Branch`** | 1 | 1 | 0 | Replaced `Pune FC Road` with `Flagship Demo Outlet` |
| **`User`** | 6 | 6 | 0 | Replaced test users with 6 hardened demo accounts |
| **`UserBranchMembership`** | 6 | 6 | 0 | Re-linked users to `RestaurantOS Demo Kitchen` |
| **`StaffProfile`** | 6 | 6 | 0 | Re-seeded staff with `OFF_DUTY` shift state |
| **`DiningTable`** | 8 | 8 | 0 | Re-seeded `Table D-01` to `Table D-08` (All `AVAILABLE`) |
| **`MenuCategory`** | 5 | 5 | 0 | Curated demo categories |
| **`MenuItem`** | 11 | 11 | 0 | Curated demo dishes with variants & modifiers |
| **`Order`** | 3 | **0** | **-3** | **Purged historical test orders** |
| **`OrderItem`** | 7 | **0** | **-7** | **Purged historical order line items** |
| **`KitchenTicket`** | 3 | **0** | **-3** | **Purged dirty KOT tickets** |
| **`KitchenTicketItem`** | 7 | **0** | **-7** | **Purged ticket line items** |
| **`_prisma_migrations`** | 1 | 1 | 0 | Migration journal preserved |

---

## 3. Provisioned Demo Accounts (Role Matrix)

All demo accounts were generated with distinct, cryptographically random 24-character passphrases (hashed using `bcrypt` with 10 salt rounds). Credentials have been saved to the private handover vault at `backups/owner-credentials-vault.json`.

| Role | Email | Display Name | Department | Initial Duty State |
| :--- | :--- | :--- | :--- | :--- |
| **`PLATFORM_ADMIN`** | `admin.demo@ebiz-restaurantos.internal` | Demo Administrator | MANAGEMENT | `OFF_DUTY` |
| **`ORGANIZATION_OWNER`** | `owner.demo@ebiz-restaurantos.internal` | Demo Owner | MANAGEMENT | `OFF_DUTY` |
| **`BRANCH_MANAGER`** | `manager.demo@ebiz-restaurantos.internal` | Demo Manager | MANAGEMENT | `OFF_DUTY` |
| **`CASHIER`** | `cashier.demo@ebiz-restaurantos.internal` | Demo Cashier | CASHIER | `OFF_DUTY` |
| **`WAITER`** | `waiter.demo@ebiz-restaurantos.internal` | Demo Waiter | SERVICE_WAITER | `OFF_DUTY` |
| **`KITCHEN_STAFF`** | `chef.demo@ebiz-restaurantos.internal` | Demo Chef | KITCHEN | `OFF_DUTY` |

---

## 4. Integrity Sign-Off
- **Zero Foreign Key Violations**: Confirmed across all relations.
- **Zero Orphan Records**: Confirmed.
- **Transactional Atomicity**: Executed inside an explicit PostgreSQL `BEGIN...COMMIT` block.
