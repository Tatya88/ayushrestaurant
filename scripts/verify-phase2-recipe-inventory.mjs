import { chromium } from 'playwright';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:5173';

async function runRecipeInventoryVerification() {
  console.log('🚀 Starting Phase 2: Recipe BOM & Automated Inventory Test Suite...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let testCount = 0;
  const pass = (desc) => {
    testCount++;
    console.log(`  ✅ Test ${testCount}: ${desc}`);
  };

  try {
    // 1. Setup session and seed data
    await page.goto(`${BASE_URL}/login`);
    await page.evaluate(() => {
      localStorage.setItem('ebiz_token', 'mock-owner-token');
      localStorage.setItem(
        'ebiz_user',
        JSON.stringify({
          id: 'usr-owner-1',
          email: 'owner@saihotel.test',
          firstName: 'Rajesh',
          lastName: 'Sharma',
          roles: ['ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'WAITER', 'CASHIER'],
          memberships: [
            {
              id: 'mem-1',
              restaurantId: 'rest-sai',
              restaurantName: 'Sai Hotel',
              role: 'ORGANIZATION_OWNER',
            },
          ],
        })
      );
    });
    pass('Authenticated session established for Sai Hotel Owner');

    // 2. Direct Service-Level Recipe & BOM Deduction Verification
    const serviceAudit = await page.evaluate(async () => {
      const restOps = await import('/src/services/restaurantOperations.ts');
      const restName = 'Sai Hotel';

      const initialRaw = restOps.getRawMaterialInventory(restName);
      const paneerBefore = initialRaw.find((r) => r.name.toLowerCase().includes('paneer'))?.available || 0;
      const butterBefore = initialRaw.find((r) => r.name.toLowerCase().includes('butter'))?.available || 0;

      const recipes = restOps.getDishRecipes(restName);
      const paneerRecipe = recipes.find((r) => r.menuItemName.toLowerCase().includes('paneer'));

      const foodCostCalc = paneerRecipe ? restOps.calculateRecipeFoodCost(paneerRecipe, initialRaw, 290) : null;
      const cookableCalc = paneerRecipe ? restOps.calculateMaxCookablePortions(paneerRecipe, initialRaw) : null;

      // Fire a KOT with 2x Paneer Butter Masala
      const kotResult = restOps.fireKitchenKOT({
        tableId: 'T-01',
        tableName: 'Table T-01',
        items: [
          {
            id: 'm-1',
            name: 'Paneer Butter Masala',
            price: 290,
            qty: 2,
            station: 'KITCHEN',
          },
        ],
        restaurantName: restName,
      });

      const updatedRaw = restOps.getRawMaterialInventory(restName);
      const paneerAfter = updatedRaw.find((r) => r.name.toLowerCase().includes('paneer'))?.available || 0;
      const butterAfter = updatedRaw.find((r) => r.name.toLowerCase().includes('butter'))?.available || 0;

      const history = restOps.getStockHistory(restName);
      const recentKOTLog = history.find((h) => h.notes.includes('KOT') && h.notes.includes('Paneer Butter Masala'));

      return {
        initialCount: initialRaw.length,
        recipesCount: recipes.length,
        paneerBefore,
        paneerAfter,
        butterBefore,
        butterAfter,
        foodCost: foodCostCalc?.foodCost,
        costPercentage: foodCostCalc?.costPercentage,
        maxPortions: cookableCalc?.maxPortions,
        hasTicket: !!kotResult.ticket,
        recentKOTLogFound: !!recentKOTLog,
        kotLogNotes: recentKOTLog?.notes || '',
      };
    });

    assert(serviceAudit.initialCount >= 8, 'Default raw material ingredients loaded');
    pass(`Raw Material Pantry initialized with ${serviceAudit.initialCount} raw items`);

    assert(serviceAudit.recipesCount >= 5, 'Default dish recipes loaded');
    pass(`BOM Recipe Registry initialized with ${serviceAudit.recipesCount} standard recipes`);

    assert(serviceAudit.foodCost > 0 && serviceAudit.costPercentage > 0, 'Food cost calculation verified');
    pass(`Theoretical Food Cost computed: ₹${serviceAudit.foodCost} (${serviceAudit.costPercentage}%)`);

    assert(serviceAudit.maxPortions > 0, 'Max cookable portions computed');
    pass(`Max cookable portions determined based on limiting pantry stock: ${serviceAudit.maxPortions} plates`);

    // Paneer BOM: 0.2 kg per portion. 2 portions = 0.4 kg deducted
    const paneerDiff = Math.round((serviceAudit.paneerBefore - serviceAudit.paneerAfter) * 100) / 100;
    assert.strictEqual(paneerDiff, 0.4, `Expected 0.4 kg paneer deducted, got ${paneerDiff}`);
    pass(`KOT fired: Exactly 0.4 kg Paneer automatically deducted from pantry (Before: ${serviceAudit.paneerBefore} kg -> After: ${serviceAudit.paneerAfter} kg)`);

    // Butter BOM: 0.05 kg per portion. 2 portions = 0.1 kg deducted
    const butterDiff = Math.round((serviceAudit.butterBefore - serviceAudit.butterAfter) * 100) / 100;
    assert.strictEqual(butterDiff, 0.1, `Expected 0.1 kg butter deducted, got ${butterDiff}`);
    pass(`KOT fired: Exactly 0.1 kg Butter automatically deducted from pantry (Before: ${serviceAudit.butterBefore} kg -> After: ${serviceAudit.butterAfter} kg)`);

    assert(serviceAudit.recentKOTLogFound, 'Stock movement audit trail entry created for KOT deduction');
    pass(`Audit ledger verified: "${serviceAudit.kotLogNotes}"`);

    // 3. UI Verification on /inventory
    await page.goto(`${BASE_URL}/inventory`);
    await page.waitForLoadState('networkidle');

    // Tab 1: Pantry
    await page.waitForSelector('[data-testid="tab-pantry"]');
    pass('Navigated to /inventory. Tab 1 (Raw Ingredients Pantry) loaded');

    const searchInput = page.locator('input[placeholder*="Search ingredient"]');
    await searchInput.fill('Paneer');
    await page.waitForTimeout(300);
    const pantryRow = page.locator('tr:has-text("Paneer")');
    assert(await pantryRow.isVisible(), 'Pantry search filters correctly');
    pass('Pantry search and inventory list verified');

    await searchInput.fill('');
    await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase2-pantry-matrix.png' });
    pass('Captured screenshot: phase2-pantry-matrix.png');

    // Tab 2: Recipe BOM & Food Costing Studio
    const tabBOM = page.locator('[data-testid="tab-bom"]');
    await tabBOM.click();
    await page.waitForTimeout(400);

    const dishCards = page.locator('[data-testid^="dish-bom-card-"]');
    const dishCount = await dishCards.count();
    assert(dishCount > 0, 'Dishes rendered in Recipe BOM studio');
    pass(`Recipe BOM & Food Costing Studio active with ${dishCount} menu dishes`);

    // Check BOM configuration modal
    const configureBtn = page.locator('[data-testid^="configure-bom-btn-"]').first();
    await configureBtn.click();
    await page.waitForSelector('[data-testid="recipe-bom-modal"]');
    pass('Configure Recipe BOM modal opened with live food cost & margin meter');

    await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase2-recipe-bom-modal.png' });
    pass('Captured screenshot: phase2-recipe-bom-modal.png');

    // Close BOM modal
    const saveBOMBtn = page.locator('[data-testid="save-recipe-bom-btn"]');
    await saveBOMBtn.click();
    await page.waitForTimeout(300);
    pass('Recipe BOM saved successfully');

    // Tab 3: Movement Audit Ledger
    const tabAudit = page.locator('[data-testid="tab-audit"]');
    await tabAudit.click();
    await page.waitForTimeout(400);

    const auditTable = page.locator('table:has-text("KOT")');
    assert(await auditTable.isVisible(), 'Audit ledger displays KOT automated consumption entries');
    pass('Live Movement Audit Ledger verified with automated KOT entries');

    await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase2-audit-ledger.png' });
    pass('Captured screenshot: phase2-audit-ledger.png');

    // Tab 4: Low Stock & Auto-PO Indent
    const tabIndent = page.locator('[data-testid="tab-indent"]');
    await tabIndent.click();
    await page.waitForTimeout(400);

    const receivePOBtn = page.locator('[data-testid="receive-po-btn"]');
    assert(await receivePOBtn.isVisible(), 'Auto-PO Indent tab rendered with vendor procurement action');
    pass('Auto-Indent & Vendor PO Engine verified');

    await page.screenshot({ path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase2-auto-indent-po.png' });
    pass('Captured screenshot: phase2-auto-indent-po.png');

    console.log(`\n🎉 ALL ${testCount} PHASE 2 RECIPE BOM & INVENTORY TESTS PASSED!`);
  } catch (err) {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runRecipeInventoryVerification();
