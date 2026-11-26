# Authentication, RBAC & Multi-Tenant Security

**Project**: EBIZ RestaurantOS  
**Document**: `auth.md`  
**Security Standard**: Strict Multi-Tenant Isolation & Least Privilege Access

---

## 1. Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Restaurant Staff
    participant Web as Admin Web (React 19)
    participant API as NestJS Backend (/api/v1/auth)
    participant DB as PostgreSQL (User & Memberships)

    Staff->>Web: Enters Email & Password
    Web->>API: POST /api/v1/auth/login { email, password }
    API->>DB: Query User by email
    DB-->>API: User record + passwordHash
    API->>API: bcrypt.compare(password, passwordHash)
    API->>DB: Query UserBranchMemberships (roles, restaurantId, branchId)
    DB-->>API: Membership records
    API->>API: Generate Signed JWT Token
    API-->>Web: Return { accessToken, user }
    Web->>Web: Store token in localStorage & update AuthContext
    Web->>Web: Redirect to station route based on primary role
```

---

## 2. Role Permissions Matrix

| Permission Key | PLATFORM_ADMIN | ORGANIZATION_OWNER | BRANCH_MANAGER | CASHIER | WAITER | KITCHEN_STAFF |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `manage:platform_tenants` | Yes | No | No | No | No | No |
| `view:consolidated_analytics` | Yes | Yes | No | No | No | No |
| `manage:branch_staff` | Yes | Yes | Yes | No | No | No |
| `configure:store_tax` | Yes | Yes | No | No | No | No |
| `operate:billing_register` | Yes | Yes | Yes | Yes | No | No |
| `apply:discretionary_discount` | Yes | Yes | Yes | Yes (<=15%) | No | No |
| `create:table_order` | Yes | Yes | Yes | Yes | Yes | No |
| `advance:kot_lifecycle` | Yes | Yes | Yes | No | No | Yes |
| `read:financial_ledgers` | Yes | Yes | Yes | Shift-only | No | No |

---

## 3. JWT Token Payload Structure

```json
{
  "sub": "e30f1469-8b9a-4c91-9e73-b248eb9a0001",
  "email": "owner@saihotel.test",
  "restaurantId": "d10f1469-8b9a-4c91-9e73-b248eb9a0000",
  "branchId": "b10f1469-8b9a-4c91-9e73-b248eb9a0001",
  "roles": ["ORGANIZATION_OWNER"],
  "iat": 1794828000,
  "exp": 1794828900
}
```

---

## 4. Frontend Route Guards (`ProtectedRoute.tsx`)

Every protected station wraps its component in `<ProtectedRoute allowedRoles={[...]}>`. If an authenticated user attempts to access an unauthorized route (e.g. a Waiter navigating to `/super-admin/dashboard` or `/billing`), the route guard intercepts the attempt and redirects to `NotFoundPage` or the user's assigned station home.
