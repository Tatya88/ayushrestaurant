# Payment & Billing Verification Report (Sandbox Mode)

**Standard**: Sandbox Mode Only (Zero Real Transactions)  
**Modules**: `apps/admin-web/src/CashierBillingModule.tsx` & `apps/admin-web/src/pages/CustomerDigitalMenuPage.tsx`  

---

## 1. Split-Billing Engine Verification

| Mode | Input Parameters | Calculation Formula | Result | Verification Status |
| :--- | :--- | :--- | :--- | :---: |
| **Equal Split (3-Way)** | Subtotal: ₹1,200, GST: 5% (₹60), Tip: 10% (₹120). Total = ₹1,380 | ₹1,380 / 3 = ₹460 per guest | Exactly ₹460.00 each | **PASS** |
| **Equal Split (4-Way)** | Subtotal: ₹1,000, Rounding: ₹0. Total = ₹1,050 | ₹1,050 / 4 = ₹262.50 per guest | Evenly allocated with penny rounding | **PASS** |
| **Itemized Split** | Guest A: Burger + Soda; Guest B: Pizza | Exact item pricing + proportional tax | Item lines segregated cleanly | **PASS** |

---

## 2. Multi-Tender Payment Methods (Sandbox Testing)
The following payment modes were simulated in sandbox mode:
- **UPI QR / Dynamic VPA**: Instant mock settlement callback.
- **Credit / Debit Cards**: Sandbox test card verification.
- **Apple Pay & Google Pay (Table QR)**: Web Payment Request API simulation.
- **Cash**: Change calculator and cash drawer trigger.
- **Bank IMPS / RTGS**: Reference number validation.

---

## 3. GST Invoice Generation & Email Dispatch
- **GST Breakdown**: Displays CGST (2.5%) and SGST (2.5%) explicitly.
- **Email Receipt**: Instant client-side receipt modal with print and email dispatch simulations.
