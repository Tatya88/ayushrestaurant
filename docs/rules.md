# Engineering Rules & Standards

**Project**: EBIZ RestaurantOS  
**Document**: `rules.md`  
**Standard**: Senior Developer Directives (Superpowers, Karpathy Anti-Slop, Ponytail, Matt Pocock, Addy Osmani)

---

## 1. Zero-Tolerance Anti-Slop Directives

1. **No Mock Stubs in Production**:
   - Never write `// TODO: implement later`, empty callbacks, or fake placeholder logic in production execution paths.
   - Every route, component, and controller must be fully operational and properly wired.
2. **No Hallucinated External Packages**:
   - Standard Web APIs, Node built-ins, and already installed libraries (`lucide-react`, `axios`, `prisma`, `bcrypt`, `@nestjs/*`) must be used.
   - Do not install extraneous dependencies for trivial operations (e.g., date formatting, class merging).
3. **No Silent Error Swallowing**:
   - Never leave empty `catch` blocks.
   - Log errors with request identifiers, return user-meaningful error responses, and trigger rollback in database transactions.
4. **Preserve Working Business Logic**:
   - Surgical, minimal diffs (`Ponytail` principle). Do not rewrite stable working modules when adding complementary features.

---

## 2. TypeScript & Type Integrity (Matt Pocock Standard)

- **Explicit Ban on `any`**:
  - The `any` keyword is disallowed. Use `unknown` with runtime type guards, Zod schemas, or explicit interface contracts.
- **Strict Generics and Return Types**:
  - All public controller methods and service functions must define return types.
- **Prisma Generated Types as Single Source of Truth**:
  - Database models must derive from Prisma generated types (`Order`, `OrderItem`, `KitchenTicket`, `Branch`). Do not re-declare parallel interfaces that drift from schema definitions.

---

## 3. Financial & Transaction Integrity (Addy Osmani Standard)

- **Monetary Precision**:
  - Never represent currency with floating-point math in business logic.
  - Compute subtotal, taxes (CGST/SGST), discounts, and net totals using scaled integer paise or rounded decimal strings before writing to ledger tables.
- **Concurrency & Idempotency**:
  - All mutating endpoints (`POST /orders`, `POST /billing/orders/:id/settle`) require an `Idempotency-Key` HTTP header.
  - Concurrent table updates must verify record versioning (`version` column) to prevent lost updates.

---

## 4. UI/UX & Aesthetic Rules (Taste Standard)

- **No Generic AI Slop**:
  - Ban generic neon cyan-purple gradients, oversized blurry drop shadows, and meaningless decorative illustrations.
  - Use high-contrast industrial dark and crisp light themes, crisp typography (`DM Sans`, `Inter`, `JetBrains Mono`), and strict 4px/8px grid rhythms.
- **Interactive States**:
  - Every button, input, tab, and card must provide explicit `:hover`, `:active`, `:focus-visible`, and `[disabled]` states.
- **Audible & Visual Kitchen Alerts**:
  - KDS screens must emit real-time sound chimes on incoming tickets and highlight delayed tickets (> 15 minutes) in high-contrast amber/red.
