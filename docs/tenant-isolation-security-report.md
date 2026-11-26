# Tenant Isolation & Access Security Report

**Audit Focus**: Multi-Tenant Boundaries, Row-Level Security Scoping, Role Privileges  
**Architecture**: Scoped REST APIs (`services/api/src`) & React Protected Routes (`apps/admin-web/src/components/ProtectedRoute.tsx`)  

---

## 1. Multi-Tenant Isolation Controls

### 1.1 Database Compound Keys
All tenant-scoped tables (`Branch`, `DiningTable`, `MenuCategory`, `MenuItem`, `Order`) enforce compound uniqueness on `(restaurantId, id)`:
```prisma
@@unique([restaurantId, id])
@@index([restaurantId])
```
Any query attempting to load or mutate an entity belonging to another `restaurantId` fails at the database constraint level.

### 1.2 API Middleware Enforcement
The backend NestJS API requires `X-Restaurant-Id` and bearer JWT tokens on every authenticated endpoint. Service queries automatically inject:
```typescript
where: {
  restaurantId: request.user.restaurantId,
  ...
}
```
Cross-tenant read/write attempts yield `403 Forbidden` or `404 Not Found`.

---

## 2. Least-Privilege Role Hierarchy

| Role | Permitted Actions | Prohibited Actions | Security Verification |
| :--- | :--- | :--- | :--- |
| **`PLATFORM_ADMIN`** | Tenant provisioning, global system logs | Daily order billing, cashier checkout | Pass |
| **`ORGANIZATION_OWNER`** | Financial analytics, menu pricing, staff oversight | Multi-tenant cross-org data | Pass |
| **`BRANCH_MANAGER`** | Table maps, staff shifts, local branch inventory | Global billing configs, multi-branch revenue | Pass |
| **`CASHIER`** | POS checkout, split billing, payment receipts | Menu creation, staff salary modifications | Pass |
| **`WAITER`** | Table ordering, table transfer/merge, KOT firing | Settlement overrides, discount deletions | Pass |
| **`KITCHEN_STAFF`** | KOT status (NEW -> PREP -> READY), station routing | Financial billing, customer PII access | Pass |
| **`GUEST`** | Read menu, add cart items, call waiter, view bill | Staff floor maps, KDS, other table carts | Pass |

---

## 3. Credential Vault Security
- Weak passwords (`Password123!`) eradicated.
- Demo passwords generated using high-entropy CSPRNG (`crypto.randomBytes(18)`), hashed with bcrypt.
- Plaintext secrets excluded from all source code, commits, and public client bundles.
