# Comprehensive Features Matrix

**Project**: EBIZ RestaurantOS  
**Document**: `features.md`  
**Current Release**: 2.2 Production Upgraded

---

## 1. Feature Availability Matrix

| Feature Area | Specific Capability | Target Persona | Status |
| :--- | :--- | :--- | :--- |
| **Authentication & RBAC** | Database bcrypt password hashing & verification | All Users | Shipped |
| | Multi-role branch membership (`UserBranchMembership`) | Staff & Admins | Shipped |
| | JWT bearer token lifecycle & refresh flow | All Users | Shipped |
| | Role-gated frontend route guard (`ProtectedRoute`) | All Users | Shipped |
| **Terminal Support Desk** | Central assistance hotline & emergency escalation directory | All Users | Shipped |
| | Station incident reporting (Hardware, Printer, EDC, KDS, Stock) | Staff, Waiter, Cashier, Chef | Shipped |
| | Owner & Super Admin Support Inbox with filtering & reply dispatch | Owner, Admin, Manager | Shipped |
| | Live status lifecycle tracking (`OPEN` → `IN_PROGRESS` → `RESOLVED`)| All Users | Shipped |
| **Store Inventory (Full CRUD)**| Add New Ingredient with category, initial stock & unit cost | Owner, Manager, Chef | Shipped |
| | Edit Ingredient modal (update thresholds, names, categories) | Owner, Manager, Chef | Shipped |
| | Delete Ingredient with confirmation safeguard | Owner, Manager, Chef | Shipped |
| | Quick Restock (`+Stock`) intake with delivery vendor notes | Owner, Manager, Chef | Shipped |
| | Quick Spoilage/Wastage (`-Waste`) logging with audit remarks | Owner, Manager, Chef | Shipped |
| | One-click low-stock Purchase Order (PO) generator | Owner, Manager | Shipped |
| | Chronological Stock Movement Ledger (Before → After balance)| Owner, Manager, Chef | Shipped |
| **Waiter Table POS** | Interactive dining room floor plan & table cards | Waiter, Manager | Shipped |
| | Live table seating duration timers (e.g. `Seated: 34m`) | Waiter, Manager | Shipped |
| | Guest cover count selector (1–12 covers) | Waiter | Shipped |
| | 86'd sold-out item protection matrix disabling unavailable items | Waiter | Shipped |
| | Cooking notes (`Jain`, `No Garlic`, `Less Spicy`, `Kids Meal`) | Waiter | Shipped |
| | Instant KOT generation with high-taste in-app toast feedback | Waiter | Shipped |
| **Kitchen KDS & Stream** | 3-Column responsive ticket grid with high-contrast surfaces | Kitchen Staff | Shipped |
| | Progressive SLA timer badges: Green (<10m), Amber (10-20m), Red (>20m)| Kitchen Staff | Shipped |
| | Flashing Red alert & glow for breached SLA tickets (>20m) | Kitchen Staff | Shipped |
| | 86'd Kitchen Item Toggle modal (instantly pushes stockouts to POS)| Kitchen Staff, Chef | Shipped |
| | Station routing tags (`Curry`, `Tandoor`, `Chinese`, `Beverage`)| Kitchen Staff | Shipped |
| | Bump bar action controls (`Start Preparing`, `Mark Ready`, `Served`) | Kitchen Staff | Shipped |
| **Cashier Billing & POS** | Shift Opening & Closing Register Float Modal with variance log | Cashier, Manager | Shipped |
| | Equal-Split & Custom tender bill calculator with dynamic rounding | Cashier | Shipped |
| | Manager authorization badge for discounts exceeding 10% | Cashier, Manager | Shipped |
| | Multi-tender checkout: Cash, UPI, Card, Split | Cashier | Shipped |
| | Automatic 5% composite GST (2.5% CGST + 2.5% SGST) | Cashier | Shipped |
| | 80mm ESC/POS thermal receipt preview & print | Cashier | Shipped |
| | Immediate table release upon full settlement | Cashier | Shipped |
| **Staff & Floor Ops** | Staff duty roster, shift assignment, and contact cards | Manager, Owner | Shipped |
| | Duty status toggles (`On Duty`, `On Break`, `Off Duty`) | Manager | Shipped |
| | Captain table zone allocation | Manager | Shipped |
| **Owner Command Center** | Consolidated multi-branch revenue and order analytics | Owner | Shipped |
| | Tender distribution breakdown (UPI vs Cash vs Card) | Owner | Shipped |
| | Hourly order distribution graphs | Owner | Shipped |
| | Dedicated Support Inbox for all outlet stations | Owner | Shipped |
| **Financial & Reports** | Daily tender and branch settlement ledger download | Owner, Manager | Shipped |
| | GSTR-1 reconciled tax statement export | Owner, Accountant | Shipped |
| | Waiter order volume vs void audit matrix | Owner, Manager | Shipped |
| **Platform Super Admin** | Central SaaS tenant onboarding & active status toggles | Platform Admin | Shipped |
| | Master Branch Network Command with telemetry & status toggles | Platform Admin | Shipped |
| | Full Branch Details Inspector (address, GSTIN, hardware diagnostics, crew)| Platform Admin | Shipped |
| | Complete Branch CRUD (Add, Edit all fields, Toggle Open/Close, Delete)| Platform Admin | Shipped |
| | Direct Superadmin Station Overrides (Billing POS, KDS, Stock, Staff)| Platform Admin | Shipped |
| | Global SaaS subscription plan controls | Platform Admin | Shipped |
| | Central technical incident response & help desk | Platform Admin | Shipped |
| **Role-Based Settings Matrix** | **Platform SaaS**: White-labeling, cloud backups, maintenance mode, session timeout, tenant quotas | Platform Admin | Shipped |
| | **HQ Legal & Tax**: GST regimes (5% composite vs 18%), FSSAI licensing, round-off modes, loyalty rules | Restaurant Owner | Shipped |
| | **Floor & Shifts**: Table squatting alerts, mandatory cover counts, max cashier discount thresholds, blind drop | Branch Manager | Shipped |
| | **Kitchen KDS & SLA**: Amber/Red delay warning thresholds, station routing, dietary red alert, audio chimes | Head Chef / Kitchen | Shipped |
| | **Billing & ESC/POS**: 80mm/58mm roll widths, auto-cutter triggers, duplicate KOT print, dynamic UPI QR | Cashier Desk | Shipped |
| | **Handheld POS Ergonomics**: Quick-Fire KOT mode, default cover counts, 86'd auto-hide, haptic feedback | Service Captain | Shipped |

---

## 2. Upcoming Features (Active Roadmap)

1. **Recipe Bill of Materials (BOM)**: Automatic deduction of ingredients upon KOT preparation.
2. **Dynamic UPI QR Code**: Generating dynamic UPI QR strings with exact transaction amount on thermal bills.
3. **Table Merge & Split**: Combining two occupied tables into a shared bill or splitting an order line-by-line among guests.
4. **Offline Sync Client**: Local SQLite replication daemon for high reliability during broadband outages.
