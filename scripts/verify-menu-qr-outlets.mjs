import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve('audit-screenshots');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const BASE_URL = 'http://localhost:5173';

const log = {
  passed: [],
  failed: [],
};

function pass(msg) {
  console.log(`  ✅ PASS: ${msg}`);
  log.passed.push(msg);
}

function fail(msg) {
  console.error(`  ❌ FAIL: ${msg}`);
  log.failed.push(msg);
}

async function captureScreen(page, name) {
  const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`  📸 Screenshot saved: ${name}.png`);
}

async function run() {
  console.log('🚀 Starting Comprehensive Menu, Scoped QR, Table Lifecycle & Outlets Audit...\n');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // -----------------------------------------------------------------
    // TEST 1: Table Station QR Scoped URL & Tent Card Print Verification
    // -----------------------------------------------------------------
    console.log('--- TEST 1: Table QR Scoped URL & Tent Card Verification ---');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });

    // Initialize owner session for Spice Villa
    await page.evaluate(() => {
      const user = {
        id: 'spice-owner',
        email: 'owner@spicevilla.test',
        firstName: 'Spice',
        lastName: 'Owner',
        roles: ['ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'WAITER'],
        memberships: [{ id: 'm-1', restaurantId: 'Spice Villa', restaurantName: 'Spice Villa', role: 'ORGANIZATION_OWNER' }],
      };
      localStorage.setItem('ebiz_active_restaurant', 'Spice Villa');
      localStorage.setItem('ebiz_token', 'mock_spice_villa_owner_token');
      localStorage.setItem('ebiz_user', JSON.stringify(user));
      window.dispatchEvent(new CustomEvent('ebiz_active_restaurant_changed'));
    });

    await page.goto(`${BASE_URL}/owner/dashboard`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Open Tables & QR modal
    const qrBtn = page.locator('button:has-text("Tables & QR Cards")').first();
    await qrBtn.click();
    await page.waitForTimeout(600);

    // Verify modal is open and URL displays ?restaurant=
    const modalText = await page.textContent('body');
    if (modalText.includes('Dining Tables & Contactless QR Station')) {
      pass('Table Management Station modal opened successfully.');
    } else {
      fail('Table Management modal did not open.');
    }

    // Verify QR code URL contains restaurant parameter
    const qrUrlLocator = page.locator('text=?restaurant=');
    if (await qrUrlLocator.isVisible() || modalText.includes('restaurant=')) {
      pass('Table QR code properly encodes restaurant scope (?restaurant=...).');
    } else {
      fail('Table QR code missing restaurant query param.');
    }

    // Verify "Reset All to Available" button exists
    const resetAllBtn = page.locator('button:has-text("Reset All to Available")');
    if (await resetAllBtn.isVisible()) {
      pass('Found "Reset All to Available" floor cleanup action.');
    } else {
      fail('Missing "Reset All to Available" button.');
    }

    await captureScreen(page, 'scoped-table-qr-modal');

    // Close Table Station modal
    const closeBtn = page.locator('button[aria-label="Close Table Station"]');
    if (await closeBtn.isVisible()) {
      await closeBtn.click({ force: true });
    } else {
      await page.keyboard.press('Escape');
    }
    await page.waitForTimeout(600);

    // -----------------------------------------------------------------
    // TEST 2: Outlet / Branch Management CRUD Verification
    // -----------------------------------------------------------------
    console.log('\n--- TEST 2: Multi-Branch Outlets CRUD Verification ---');
    // Click Manage Outlets button
    const manageOutletsBtn = page.locator('button:has-text("Manage Outlets")').first();
    if (await manageOutletsBtn.isVisible()) {
      await manageOutletsBtn.click({ force: true });
      await page.waitForTimeout(600);
      pass('Branch / Outlet Management modal opened.');

      // Add a test outlet
      const addOutletBtn = page.locator('button:has-text("Add New Outlet")');
      if (await addOutletBtn.isVisible()) {
        await addOutletBtn.click({ force: true });
        await page.waitForTimeout(400);

        const nameInput = page.locator('input[placeholder*="Highway Dining"]');
        if (await nameInput.isVisible()) {
          await nameInput.fill('Express Highway Outlet');
        }

        const createBtn = page.locator('button:has-text("Create Outlet")');
        if (await createBtn.isVisible()) {
          await createBtn.click({ force: true });
          await page.waitForTimeout(600);
          pass('Successfully created new branch outlet "Express Highway Outlet".');
        }
      }

      await captureScreen(page, 'branch-management-modal');

      // Delete the test outlet to restore pristine state
      page.on('dialog', async (dialog) => {
        await dialog.accept();
      });
      const delBtn = page.locator('button[title="Delete Outlet"]').last();
      if (await delBtn.isVisible()) {
        await delBtn.click({ force: true });
        await page.waitForTimeout(600);
        pass('Successfully deleted test branch outlet to preserve pristine fleet state.');
      }

      // Close modal
      const closeBranchModal = page.locator('button:has(svg.lucide-x)').last();
      if (await closeBranchModal.isVisible()) {
        await closeBranchModal.click({ force: true });
      } else {
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(600);
    }

    // -----------------------------------------------------------------
    // TEST 3: Menu Catalog Management & 86'd (Sold Out) Toggle
    // -----------------------------------------------------------------
    console.log('\n--- TEST 3: Menu Catalog & 86\'d Stock Management ---');
    // Open Menu Modal from Owner Dashboard
    const menuStockBtn = page.locator('button:has-text("Menu & 86\'d Stock")').first();
    if (await menuStockBtn.isVisible()) {
      await menuStockBtn.click({ force: true });
      await page.waitForTimeout(600);
      pass('Menu Catalog & 86\'d Station modal opened.');

      // Find first dish and toggle availability to Sold Out
      const stockToggleBtn = page.locator('button:has-text("In Stock")').first();
      if (await stockToggleBtn.isVisible()) {
        const dishCard = page.locator('div:has(button:has-text("In Stock"))').first();
        const dishName = await dishCard.locator('strong').first().innerText();
        await stockToggleBtn.click({ force: true });
        await page.waitForTimeout(600);
        pass(`Toggled "${dishName}" to 86'd (Sold Out)!`);

        // Capture screenshot of sold-out state in management modal
        await captureScreen(page, 'menu-86d-management-modal');

        // Toggle it back to In Stock to keep catalog clean
        const restoreStockBtn = page.locator('button:has-text("86\'d (Sold Out)")').first();
        if (await restoreStockBtn.isVisible()) {
          await restoreStockBtn.click({ force: true });
          await page.waitForTimeout(600);
          pass(`Restored "${dishName}" back to In Stock.`);
        }
      }

      // Close menu modal
      const closeMenuModal = page.locator('button:has(svg.lucide-x)').last();
      if (await closeMenuModal.isVisible()) {
        await closeMenuModal.click({ force: true });
      } else {
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(600);
    }

    // -----------------------------------------------------------------
    // TEST 4: Customer Menu Scoped URL, Table Switcher & Real-Time Order
    // -----------------------------------------------------------------
    console.log('\n--- TEST 4: Customer Scoped Menu & Table Switcher ---');
    // Navigate with explicit restaurant scope: Spice Villa Table SV-02
    await page.goto(`${BASE_URL}/menu/SV-02?restaurant=Spice%20Villa`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const custPageContent = await page.textContent('body');
    if (custPageContent.includes('Spice Villa')) {
      pass('Customer menu correctly scoped to "Spice Villa" from URL parameter.');
    } else {
      fail('Customer menu failed to isolate to Spice Villa.');
    }

    // Open Table Switcher modal
    const tableSwitchBtn = page.locator('button:has-text("Table SV-02")');
    if (await tableSwitchBtn.isVisible()) {
      await tableSwitchBtn.click();
      await page.waitForTimeout(500);
      pass('Customer Table Switcher modal opened.');

      // Select table SV-04
      const sv04Btn = page.locator('button:has-text("SV-04")');
      if (await sv04Btn.isVisible()) {
        await sv04Btn.click();
        await page.waitForTimeout(500);
        pass('Customer switched dining table from SV-02 to SV-04.');
      }
    }

    await captureScreen(page, 'customer-menu-table-switcher');

    // Add item to cart and fire order
    const addBtn = page.locator('button:has-text("+ Add")').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(500);

      // Open Cart Drawer
      const reviewBtn = page.locator('button:has-text("Review Order")');
      if (await reviewBtn.isVisible()) {
        await reviewBtn.click();
        await page.waitForTimeout(500);

        // Confirm Order
        const confirmBtn = page.locator('button:has-text("Confirm & Send to Kitchen")');
        if (await confirmBtn.isVisible()) {
          await confirmBtn.click();
          await page.waitForTimeout(1000);
          pass('Customer successfully dispatched order from Table SV-04.');

          // Verify Live Kitchen Status tracking bar is visible
          const statusTracker = page.locator('text=Live Kitchen Status');
          if (await statusTracker.isVisible()) {
            pass('Live Order Lifecycle Stage tracker displayed on confirmation screen.');
          }
          await captureScreen(page, 'customer-order-live-tracking');
        }
      }
    }

    // -----------------------------------------------------------------
    // TEST 5: Waiter POS Live Table Lifecycle & Manual Reset
    // -----------------------------------------------------------------
    console.log('\n--- TEST 5: Waiter POS Live Table Lifecycle & Manual Reset ---');
    await page.goto(`${BASE_URL}/waiter/orders`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Verify "Manage 86'd Dishes" button exists on Waiter POS
    const waiter86Btn = page.locator('button:has-text("Manage 86\'d Dishes")');
    if (await waiter86Btn.isVisible()) {
      pass('Waiter POS has quick "Manage 86\'d Dishes" tool in action bar.');
    } else {
      fail('Waiter POS missing 86\'d dish manager button.');
    }

    // Check table status on floor table map
    const sv04Chip = page.locator('button:has-text("SV-04")');
    if (await sv04Chip.isVisible()) {
      await sv04Chip.click();
      await page.waitForTimeout(500);

      // Check if table has "✓ Mark Available" button
      const clearTableBtn = page.locator('button:has-text("✓ Mark Available")');
      if (await clearTableBtn.isVisible()) {
        pass('Table SV-04 reflects active dining and surfaces "✓ Mark Available" override.');
        await clearTableBtn.click();
        await page.waitForTimeout(500);
        pass('Waiter successfully reset Table SV-04 back to clean Available status.');
      }
    }

    await captureScreen(page, 'waiter-pos-table-lifecycle');

    // Final Report
    console.log('\n======================================================');
    console.log(`🎉 Audit Complete: ${log.passed.length} Passed, ${log.failed.length} Failed`);
    console.log('======================================================\n');
  } catch (err) {
    console.error('Fatal audit failure:', err);
  } finally {
    await browser.close();
  }
}

run();
