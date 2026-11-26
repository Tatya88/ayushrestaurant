# UI/UX Design System & Aesthetic Taste Guidelines

**Project**: EBIZ RestaurantOS  
**Document**: `design.md`  
**Standard**: High-Craft Industrial Aesthetics (Taste, Impeccable, UI UX Pro Max)

---

## 1. Aesthetic Foundation & Philosophy

Restaurant operating terminals operate in demanding, fast-paced physical environments: bright daylight on manager laptops, low-light ambient dining rooms on waiter tablets, and hot, chaotic kitchen lines on wall-mounted screens.

The visual design system prioritizes:
- **Instant Optical Legibility**: High contrast ratios (exceeding WCAG AAA for key metrics), bold numerical weights, and zero extraneous decorative fluff.
- **Physical Touch Target Ergonomics**: Minimum tap target of 48px by 48px for tablet and touchscreen POS interactions.
- **Cognitive Station Scannability**: Distinct color codings for operational statuses (`New`, `Preparing`, `Ready`, `Served`, `Unpaid`, `Paid`).

---

## 2. Color Palette & Functional Tokens

### Neutral Palette (High-Contrast Carbon & Slate)
| Token | Hex Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0a0f1d` | Deep space background for Login & KDS |
| `--bg-surface` | `#ffffff` | Clean white card surface for Admin/Billing |
| `--bg-subtle` | `#f8fafc` | Input backgrounds, alternating table rows |
| `--border-subtle` | `#e2e8f0` | Dividers, panel containers |
| `--text-primary` | `#0f172a` | High-contrast body and headers |
| `--text-muted` | `#64748b` | Sub-labels, timestamps, metadata |

### Semantic Accent Tokens
| Status / Action | Hex Value | Background Tint | Usage |
| :--- | :--- | :--- | :--- |
| **Brand Primary / Fire** | `#ef4444` | `#fef2f2` | Primary buttons, active KOT alerts, critical voids |
| **Operational Success** | `#10b981` | `#ecfdf5` | Order `Paid`, table released, sync active |
| **Warning / In Prep** | `#f59e0b` | `#fffbeb` | Order `Preparing`, delayed ticket (>10m) |
| **Informational Blue** | `#3b82f6` | `#eff6ff` | Selected table, digital UPI channel, active shifts |
| **Violet / Managerial** | `#8b5cf6` | `#f5f3ff` | Owner analytics, multi-branch consolidated KPIs |

---

## 3. Typography Rhythm

- **Primary Typeface**: `DM Sans`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`
- **Monospace Numerical Typeface**: `JetBrains Mono`, `SFMono-Regular`, `Consolas`, `monospace` (used for table numbers, order IDs, invoice sequences, and currency totals)

### Font Scale
- **Display 1 (Dashboard Revenue)**: `32px` / `line-height: 1.1` / `font-weight: 800`
- **Heading 1 (Station Screen Titles)**: `24px` / `line-height: 1.2` / `font-weight: 800`
- **Heading 2 (Panel Headers)**: `18px` / `line-height: 1.3` / `font-weight: 700`
- **Body Regular**: `14px` / `line-height: 1.5` / `font-weight: 500`
- **Micro Eyebrows & Badges**: `11px` / `letter-spacing: 0.08em` / `font-weight: 800` / `uppercase`

---

## 4. Component Patterns

### 4.1 Station Status Badges
Badges are rendered with semi-transparent background fills and high-contrast text:
- `Preparing`: amber pill with pulse dot.
- `Ready`: emerald pill with check icon.
- `Paid`: green solid pill.
- `Unpaid`: rose outlined pill.

### 4.2 Interactive Tables & Lists
- Row heights are calibrated to 52px for rapid mouse and touch scanning.
- Sticky column headers with subtle borders prevent table header loss during deep scrolls.
- Empty states feature clean iconography, plain-English diagnostic explanations, and direct recovery buttons.

### 4.3 Thermal Receipt Print Previews
Receipt previews emulate genuine 80mm ESC/POS thermal output:
- Strict monospace alignment.
- Dashed separator borders (`--------------------------------`).
- Centered brand headers, GSTIN, FSSAI license numbers, itemized rows, tax breakdown, and footer QR placeholder.
