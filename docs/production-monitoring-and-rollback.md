# Production Monitoring, Health Checks & Rollback Plan

---

## 1. Health Checks & Synthetic Monitoring
- **API Health Endpoint**: `GET /api/v1/health` verifies PostgreSQL connection pool and Redis ping.
- **Frontend Uptime Check**: `GET /` verifies 200 OK and asset loading.
- **Background Queue Monitoring**: BullMQ / Redis latency tracking for delayed KOT tickets.

---

## 2. Zero-Downtime Rollback Procedure
If a production release anomaly is detected:
1. **Traffic Re-routing**: Point Cloudflare / load balancer to previous immutable container image.
2. **Database Schema Rollback**:
   - For backwards-compatible migrations: revert application code without schema alteration.
   - For breaking schema changes: restore point-in-time PostgreSQL backup:
     ```bash
     pg_restore -h <db_host> -U ebizprod -d ebiz_restaurantos --clean backups/pre_reset_backup_<timestamp>.dump
     ```
3. **Cache Eviction**: Flush Redis keys `ebiz:session:*` to force clean re-authentication.
4. **Maintenance Page**: Enable Cloudflare Worker maintenance page if downtime is required.
