# Context Memory, Session State & Caching Architecture

**Project**: EBIZ RestaurantOS  
**Document**: `memory.md`  
**Standard**: Token Economy, Context Preservation & High-Speed Cache Sync

---

## 1. Memory Tier Overview

EBIZ RestaurantOS manages state across three distinct operational layers:

```mermaid
flowchart LR
    L1["Client Memory (React Context + LocalStorage)"] <-->|JWT / REST / WS| L2["Server Memory (Redis 7 + Node Process)"]
    L2 <-->|Prisma ORM| L3["Persistent Memory (PostgreSQL 17)"]
```

---

## 2. Tier Details

### Layer 1: Client Memory (`apps/admin-web`)
- **Authentication & User Profile (`AuthContext`)**:
  - Holds active user identity, tenant organization ID, active branch ID, and role matrix.
  - Persisted in browser `localStorage` (`restaurantos_token`, `restaurantos_user`).
  - Cleared atomically on `/auth/logout` or `401 Unauthorized` token expiry.
- **Station Working Memory**:
  - **Waiter POS**: Active floor map selection, table cart drafts, search filter strings, and pending order item batches.
  - **Cashier POS**: Active bill drawer, discount selection (0%, 5%, 10%, 15%), tender splits, and modal states.
  - **KDS Live Stream**: Unacknowledged ticket audio queue and sound alert state.

### Layer 2: Fast Transient Memory (Redis 7)
- **Token Invalidation Blacklist**:
  - Stores revoked JWT `jti` identifiers with TTL matching token expiration.
- **Idempotency Locks**:
  - Keys: `idempotency:orders:{key}`, `idempotency:settle:{key}` (TTL: 120 seconds).
  - Prevents double billing or duplicate KOT firing when a user double-taps checkout buttons.
- **Kitchen Outbox Queue (BullMQ)**:
  - Manages asynchronous printer dispatch jobs, webhook retries, and kitchen stream events.

### Layer 3: Persistent Relational Memory (PostgreSQL 17)
- **Single Source of Truth**:
  - Orders, Order Items, Invoices, Payment Ledger Rows, Dining Table occupancy, and User Branch Memberships.
  - Backed by write-ahead logs (WAL) and ACID transactions (`prisma.$transaction`).

---

## 3. Session Eviction & Recovery Playbook

- **Token Expiry Flow**:
  1. Access token expires after 15 minutes (`JWT_EXPIRES_IN=15m`).
  2. Axios interceptor detects `401 Unauthorized` and attempts silent refresh via `/api/v1/auth/refresh`.
  3. If refresh succeeds, failed request is retried transparently without UI disruption.
  4. If refresh token is invalid or expired, session is destroyed and user is redirected to `/login` preserving target route in `location.state.from`.
- **Browser Crash / Refresh Recovery**:
  - Draft cart items on Waiter POS retain table association so reloading browser tabs never drops guest selections.
