# Database Schema & Data Layer Architecture

**Project**: EBIZ RestaurantOS  
**Document**: `database.md`  
**ORM**: Prisma 7  
**Database Engine**: PostgreSQL 17  
**Monetary Precision**: `Decimal(12, 2)`

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    Restaurant ||--o{ Branch : "owns"
    Restaurant ||--o{ UserBranchMembership : "grants access"
    Restaurant ||--o{ MenuCategory : "categorizes"
    Restaurant ||--o{ MenuItem : "catalogs"
    Restaurant ||--o{ DiningTable : "configures"
    Restaurant ||--o{ Order : "transacts"

    User ||--o{ UserBranchMembership : "holds"
    Branch ||--o{ UserBranchMembership : "assigns"
    Branch ||--o{ DiningTable : "places"
    Branch ||--o{ Order : "executes"
    Branch ||--o{ KitchenTicket : "processes"

    MenuCategory ||--o{ MenuItem : "groups"
    MenuItem ||--o{ OrderItem : "ordered as"

    DiningTable ||--o{ Order : "seated at"
    Order ||--|{ OrderItem : "contains"
    Order ||--o| KitchenTicket : "spawns"

    KitchenTicket ||--|{ KitchenTicketItem : "includes"
    OrderItem ||--o{ KitchenTicketItem : "produces"
```

---

## 2. Core Relational Entities & Constraints

### 2.1 User & Multi-Tenant Access
- **`User`**: Core authentication record containing `email`, `passwordHash` (bcrypt), `firstName`, `lastName`, and `isActive`.
- **`UserBranchMembership`**: Maps users to tenant organizations and specific physical branches with explicit roles:
  - Roles: `PLATFORM_ADMIN`, `ORGANIZATION_OWNER`, `BRANCH_MANAGER`, `CASHIER`, `WAITER`, `KITCHEN_STAFF`.
  - Composite Unique Index: `@@unique([userId, restaurantId, branchId, role])`.

### 2.2 Organization & Outlets
- **`Restaurant`**: Tenant organization root with unique `slug`.
- **`Branch`**: Physical outlet belonging to a restaurant group:
  - Composite Unique Key: `@@unique([restaurantId, code])`.
  - Foreign Key constraint prevents cross-tenant branch references.

### 2.3 Menu & Dining Space
- **`MenuCategory`**: Logical groupings (e.g., Starters, Main Course, Beverages) with `sortOrder`.
- **`MenuItem`**: Catalog item with `price Decimal(12, 2)`, `isAvailable`, `isVegetarian`.
- **`DiningTable`**: Physical floor tables with `capacity` and `status` (`AVAILABLE`, `OCCUPIED`, `RESERVED`).
  - Unique Constraint: `@@unique([branchId, name])`.

### 2.4 Transactional Ledger: Orders & Kitchen Tickets
- **`Order`**:
  - `status`: `CONFIRMED` &rarr; `PREPARING` &rarr; `READY` &rarr; `SERVED` &rarr; `CANCELLED`.
  - `orderType`: `DINE_IN`, `TAKEAWAY`, `DELIVERY`.
  - Financials: `subtotal Decimal(12, 2)`, `totalAmount Decimal(12, 2)`.
  - Compound indexes on `[restaurantId, branchId, status]` and `[createdAt]` for sub-5ms query performance.
- **`OrderItem`**:
  - Line-level itemization with frozen `unitPrice` and `lineTotal`.
- **`KitchenTicket`**:
  - Spawned upon order confirmation with sequential `ticketNumber`.
  - Tracks timestamp milestones: `createdAt`, `startedAt`, `readyAt`, `servedAt`.
- **`KitchenTicketItem`**:
  - Links specific order items to kitchen preparation tickets.

---

## 3. Database Migration & Seeding Routine

```bash
# Generate Prisma Client
npm --prefix services/api run prisma:generate

# Execute Database Migration
npm --prefix services/api run prisma:migrate

# Seed Deterministic Test Fixtures
npm --prefix services/api run prisma:seed
```
Seeder automatically provisions test accounts for RestaurantOS Demo Kitchen with cryptographic bcrypt passwords stored in the private handover vault.
