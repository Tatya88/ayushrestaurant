# Hardware, Payments & Third-Party Integration Architecture

**Project**: EBIZ RestaurantOS  
**Document**: `integration.md`  
**Scope**: Thermal Printers (ESC/POS), Payment Gateways (UPI/Cards), Delivery Aggregators, and Accounting

---

## 1. Hardware Integration: ESC/POS Thermal Printing

EBIZ RestaurantOS communicates with 58mm and 80mm thermal receipt printers via raw ESC/POS byte buffers across USB, Network (Raw TCP Port 9100), and Bluetooth interfaces.

### 1.1 Standard Receipt Byte Sequence
```typescript
const ESC = 0x1b;
const GS = 0x1d;

export const ESC_POS_COMMANDS = {
  INIT: [ESC, 0x40],                    // Initialize printer
  ALIGN_LEFT: [ESC, 0x61, 0x00],         // Align left
  ALIGN_CENTER: [ESC, 0x61, 0x01],       // Align center
  BOLD_ON: [ESC, 0x45, 0x01],            // Emphasized mode on
  BOLD_OFF: [ESC, 0x45, 0x00],           // Emphasized mode off
  DOUBLE_HEIGHT: [GS, 0x21, 0x10],       // Double height text
  STANDARD_FONT: [GS, 0x21, 0x00],       // Reset to standard font
  FEED_PAPER: [ESC, 0x64, 0x04],         // Feed 4 lines
  PARTIAL_CUT: [GS, 0x56, 0x42, 0x00],   // Partial paper cut
  OPEN_DRAWER: [ESC, 0x70, 0x00, 0x19, 0xfa], // Kick cash drawer pin 2
};
```

---

## 2. Payment Gateway Integration

```mermaid
flowchart LR
    A["POS Terminal"] -->|1. Generate Amount| B["Dynamic UPI QR Generator"]
    B -->|2. Display QR on Terminal / Bill| C["Customer Banking App"]
    C -->|3. NPCI / Bank Settlement| D["Payment Gateway (Razorpay / PineLabs)"]
    D -->|4. Webhook Event: payment.captured| E["RestaurantOS Webhook Ingest"]
    E -->|5. Auto-Settle Order & Print Receipt| A
```

### 2.1 Dynamic UPI String Specification
The dynamic QR uses standard NPCI UPI Intent specifications:
`upi://pay?pa=saihotel@icici&pn=Sai%20Hotel&am=1450.00&cu=INR&tr=ORD-1028&tn=Table%20T-05%20Bill`

---

## 3. Delivery Aggregators (Swiggy / Zomato Integration Bridge)

- **Webhook Ingestion**: `/api/v1/integrations/aggregators/webhook`
- **Normalization Engine**: Converts Swiggy/Zomato menu item IDs to internal `MenuItem` entities and injects orders as `OrderType.DELIVERY` with direct KOT ticket dispatch to designated packing stations.
