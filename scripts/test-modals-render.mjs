import { chromium } from 'playwright';

async function test() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Go to waiter page
  await page.goto('http://localhost:5173/waiter', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click on a table card to select it
  const tableCard = page.locator('div:has-text("Table T-01"), div:has-text("T-01")').first();
  if (await tableCard.isVisible()) {
    await tableCard.click();
    await page.waitForTimeout(600);
  }

  // Click Transfer Table button
  const transferBtn = page.locator('button:has-text("Transfer Table")').first();
  if (await transferBtn.isVisible()) {
    await transferBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/current-transfer-modal.png' });
    console.log('Captured current-transfer-modal.png');
    // close
    const closeBtn = page.locator('button:has-text("Cancel")').first();
    if (await closeBtn.isVisible()) await closeBtn.click();
    await page.waitForTimeout(400);
  } else {
    console.log('transferBtn not visible');
  }

  // Click Merge Tables button
  const mergeBtn = page.locator('button:has-text("Merge Tables")').first();
  if (await mergeBtn.isVisible()) {
    await mergeBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/current-merge-modal.png' });
    console.log('Captured current-merge-modal.png');
    const closeBtn = page.locator('button:has-text("Cancel")').first();
    if (await closeBtn.isVisible()) await closeBtn.click();
    await page.waitForTimeout(400);
  } else {
    console.log('mergeBtn not visible');
  }

  // Go to /kitchen/live
  await page.goto('http://localhost:5173/kitchen/live', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/current-kitchen-live.png' });
  console.log('Captured current-kitchen-live.png');

  await browser.close();
}

test().catch(console.error);
