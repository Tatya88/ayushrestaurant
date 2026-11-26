# Troubleshooting, Incident Diagnostics & Debugging Playbook

**Project**: EBIZ RestaurantOS  
**Document**: `debugging.md`  
**Purpose**: Rapid triage, diagnostic procedures, log interpretation, and disaster recovery

---

## 1. Top Incident Traps & Resolutions

### Trap 1: Port 5432 Conflict on Local Machine
- **Symptom**: `docker compose up` fails with `port is already allocated: 0.0.0.0:5432`.
- **Root Cause**: A local Windows PostgreSQL service is running on default port 5432.
- **Fix**: The compose file binds Postgres to host port `5433` (`127.0.0.1:5433:5432`). Verify `.env` contains:
  `DATABASE_URL="postgresql://ebizdev:<your-postgres-password>@localhost:5433/ebiz_restaurantos?schema=public"`

### Trap 2: Thermal Printer Offline / Paper Out
- **Symptom**: Cashier clicks "Print Bill", but printer does not feed paper.
- **Diagnostic Step**: Check printer paper status and verify raw TCP connection:
  `Test-NetConnection -ComputerName 192.168.1.150 -Port 9100`
- **Recovery**: Printer jobs are enqueued in Redis. Once paper is reloaded, the job queue resumes automatically. Click "Reprint Invoice" on the settled order card if needed.

### Trap 3: Token Invalidation / Instant 401 Unauthorized
- **Symptom**: Client requests immediately return HTTP 401 after restart.
- **Root Cause**: `JWT_SECRET` changed across server restarts, rendering existing browser tokens unverifiable.
- **Recovery**: Clear browser local storage keys `restaurantos_token` and `restaurantos_user`, or log in freshly via `/login`.

### Trap 4: Database Out-of-Sync with Prisma Client
- **Symptom**: `PrismaClientKnownRequestError: Table or column does not exist`.
- **Recovery**:
  ```bash
  npm --prefix services/api run prisma:generate
  npm --prefix services/api run prisma:migrate
  ```

---

## 2. Structured Log Format & Analysis

All API logs emit structured JSON with correlation IDs:
```json
{
  "timestamp": "2026-11-16T14:28:40.123Z",
  "level": "INFO",
  "context": "BillingService",
  "requestId": "req-9b821469-8b9a-4c91-9e73-b248eb9a0001",
  "userId": "e30f1469-8b9a-4c91-9e73-b248eb9a0005",
  "branchId": "b10f1469-8b9a-4c91-9e73-b248eb9a0001",
  "action": "ORDER_SETTLED",
  "orderId": "ORD-1028",
  "tender": "SPLIT",
  "amount": "1450.00"
}
```

---

## 3. Emergency Table Force-Release Procedure

If an order crashed during settlement and locked a table in `OCCUPIED` state:
```sql
-- Connect via psql to port 5433
-- Update table status to AVAILABLE
UPDATE "DiningTable"
SET "status" = 'AVAILABLE'
WHERE "name" = 'T-05' AND "branchId" = 'b10f1469-8b9a-4c91-9e73-b248eb9a0001';
```
Always document emergency overrides in the shift incident register.
