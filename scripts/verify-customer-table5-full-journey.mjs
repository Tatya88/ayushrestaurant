import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac';

async function run() {
  console.log('🚀 Starting Comprehensive Customer Table 5 & UI/UX Verification...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

  // Set up authentication for staff routes in localStorage
  await context.addInitScript(() => {
    localStorage.setItem('ebiz_token', 'demo_admin_token');
    localStorage.setItem('ebiz_user', JSON.stringify({
      id: 'usr-admin-1',
      name: 'Super Admin',
      email: 'admin@ebizpos.test',
      roles: ['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'WAITER'],
      role: 'PLATFORM_ADMIN',
    }));
    localStorage.setItem('ebiz_active_restaurant', 'Sai Hotel');
  });

  const page = await context.newPage();

  // Step 1: Navigate to Customer Menu for Table 5
  console.log('📍 Navigating to Table 5 Menu (http://localhost:5173/menu/T-05)...');
  await page.goto('http://localhost:5173/menu/T-05', { waitUntil: 'networkidle' });

  // Verify header and table indicator
  const title = await page.textContent('h1');
  console.log('  Restaurant Name:', title);
  if (!title?.includes('Sai Hotel')) throw new Error('Expected Sai Hotel as restaurant');

  // Verify allergy, spice, deal badges are rendered
  const spiceBadges = await page.$$('text=🌶️');
  console.log(`  Found ${spiceBadges.length} spice badges on dishes`);
  if (spiceBadges.length === 0) throw new Error('Spice badges not found on dishes');

  // Screenshot 1: Customer Menu with Dish Details
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-menu-details.png') });
  console.log('  📸 Saved table5-menu-details.png');

  // Step 2: Open Wi-Fi Modal & Check Credentials
  console.log('📶 Testing Guest Wi-Fi access...');
  await page.click('[data-testid="banner-wifi-btn"]');
  await page.waitForSelector('[data-testid="customer-wifi-modal"]');
  const wifiContent = await page.textContent('[data-testid="customer-wifi-modal"]');
  if (!wifiContent?.includes('SaiHotel_Guest5G') || !wifiContent?.includes('SaiGuest@2026')) {
    throw new Error('Wi-Fi modal missing credentials');
  }
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-wifi-modal.png') });
  console.log('  📸 Saved table5-wifi-modal.png');
  // Close Wi-Fi modal
  await page.click('[data-testid="customer-wifi-modal"] button:has-text("Copy Wi-Fi Password")');
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await page.click('body', { position: { x: 10, y: 10 } });

  // Step 3: Open Foodie Trivia Mini-Game
  console.log('🎮 Testing Foodie Trivia mini-game...');
  await page.click('[data-testid="banner-trivia-btn"]');
  await page.waitForSelector('[data-testid="customer-game-modal"]');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-trivia-modal.png') });
  console.log('  📸 Saved table5-trivia-modal.png');

  // Answer question 1
  const optionBtn = await page.locator('[data-testid="customer-game-modal"] button:has-text("Slow-churned White Butter")');
  if (await optionBtn.count() > 0) {
    await optionBtn.click();
    console.log('  Selected correct answer for Q1');
  }
  // Close Trivia modal
  await page.click('[data-testid="customer-game-modal"] button svg');

  // Step 4: 1-Tap Waiter Call
  console.log('🔔 Testing 1-Tap Waiter Call...');
  await page.click('[data-testid="banner-waiter-btn"]');
  await page.waitForSelector('text=Floor Captain alerted');
  const alertText = await page.textContent('text=Floor Captain alerted');
  console.log('  Waiter Alert:', alertText);

  // Step 5: Verify Floor Map reflects Waiter Call in Waiter Order Module
  console.log('🗺️ Verifying Floor Map Alert in Waiter Orders (/waiter/orders)...');
  const waiterPage = await context.newPage();
  await waiterPage.goto('http://localhost:5173/waiter/orders', { waitUntil: 'networkidle' });
  const floorAlert = await waiterPage.textContent('text=Floor Service Alert: Table T-05');
  console.log('  Floor map detected call:', floorAlert);
  if (!floorAlert?.includes('Table T-05')) throw new Error('Waiter floor map did not detect Table T-05 call');
  await waiterPage.screenshot({ path: path.join(ARTIFACT_DIR, 'waiter-floor-t05-alert.png') });
  console.log('  📸 Saved waiter-floor-t05-alert.png');

  // Step 6: Test Table Merge and Table Transfer Modals for clean styling
  console.log('✨ Testing Table Merge and Table Transfer Modal aesthetics...');
  // Click Merge Tables button
  await waiterPage.click('button:has-text("Merge Tables")');
  await waiterPage.waitForSelector('[data-testid="table-merge-modal"]');
  await waiterPage.screenshot({ path: path.join(ARTIFACT_DIR, 'styled-table-merge-modal.png') });
  console.log('  📸 Saved styled-table-merge-modal.png');
  await waiterPage.keyboard.press('Escape');
  await waiterPage.click('body', { position: { x: 10, y: 10 } });

  // Click Transfer Table button
  await waiterPage.click('button:has-text("Transfer Table")');
  await waiterPage.waitForSelector('[data-testid="table-transfer-modal"]');
  await waiterPage.screenshot({ path: path.join(ARTIFACT_DIR, 'styled-table-transfer-modal.png') });
  console.log('  📸 Saved styled-table-transfer-modal.png');
  await waiterPage.keyboard.press('Escape');
  await waiterPage.close();

  // Step 7: Place an Order from Table 5
  console.log('🍲 Placing Order from Table 5...');
  // Add first dish
  const addBtn = await page.locator('button:has-text("+ Add")').first();
  await addBtn.click();
  // View cart
  await page.click('button:has-text("View Order")');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-cart-drawer.png') });
  console.log('  📸 Saved table5-cart-drawer.png');

  // Confirm order to kitchen
  await page.click('button:has-text("Confirm & Fire to Kitchen")');
  await page.waitForSelector('[data-testid="customer-order-confirmed-card"]');
  console.log('  Order Confirmed Screen displayed!');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-order-confirmed-screen.png') });
  console.log('  📸 Saved table5-order-confirmed-screen.png');

  // Step 8: Test Table-Side Split Bill & Tip & Checkout
  console.log('💳 Testing Table-Side Bill Split & Checkout...');
  await page.click('[data-testid="btn-open-split-pay"]');
  await page.waitForSelector('[data-testid="customer-split-pay-modal"]');
  
  // Select 2 guests
  await page.click('[data-testid="customer-split-pay-modal"] button:has-text("2 Guests")');
  // Select 10% tip
  await page.click('[data-testid="customer-split-pay-modal"] button:has-text("10%")');
  // Select Google Pay
  await page.click('[data-testid="customer-split-pay-modal"] button:has-text("Google Pay")');
  
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-split-bill-modal.png') });
  console.log('  📸 Saved table5-split-bill-modal.png');

  // Submit payment & email receipt
  await page.click('[data-testid="btn-submit-split-pay"]');
  await page.waitForSelector('text=Payment & Receipt Complete!');
  console.log('  Payment and email receipt processed!');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-payment-receipt-success.png') });
  console.log('  📸 Saved table5-payment-receipt-success.png');
  await page.click('[data-testid="customer-split-pay-modal"] button:has-text("Close")');

  // Step 9: Test 1-Tap Review
  console.log('⭐ Testing 1-Tap Review...');
  await page.click('[data-testid="btn-open-review"]');
  await page.waitForSelector('[data-testid="customer-review-modal"]');
  await page.click('[data-testid="customer-review-modal"] button:has-text("Delicious Food")');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'table5-review-modal.png') });
  console.log('  📸 Saved table5-review-modal.png');
  await page.click('[data-testid="btn-submit-review"]');
  await page.waitForSelector('text=Thank You for Your Review!');
  console.log('  Review successfully submitted!');

  await browser.close();
  console.log('✅ ALL VERIFICATIONS COMPLETED SUCCESSFULLY with 100% PASS!');
}

run().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
