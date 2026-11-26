const { Client } = require('pg');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

const DB_URL = process.env.DATABASE_URL || 'postgresql://ebizdev:Ram%4088@localhost:5433/ebiz_restaurantos?schema=public';

// Generate strong cryptographic 24-char password
function generateSecurePassword() {
  return crypto.randomBytes(18).toString('base64url');
}

const ROLES = [
  { role: 'PLATFORM_ADMIN', email: 'admin.demo@ebiz-restaurantos.internal', firstName: 'Demo', lastName: 'Administrator', department: 'MANAGEMENT' },
  { role: 'ORGANIZATION_OWNER', email: 'owner.demo@ebiz-restaurantos.internal', firstName: 'Demo', lastName: 'Owner', department: 'MANAGEMENT' },
  { role: 'BRANCH_MANAGER', email: 'manager.demo@ebiz-restaurantos.internal', firstName: 'Demo', lastName: 'Manager', department: 'MANAGEMENT' },
  { role: 'CASHIER', email: 'cashier.demo@ebiz-restaurantos.internal', firstName: 'Demo', lastName: 'Cashier', department: 'CASHIER' },
  { role: 'WAITER', email: 'waiter.demo@ebiz-restaurantos.internal', firstName: 'Demo', lastName: 'Waiter', department: 'SERVICE_WAITER' },
  { role: 'KITCHEN_STAFF', email: 'chef.demo@ebiz-restaurantos.internal', firstName: 'Demo', lastName: 'Chef', department: 'KITCHEN' },
];

