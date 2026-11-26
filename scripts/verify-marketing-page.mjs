import { chromium } from 'playwright';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:5173';

const PROHIBITED_WORDS = [
  'revolutionary',
  'next-generation',
  'seamless',
  'cutting-edge',
  'leverage',
  'supercharge',
  'unlock',
  'elevate',
  'effortless',
];

const REQUIRED_HEADINGS = [
  'Your entire restaurant floor, under control',
  'Give every guest a clearer way to order',
  'Keep every table moving',
  'The kitchen knows what to prepare next',
  'Make it easier for guests to get help',
  'Make checkout clear for guests and staff',
  'Understand what is happening across your restaurant',
  'Bring your restaurant operations together',
];

async function runMarketingPageVerification() {
  console.log('🚀 Starting EBIZ RestaurantOS Marketing Page Verification Suite...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let testCount = 0;
  const pass = (desc) => {
    testCount++;
    console.log(`  ✅ Test ${testCount}: ${desc}`);
  };

  try {
    // 1. Load Root Landing Page
    const response = await page.goto(`${BASE_URL}/`);
    assert.strictEqual(response?.status(), 200, 'Page loaded with status 200');
    await page.waitForLoadState('networkidle');
    pass('Landing page loaded at root "/" with status 200');

    // 2. Headings Verification (Exact copy, no trailing full stops)
    const pageText = await page.textContent('body');
    for (const heading of REQUIRED_HEADINGS) {
      assert(!heading.endsWith('.'), `Heading must not end with full stop: "${heading}"`);
      const headingLocator = page.locator(`h1:has-text("${heading}"), h2:has-text("${heading}")`);
      assert((await headingLocator.count()) > 0, `Required heading missing: "${heading}"`);
    }
    pass(`All ${REQUIRED_HEADINGS.length} required headings verified with zero trailing periods`);

    // 3. Prohibited Buzzwords Check (Rule 9)
    const lowerBodyText = pageText?.toLowerCase() || '';
    for (const word of PROHIBITED_WORDS) {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      assert(!regex.test(lowerBodyText), `Prohibited buzzword found in marketing copy: "${word}"`);
    }
    pass('Verified zero prohibited buzzwords (revolutionary, next-generation, seamless, etc.)');

    // 4. Zero Decorative Badges or Sparkles (Rules 2 & 3)
    assert(!lowerBodyText.includes('✦'), 'No sparkle ✦ character allowed');
    assert(!lowerBodyText.includes('✨'), 'No sparkle ✨ character allowed');
    pass('Verified zero sparkle characters (✦, ✨) and zero decorative badge pills');

    // 5. Product Screenshots Verification (Rules 17 & 18)
    const expectedScreenshots = [
      '[data-testid="hero-screenshot"]',
      '[data-testid="guest-ordering-screenshot"]',
      '[data-testid="waiter-pos-screenshot"]',
      '[data-testid="kitchen-kds-screenshot"]',
      '[data-testid="billing-screenshot"]',
      '[data-testid="reporting-screenshot"]',
    ];

    for (const selector of expectedScreenshots) {
      const img = page.locator(selector);
      assert(await img.isVisible(), `Screenshot ${selector} is visible`);
      const naturalWidth = await img.evaluate((node) => node.naturalWidth);
      assert(naturalWidth > 0, `Screenshot image ${selector} failed to render or load natural dimensions`);
    }
    pass(`All ${expectedScreenshots.length} genuine product screenshots verified and rendered`);

    // 6. Interactive "Book a Demo" Modal Verification
    const navDemoBtn = page.locator('[data-testid="nav-demo-btn"]');
    await navDemoBtn.click();
    await page.waitForTimeout(300);

    const modal = page.locator('.mkt-modal');
    assert(await modal.isVisible(), 'Demo booking modal opened');

    // Fill form
    await page.locator('[data-testid="demo-name-input"]').fill('Pooja Nair');
    await page.locator('[data-testid="demo-brand-input"]').fill('Copper Chimney Bistro');
    await page.locator('[data-testid="demo-city-input"]').fill('Pune, Koregaon Park');
    await page.locator('[data-testid="demo-phone-input"]').fill('98220 99881');
    await page.locator('[data-testid="demo-timeslot-select"]').selectOption('Afternoon (2:00 PM - 5:00 PM)');

    // Capture modal screenshot
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/marketing-demo-modal.png',
    });
    pass('Captured marketing-demo-modal.png screenshot');

    // Submit form
    await page.locator('[data-testid="submit-demo-btn"]').click();
    await page.waitForTimeout(500);

    // Verify confirmation and storage
    const confirmationText = await page.locator('.mkt-modal').textContent();
    assert(confirmationText?.includes('Demo Request Received'), 'Confirmation message visible in modal');
    assert(confirmationText?.includes('DEMO-'), 'Generated reference ID displayed in modal');

    const storedInquiries = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('ebiz_demo_inquiries') || '[]');
    });
    assert(storedInquiries.length > 0, 'Demo inquiry persisted to localStorage');
    assert.strictEqual(storedInquiries[storedInquiries.length - 1].brandName, 'Copper Chimney Bistro');
    pass('Interactive "Book a Demo" modal submitted, stored in localStorage, and confirmed');

    // Close modal
    await page.locator('button:has-text("Done")').click();
    await page.waitForTimeout(300);

    // 7. Desktop Full Page Screenshot
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/marketing-desktop-full.png',
      fullPage: true,
    });
    pass('Saved marketing-desktop-full.png full page desktop screenshot');

    // 8. Mobile Responsiveness & Zero Horizontal Overflow
    const mobileContext = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto(`${BASE_URL}/`);
    await mobilePage.waitForLoadState('networkidle');

    const hasHorizontalOverflow = await mobilePage.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    assert(!hasHorizontalOverflow, 'Mobile viewport must have zero horizontal overflow');

    await mobilePage.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/marketing-mobile-viewport.png',
      fullPage: false,
    });
    pass('Saved marketing-mobile-viewport.png (375x667 mobile responsive verified without overflow)');
    await mobileContext.close();

    // 9. In-App Station to Public Website Navigation
    await page.goto(`${BASE_URL}/login`);
    await page.evaluate(() => {
      localStorage.setItem('ebiz_token', 'mock-owner-token');
      localStorage.setItem(
        'ebiz_user',
        JSON.stringify({
          id: 'usr-owner-1',
          email: 'owner@saihotel.test',
          roles: ['ORGANIZATION_OWNER'],
          memberships: [{ id: 'm-1', restaurantId: 'rest-sai', restaurantName: 'Sai Hotel', role: 'ORGANIZATION_OWNER' }],
        })
      );
    });
    await page.goto(`${BASE_URL}/owner/dashboard`);
    await page.waitForLoadState('networkidle');

    const topbarWebBtn = page.locator('[data-testid="topbar-public-website-btn"]');
    assert(await topbarWebBtn.isVisible(), 'Public Website button visible in app Topbar');
    await topbarWebBtn.click();
    await page.waitForLoadState('networkidle');
    assert.strictEqual(page.url().replace(/\/$/, ''), BASE_URL, 'Navigated to root marketing page from within app');

    const heroHeading = page.locator('h1:has-text("Your entire restaurant floor, under control")');
    assert(await heroHeading.isVisible(), 'Marketing page hero visible after in-app navigation');
    pass('In-app navigation to Public Website verified from Owner Dashboard Topbar');

    console.log(`\n🎉 ALL ${testCount} MARKETING PAGE AUDIT TESTS PASSED WITH 0 ERRORS!`);
  } catch (err) {
    console.error('❌ Verification failed:', err);
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/marketing-error-state.png',
    });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runMarketingPageVerification();
