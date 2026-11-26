# 03 Backend API Contract (API-003)

**EBIZ RESTAURANTOS / ENGINEERING BLUEPRINT**  
*Versioned REST endpoints, request/response examples, status machines, authorization and error semantics.*

| Document Field | Detail |
| :--- | :--- |
| **Document ID** | API-003 |
| **Version / Date** | 2.0 \| November 2026 |
| **Audience** | Team Lead, POS Developer, Backend Developer, Admin/Kitchen Developer |
| **Base URL** | `/api/v1` |

---

## 1. API Rules and Conventions

1. **Base Path**: `/api/v1`
2. **Payloads**: Strict JSON content-type; UTC ISO 8601 timestamps; UUID v4 for identifiers.
3. **Authentication**: Bearer JWT token required except for public auth/webhook endpoints. Requests never trust client-provided tenant headers; tenancy is derived directly from the verified JWT payload.
4. **Monetary Precision**: Money is represented as fixed two-decimal string values (e.g., `"850.00"`) with explicit currency code `"INR"`.
5. **Idempotency**: All mutating operations (`POST`, `PATCH`, `PUT`) on orders, invoices, and payments require an `Idempotency-Key` HTTP header.

---

## 2. Standard Responses & Errors

### Success Response Format
```json
{
  "data": {
    "id": "c1f7b9e0-8b1e-4c8d-9f2e-7b1e4c8d9f2e",
    "status": "DRAFT"
  },
  "meta": {
    "requestId": "req-8f8a291b-4f9e-4a6c-9c7d"
  }
}
```

### Paginated List Format
```json
{
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 200,
    "requestId": "req-..."
  }
}
```

### Standard Error Format
```json
{
  "error": {
    "code": "ORDER_VERSION_CONFLICT",
    "message": "Order was updated elsewhere",
    "details": {}
  },
  "meta": {
    "requestId": "req-..."
  }
}
```

---

## 3. Auth & Organization Endpoints

| Method | Path | Purpose | Permission |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Email/password credentials &rarr; JWT access token | Public |
| `POST` | `/auth/refresh` | Rotate access & refresh tokens | Refresh Token |
| `POST` | `/auth/logout` | Invalidate current session | Authenticated |
| `GET` | `/me` | Identity, organization memberships, branch access | Authenticated |
| `POST` | `/organizations` | Register new restaurant owner organization | Onboarding |
| `GET` | `/organizations/current` | Active organization profile | Org Member |
| `GET` | `/branches` | List authorized branches | Org Member |
| `POST` | `/branches` | Create branch under organization | Owner |
| `PATCH` | `/branches/{branchId}` | Update branch details / settings | Owner / Manager |
| `POST` | `/branches/{branchId}/memberships`| Grant branch access to staff member | Owner |

---

## 4. Menu & Seating Endpoints

| Method | Path | Purpose | Permission |
| :--- | :--- | :--- | :--- |
| `GET` | `/branches/{branchId}/menu` | Read categories, items, and effective prices | Branch Staff |
| `POST` | `/menu/items` | Create menu item & modifier mapping | Manager |
| `PATCH` | `/menu/items/{id}` | Update item details, prices, availability | Manager |
| `GET` | `/branches/{branchId}/tables` | Floor plan, occupied/vacant table statuses | Branch Staff |
| `POST` | `/dining-sessions` | Start table seating session | Waiter / Captain |
| `POST` | `/dining-sessions/{id}/transfer` | Transfer session to different table | Waiter / Manager |
| `POST` | `/dining-sessions/merge` | Merge compatible unpaid dining sessions | Manager / Captain |
| `POST` | `/dining-sessions/{id}/close` | Close session after full payment | Cashier / Manager |

---

## 5. Ordering & Kitchen (KOT) Endpoints

| Method | Path | Purpose | Success Result |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders` | Create draft order with table/items | `201 DRAFT` |
| `PATCH` | `/orders/{id}` | Update draft order with expectedVersion | `200` Updated Draft |
| `POST` | `/orders/{id}/confirm` | Atomically commit order and generate KOT | `200 CONFIRMED` |
| `POST` | `/orders/{id}/items` | Append items to active order (new KOT) | `201` Revision + Delta KOT |
| `POST` | `/orders/{id}/void-items`| Void item from active order with reason | `200` Updated / `422` |
| `GET` | `/orders/{id}` | Fetch order details, revisions, KOT list | `200` |
| `GET` | `/branches/{id}/kots?status=QUEUED` | Kitchen KDS queue by station | `200` List |
| `POST` | `/kots/{id}/acknowledge` | KDS marks ticket acknowledged | `200 ACKNOWLEDGED` |
| `POST` | `/kots/{id}/start` | Kitchen marks items in preparation | `200 PREPARING` |
| `POST` | `/kots/{id}/ready` | Kitchen marks items ready for runner | `200 READY` |

### Sample: Confirm Order Request
```http
POST /api/v1/orders/{orderId}/confirm
Idempotency-Key: 8f8a-291b-4f9e
Content-Type: application/json

{
  "expectedVersion": 3,
  "note": "Fire now"
}
```

---

## 6. Billing & Payments Endpoints

| Method | Path | Purpose | Success Result |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders/{id}/bill-preview` | Compute current line totals, taxes & discount | `200` Bill Preview |
| `POST` | `/invoices` | Finalize immutable tax invoice | `201` Invoice |
| `GET` | `/invoices/{id}` | Invoice snapshot, breakdown, balance | `200` Invoice |
| `POST` | `/invoices/{id}/payment-intents` | Generate payment intent / Dynamic UPI QR | `201` Intent + QR |
| `GET` | `/payment-intents/{id}` | Poll payment intent status | `200` Status |
| `POST` | `/webhooks/payments/{provider}` | Verified provider webhook ingestion | `200` Acknowledge |
| `POST` | `/payments/manual` | Record cash or static UPI payment | `201` Tender |
| `POST` | `/payments/{id}/refunds` | Process authorized refund against tender | `201/202` Refund |
| `GET` | `/invoices/{id}/receipt` | Formatted 58mm/80mm thermal receipt payload | `200` Receipt |

---

## 7. Reports, Inventory & Subscription Endpoints

| Method | Path | Purpose | Permission |
| :--- | :--- | :--- | :--- |
| `GET` | `/owner/dashboard?branchId=all` | Consolidated KPIs over authorized branches | Owner |
| `GET` | `/reports/sales?from&to&branchId`| Detailed sales, taxes, discounts, tenders | Owner / Manager |
| `GET` | `/branches/{id}/inventory` | Ingredient stock balances, re-order alerts | Manager |
| `POST` | `/inventory/movements` | Log stock receipt, wastage, consumption | Manager |
| `GET` | `/subscriptions/current` | Active plan limits, renewal and license | Owner |
| `POST` | `/subscriptions/checkout` | Hosted subscription upgrade checkout | Owner |

