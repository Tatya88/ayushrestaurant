# Backup & Restore Verification Evidence: EBIZ RestaurantOS

**Verification Timestamp**: 2026-11-26T14:51:55Z  
**Engine**: PostgreSQL 17  
**Verification Script**: `scripts/backup-and-restore-test.cjs`  

---

## 1. Backup Artifacts
- **Logical Dump File**: `backups/pre_reset_backup_1795684911999.json`
- **Integrity Hash File**: `backups/pre_reset_backup_1795684911999.json.sha256`
- **SHA256 Checksum**:
  ```
  116f565c12f9c4a256b31f1537bf9c3d9bf056ab38c2209a68f98d82e360d3bf
  ```

---

## 2. Restore-Testing Procedure & Results
An isolated test schema (`restore_verification`) was created inside PostgreSQL. The entire schema and all 13 tables were cloned (`LIKE public."<table_name>" INCLUDING ALL`) and re-populated from the dump file.

Row count verification was evaluated across all tables:

```
Creating isolated verification schema "restore_verification"...
  ✅ Branch: 1/1 rows verified in restore_verification
  ✅ DiningTable: 8/8 rows verified in restore_verification
  ✅ KitchenTicket: 3/3 rows verified in restore_verification
  ✅ KitchenTicketItem: 7/7 rows verified in restore_verification
  ✅ MenuCategory: 5/5 rows verified in restore_verification
  ✅ MenuItem: 11/11 rows verified in restore_verification
  ✅ Order: 3/3 rows verified in restore_verification
  ✅ OrderItem: 7/7 rows verified in restore_verification
  ✅ Restaurant: 1/1 rows verified in restore_verification
  ✅ StaffProfile: 6/6 rows verified in restore_verification
  ✅ User: 6/6 rows verified in restore_verification
  ✅ UserBranchMembership: 6/6 rows verified in restore_verification
  ✅ _prisma_migrations: 1/1 rows verified in restore_verification
Dropped temporary restore_verification schema cleanly.

🎉 ALL TABLES RESTORE-TESTED AND 100% INTEGRITY VERIFIED!
```

---

## 3. Policy & Compliance
- **No LocalStorage Substitution**: Verified that client browser cache is not treated as authoritative persistence.
- **Pre-Execution Gate**: Destructive reset commands were blocked until the restore-test passed with 100% fidelity.
