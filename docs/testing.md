# Verification, Testing & Quality Assurance Strategy

**Project**: EBIZ RestaurantOS  
**Document**: `testing.md`  
**Standard**: Plan & Test First (Superpowers, Addy Osmani Production Rigor)

---

## 1. Testing Pyramid & Coverage Targets

```mermaid
flowchart TD
    E2E["End-to-End Tests (Playwright / Cypress) - 15%"]
    INT["Integration Tests (Supertest + Real Postgres DB) - 35%"]
    UNIT["Unit Tests (Jest / React Testing Library) - 50%"]
    E2E --> INT --> UNIT
```

### Coverage Minimums
- **Critical Financial Engine (`BillingModule`)**: 100% line and branch coverage.
- **KOT State Machine (`KitchenModule`)**: 100% state transition coverage.
- **General Business Logic**: Minimum 85% statement coverage.

---

## 2. Test Execution Commands

```bash
# 1. Run Backend Unit & Spec Tests
npm --prefix services/api run test

# 2. Run Backend End-to-End Tests
npm --prefix services/api run test:e2e

# 3. Test Coverage Report
npm --prefix services/api run test:cov

# 4. Frontend Type Check & Production Bundle Test
npm --prefix apps/admin-web run build

# 5. Backend Type Check & Production Bundle Test
npm --prefix services/api run build
```

---

## 3. Critical Verification Scenarios

### Test Case 1: Tax Precision & Penny Rounding
- **Input**: 3 items priced at ₹125.00, ₹89.00, ₹45.00 with 10% discount and 5% GST.
- **Expected Subtotal**: ₹259.00
- **Expected Discount (10%)**: ₹25.90
- **Taxable Value**: ₹233.10
- **CGST (2.5%)**: ₹5.83
- **SGST (2.5%)**: ₹5.83
- **Total Payable**: ₹244.76 &rarr; Rounded to nearest integer: ₹245.00
- **Assertion**: Invoice must record exact paise breakdown; tender ledger must equal ₹245.00.

### Test Case 2: Concurrent Order Submission (Double-Tap Protection)
- Two simultaneous `POST /orders` requests sent with identical `Idempotency-Key`.
- **Assertion**: First request creates Order `ORD-X` with HTTP 201; second request returns identical Order `ORD-X` with HTTP 200/201 and 0 duplicate rows in `OrderItem`.

### Test Case 3: Role Boundary Escalation
- Waiter JWT attempts `POST /billing/orders/:id/settle`.
- **Assertion**: Backend rejects request with `403 Forbidden` (`FORBIDDEN_RESOURCE`); zero records written to payment ledger.
