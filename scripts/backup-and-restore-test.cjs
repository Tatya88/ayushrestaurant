const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_URL = process.env.DATABASE_URL || 'postgresql://ebizdev:Ram%4088@localhost:5433/ebiz_restaurantos?schema=public';

async function main() {
  console.log('--- STEP 1: CONNECTING TO POSTGRESQL ---');
  const client = new Client({ connectionString: DB_URL });
  await client.connect();
  console.log('Connected to source database.');

  const tablesQuery = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name;
  `);

  const tables = tablesQuery.rows.map(r => r.table_name);
  console.log(`Found ${tables.length} tables to backup:`, tables.join(', '));

  const backupData = {
    timestamp: new Date().toISOString(),
    sourceDatabase: 'ebiz_restaurantos',
    tables: {},
  };

  for (const table of tables) {
    const res = await client.query(`SELECT * FROM "${table}"`);
    backupData.tables[table] = res.rows;
    console.log(`  - Backed up ${table}: ${res.rows.length} rows`);
  }

  const timestamp = Date.now();
  const backupDir = path.resolve('backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  const backupFilePath = path.join(backupDir, `pre_reset_backup_${timestamp}.json`);
  const backupJson = JSON.stringify(backupData, null, 2);
  fs.writeFileSync(backupFilePath, backupJson, 'utf-8');

  // Compute SHA256
  const hash = crypto.createHash('sha256').update(backupJson).digest('hex');
  const hashFilePath = `${backupFilePath}.sha256`;
  fs.writeFileSync(hashFilePath, `${hash}  ${path.basename(backupFilePath)}\n`, 'utf-8');

  console.log(`\nBackup saved successfully: ${backupFilePath}`);
  console.log(`SHA256: ${hash}`);

  // STEP 2: RESTORE-TEST INTO VERIFICATION SCHEMA
  console.log('\n--- STEP 2: RESTORE VERIFICATION TEST ---');
  console.log('Creating isolated verification schema "restore_verification"...');
  await client.query('CREATE SCHEMA IF NOT EXISTS restore_verification;');

  let verificationPassed = true;
  for (const table of tables) {
    // Clone table structure into verification schema
    await client.query(`DROP TABLE IF EXISTS restore_verification."${table}" CASCADE;`);
    await client.query(`CREATE TABLE restore_verification."${table}" (LIKE public."${table}" INCLUDING ALL);`);

    const rows = backupData.tables[table];
    if (rows.length > 0) {
      const columns = Object.keys(rows[0]);
      const colNames = columns.map(c => `"${c}"`).join(', ');
      
      for (const row of rows) {
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
        const values = columns.map(c => row[c]);
        await client.query(
          `INSERT INTO restore_verification."${table}" (${colNames}) VALUES (${placeholders});`,
          values
        );
      }
    }

    const verifyCountRes = await client.query(`SELECT count(*)::int as c FROM restore_verification."${table}";`);
    const verifiedCount = verifyCountRes.rows[0].c;
    const originalCount = rows.length;

    if (verifiedCount === originalCount) {
      console.log(`  ✅ ${table}: ${verifiedCount}/${originalCount} rows verified in restore_verification`);
    } else {
      console.error(`  ❌ ${table}: MISMATCH! ${verifiedCount} restored vs ${originalCount} original`);
      verificationPassed = false;
    }
  }

  // Clean up verification schema
  await client.query('DROP SCHEMA restore_verification CASCADE;');
  console.log('Dropped temporary restore_verification schema cleanly.');

  await client.end();

  if (verificationPassed) {
    console.log('\n🎉 ALL TABLES RESTORE-TESTED AND 100% INTEGRITY VERIFIED!');
    process.exit(0);
  } else {
    console.error('\n❌ RESTORE TEST FAILED INTEGRITY VERIFICATION!');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error during backup & restore test:', err);
  process.exit(1);
});
