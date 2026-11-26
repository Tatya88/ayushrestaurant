# Complete Database & Schema Inventory: EBIZ RestaurantOS

**Schema Engine**: Prisma 7.10.1 (PostgreSQL 17)  
**Schema Path**: `services/api/prisma/schema.prisma`  

---

## 1. Schema Models & Cardinality

| Model | Primary Key | Foreign Keys & Cardinality | Indexes | Current Row Count |
| :--- | :--- | :--- | :--- | :---: |
| **`Restaurant`** | `id` (UUID) | None (Root Tenant) | None | 1 |
| **`Branch`** | `id` (UUID) | `restaurantId` -> `Restaurant.id` (Many-to-One) | `[restaurantId]` | 1 |
| **`User`** | `id` (UUID) | None | `[email]` | 6 |
| **`UserBranchMembership`** | `id` (UUID) | `userId` -> `User.id`, `restaurantId` -> `Restaurant.id`, `branchId` -> `Branch.id` | `[userId]`, `[restaurantId, branchId]` | 6 |
| **`StaffProfile`** | `id` (UUID) | `userId` -> `User.id` (One-to-One) | `[employeeCode]`, `[employmentStatus]`, `[dutyStatus]` | 6 |
| **`DiningTable`** | `id` (UUID) | `restaurantId` -> `Restaurant.id`, `branchId` -> `Branch.id` | `[branchId, name]` (Unique) | 8 |
| **`MenuCategory`** | `id` (UUID) | `restaurantId` -> `Restaurant.id` | `[restaurantId]` | 5 |
| **`MenuItem`** | `id` (UUID) | `restaurantId` -> `Restaurant.id`, `categoryId` -> `MenuCategory.id` | `[restaurantId, categoryId]` | 11 |
| **`Order`** | `id` (UUID) | `restaurantId` -> `Restaurant.id`, `branchId` -> `Branch.id`, `tableId` -> `DiningTable.id` | `[restaurantId, branchId]`, `[status]` | 0 |
| **`OrderItem`** | `id` (UUID) | `orderId` -> `Order.id`, `menuItemId` -> `MenuItem.id` | `[orderId]` | 0 |
| **`KitchenTicket`** | `id` (UUID) | `orderId` -> `Order.id`, `branchId` -> `Branch.id` | `[branchId, status]` | 0 |
| **`KitchenTicketItem`** | `id` (UUID) | `kitchenTicketId` -> `KitchenTicket.id`, `orderItemId` -> `OrderItem.id` | `[kitchenTicketId]` | 0 |
| **`_prisma_migrations`** | `id` (String) | None (Internal ORM migration table) | None | 1 |

---

## 2. Integrity Verification
- **Cascade Rules**: Configured on `UserBranchMembership`, `StaffProfile`, `OrderItem`, and `KitchenTicketItem`.
- **Compound Uniqueness**: Enforced on `(restaurantId, id)` across multi-tenant tables.
- **Orphan Prevention**: Foreign key triggers reject orphaned line items or unmapped branch memberships.
