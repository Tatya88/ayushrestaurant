# Backend REST API Contract & Specification

**Project**: EBIZ RestaurantOS  
**Document**: `api.md`  
**Base URL**: `/api/v1`  
**Format**: JSON / UTC ISO 8601 Timestamps / UUID v4

---

## 1. Authentication & Session Endpoints

### 1.1 User Login
- **Endpoint**: `POST /api/v1/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "owner.demo@ebiz-restaurantos.internal",
  "password": "<configured-vault-password>"
}
```
- **Success Response (200 OK)**:
```json
{
  "accessToken": "eyJhbGciOi...",
  "user": {
    "id": "e30f1469-8b9a-4c91-9e73-b248eb9a0001",
    "email": "owner@saihotel.test",
    "firstName": "Sanjay",
    "lastName": "Patil",
    "roles": ["ORGANIZATION_OWNER"],
    "restaurantId": "d10f1469-8b9a-4c91-9e73-b248eb9a0000",
    "branchId": "b10f1469-8b9a-4c91-9e73-b248eb9a0001"
  }
}
```

### 1.2 Get Current Profile
- **Endpoint**: `GET /api/v1/auth/me`
- **Access**: Bearer JWT Token
- **Headers**: `Authorization: Bearer <token>`

---

## 2. Orders & Waiter POS Endpoints

### 2.1 List Active Orders
- **Endpoint**: `GET /api/v1/orders`
- **Query Params**: `branchId`, `status`, `page`, `limit`
- **Access**: `PLATFORM_ADMIN`, `ORGANIZATION_OWNER`, `BRANCH_MANAGER`, `WAITER`, `CASHIER`

### 2.2 Create Order & Fire KOT
- **Endpoint**: `POST /api/v1/orders`
- **Access**: `WAITER`, `BRANCH_MANAGER`, `ORGANIZATION_OWNER`
- **Headers**: `Idempotency-Key: uuid`
- **Request Body**:
```json
{
  "branchId": "b10f1469-8b9a-4c91-9e73-b248eb9a0001",
  "tableId": "t10f1469-8b9a-4c91-9e73-b248eb9a0005",
  "orderType": "DINE_IN",
  "notes": "Less spicy",
  "items": [
    {
      "menuItemId": "m10f1469-8b9a-4c91-9e73-b248eb9a0010",
      "quantity": 2,
      "notes": "Extra butter"
    }
  ]
}
```

---

## 3. Kitchen KDS Endpoints

### 3.1 Fetch Kitchen Queue
- **Endpoint**: `GET /api/v1/kitchen/tickets`
- **Query Params**: `branchId`, `status` (`NEW`, `PREPARING`, `READY`)
- **Access**: `KITCHEN_STAFF`, `BRANCH_MANAGER`, `ORGANIZATION_OWNER`

### 3.2 Update Ticket Status
- **Endpoint**: `PATCH /api/v1/kitchen/tickets/:id/status`
- **Request Body**:
```json
{
  "status": "PREPARING"
}
```

---

## 4. Cashier Billing & Settlements

### 4.1 Settle Order / Issue Invoice
- **Endpoint**: `POST /api/v1/billing/orders/:id/settle`
- **Access**: `CASHIER`, `BRANCH_MANAGER`, `ORGANIZATION_OWNER`
- **Request Body**:
```json
{
  "discountPercent": 10,
  "paymentMethod": "SPLIT",
  "splitTenders": [
    { "method": "UPI", "amount": 1000.00, "reference": "UPI-982123891" },
    { "method": "CASH", "amount": 450.00 }
  ]
}
```

---

## 5. Sales Reports Endpoints

### 5.1 Branch Sales Aggregate
- **Endpoint**: `GET /api/v1/sales-reports/summary`
- **Query Params**: `branchId=all`, `period=today|week|month`
- **Access**: `ORGANIZATION_OWNER`, `BRANCH_MANAGER`, `PLATFORM_ADMIN`
- **Response**: Returns gross sales, order count, footfall, and payment channel distributions.