async function run() {
  const client = new Client({ connectionString: DB_URL });
  await client.connect();
  console.log('Connected to PostgreSQL for Clean-Slate Reset & Demo Seeding.');

  try {
    await client.query('BEGIN;');

    console.log('\n--- 1. EXECUTING SCOPED DELETION IN FOREIGN-KEY ORDER ---');
    await client.query('DELETE FROM "KitchenTicketItem";');
    console.log('  ✓ Deleted KitchenTicketItem');
    await client.query('DELETE FROM "KitchenTicket";');
    console.log('  ✓ Deleted KitchenTicket');
    await client.query('DELETE FROM "OrderItem";');
    console.log('  ✓ Deleted OrderItem');
    await client.query('DELETE FROM "Order";');
    console.log('  ✓ Deleted Order');
    await client.query('DELETE FROM "DiningTable";');
    console.log('  ✓ Deleted DiningTable');
    await client.query('DELETE FROM "StaffProfile";');
    console.log('  ✓ Deleted StaffProfile');
    await client.query('DELETE FROM "UserBranchMembership";');
    console.log('  ✓ Deleted UserBranchMembership');
    await client.query('DELETE FROM "User";');
    console.log('  ✓ Deleted User');
    await client.query('DELETE FROM "MenuItem";');
    console.log('  ✓ Deleted MenuItem');
    await client.query('DELETE FROM "MenuCategory";');
    console.log('  ✓ Deleted MenuCategory');
    await client.query('DELETE FROM "Branch";');
    console.log('  ✓ Deleted Branch');
    await client.query('DELETE FROM "Restaurant";');
    console.log('  ✓ Deleted Restaurant (Sai Hotel purged)');

    console.log('\n--- 2. PROVISIONING FRESH DEMO TENANT: RestaurantOS Demo Kitchen ---');
    const restaurantId = 'd3b07340-0001-4000-8000-000000000001';
    await client.query(`
      INSERT INTO "Restaurant" (id, name, slug, "isActive", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, NOW(), NOW());
    `, [restaurantId, 'RestaurantOS Demo Kitchen', 'demo-kitchen', true]);
    console.log('  ✓ Created Restaurant: RestaurantOS Demo Kitchen');

    const branchId = 'd3b07340-0002-4000-8000-000000000002';
    await client.query(`
      INSERT INTO "Branch" (id, "restaurantId", name, code, address, phone, "isActive", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW());
    `, [
      branchId,
      restaurantId,
      'Flagship Demo Outlet',
      'DEMO-HQ-01',
      'Plot 42, Innovation Techno Park, Demo Sector, Tech City 560100',
      '+91 20 5550 0199',
      true,
    ]);
    console.log('  ✓ Created Branch: Flagship Demo Outlet (DEMO-HQ-01)');

    console.log('\n--- 3. CREATING DEMO USERS WITH UNIQUE CRYPTOGRAPHIC PASSWORDS ---');
    const vault = {
      tenant: 'RestaurantOS Demo Kitchen',
      generatedAt: new Date().toISOString(),
      accounts: [],
    };

    for (const r of ROLES) {
      const plainPassword = generateSecurePassword();
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(plainPassword, salt);
      const userId = crypto.randomUUID();

      await client.query(`
        INSERT INTO "User" (id, email, "passwordHash", "firstName", "lastName", "isActive", "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW());
      `, [userId, r.email, passwordHash, r.firstName, r.lastName, true]);

      const membershipId = crypto.randomUUID();
      await client.query(`
        INSERT INTO "UserBranchMembership" (id, "userId", "restaurantId", "branchId", role, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW());
      `, [membershipId, userId, restaurantId, branchId, r.role]);

      const profileId = crypto.randomUUID();
      const empIndex = vault.accounts.length + 1;
      const empCode = `DEMO-EMP-00${empIndex}`;
      await client.query(`
        INSERT INTO "StaffProfile" (
          id, "userId", "fullName", "employeeCode", department, "employmentStatus", "dutyStatus", "createdAt", "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW());
      `, [profileId, userId, `${r.firstName} ${r.lastName}`, empCode, r.department, 'ACTIVE', 'OFF_DUTY']);

      vault.accounts.push({
        role: r.role,
        email: r.email,
        name: `${r.firstName} ${r.lastName}`,
        department: r.department,
        temporaryPassword: plainPassword,
      });

      console.log(`  ✓ Provisioned ${r.role}: ${r.email} [Secure 24-char credentials generated]`);
    }

    console.log('\n--- 4. SEEDING VERIFIED DEMO DINING TABLES ---');
    const demoTables = [
      { name: 'Table D-01', capacity: 2, floor: 'Ground Floor' },
      { name: 'Table D-02', capacity: 4, floor: 'Ground Floor' },
      { name: 'Table D-03', capacity: 4, floor: 'Ground Floor' },
      { name: 'Table D-04', capacity: 6, floor: 'Ground Floor' },
      { name: 'Table D-05', capacity: 4, floor: 'Family Lounge' },
      { name: 'Table D-06', capacity: 6, floor: 'Family Lounge' },
      { name: 'Table D-07', capacity: 4, floor: 'Terrace Garden' },
      { name: 'Table D-08', capacity: 8, floor: 'Terrace Garden' },
    ];

    for (const t of demoTables) {
      await client.query(`
        INSERT INTO "DiningTable" (id, "restaurantId", "branchId", name, capacity, status, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW());
      `, [crypto.randomUUID(), restaurantId, branchId, t.name, t.capacity, 'AVAILABLE']);
      console.log(`  ✓ Created DiningTable: ${t.name} (${t.capacity} seats, ${t.floor})`);
    }

    console.log('\n--- 5. SEEDING CURATED DEMO MENU CATEGORIES & ITEMS ---');
    const categories = [
      { name: 'Starters', sortOrder: 1 },
      { name: 'Main Course', sortOrder: 2 },
      { name: 'Tandoori Breads', sortOrder: 3 },
      { name: 'Desserts', sortOrder: 4 },
      { name: 'Beverages', sortOrder: 5 },
    ];

    const categoryMap = {};
    for (const c of categories) {
      const catId = crypto.randomUUID();
      await client.query(`
        INSERT INTO "MenuCategory" (id, "restaurantId", name, "sortOrder", "isActive", "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW());
      `, [catId, restaurantId, c.name, c.sortOrder, true]);
      categoryMap[c.name] = catId;
      console.log(`  ✓ Created Category: ${c.name}`);
    }

    const demoItems = [
      { name: 'Paneer Tikka Angara', category: 'Starters', price: 280, isVeg: true },
      { name: 'Crispy Veg Spring Rolls', category: 'Starters', price: 220, isVeg: true },
      { name: 'Tandoori Chicken Wings', category: 'Starters', price: 340, isVeg: false },
      { name: 'Paneer Butter Masala', category: 'Main Course', price: 320, isVeg: true },
      { name: 'Dal Makhani Special', category: 'Main Course', price: 260, isVeg: true },
      { name: 'Butter Chicken Gourmet', category: 'Main Course', price: 420, isVeg: false },
      { name: 'Butter Naan', category: 'Tandoori Breads', price: 50, isVeg: true },
      { name: 'Garlic Roti', category: 'Tandoori Breads', price: 40, isVeg: true },
      { name: 'Gulab Jamun with Rabri', category: 'Desserts', price: 150, isVeg: true },
      { name: 'Kesar Matka Kulfi', category: 'Desserts', price: 180, isVeg: true },
      { name: 'Fresh Lime Soda', category: 'Beverages', price: 90, isVeg: true },
    ];

    for (const item of demoItems) {
      const itemId = crypto.randomUUID();
      await client.query(`
        INSERT INTO "MenuItem" (
          id, "restaurantId", "categoryId", name, description, price, "isAvailable", "isVegetarian", "createdAt", "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW());
      `, [
        itemId,
        restaurantId,
        categoryMap[item.category],
        item.name,
        `Chef's signature preparation of ${item.name}`,
        item.price,
        true,
        item.isVeg,
      ]);
    }
    console.log(`  ✓ Seeded ${demoItems.length} curated demo menu items.`);

    await client.query('COMMIT;');
    console.log('\n--- TRANSACTION COMMITTED SUCCESSFULLY! ---');

    // Save secure credential vault
    const vaultPath = path.resolve('backups', 'owner-credentials-vault.json');
    fs.writeFileSync(vaultPath, JSON.stringify(vault, null, 2), 'utf-8');
    console.log(`\n🔒 Owner Credential Vault generated: ${vaultPath}`);

  } catch (err) {
    await client.query('ROLLBACK;');
    console.error('Fatal reset error. Rolled back transaction:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
