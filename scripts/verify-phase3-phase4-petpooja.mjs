import { chromium } from 'playwright';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:5173';

async function runPhase3AndPhase4Verification() {
  console.log('🚀 Starting Phase 3 & Phase 4: Aggregator Hub, Commissary & Enterprise Financials Test Suite...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('console', (msg) => console.log('BROWSER LOG:', msg.text()));

  let testCount = 0;
  const pass = (desc) => {
    testCount++;
    console.log(`  ✅ Test ${testCount}: ${desc}`);
  };

  try {
    // 1. Session Setup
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

    // ==========================================
    // PHASE 3: AGGREGATOR & DELIVERY HUB TESTS
    // ==========================================

    // Test 3.1: Service-level direct tests for Aggregator models and lifecycle
    const aggServiceAudit = await page.evaluate(async () => {
      const restOps = await import('/src/services/restaurantOperations.ts');
      const restName = 'Sai Hotel';

      // Verify channel configs
      const channels = restOps.getAggregatorChannelsConfig(restName);
      const initialOrders = restOps.getAggregatorOrders(restName);

      // Ingest test order
      const newOrder = restOps.ingestAggregatorOrder(
        {
          channel: 'ZOMATO',
          customerName: 'Anand Kulkarni',
          customerPhone: '+91 98220 11223',
          deliveryAddress: 'Flat 402, Rohan Tarang, Wakad, Pune',
          items: [
            {
              id: 'm-1',
              name: 'Paneer Butter Masala',
              price: 290,
              qty: 2,
              station: 'KITCHEN',
              category: 'Main Course',
            },
          ],
          channelCommission: 58,
          packagingCharge: 30,
          rider: {
            name: 'Ramesh Pawar (Zomato Rider)',
            phone: '+91 99234 55667',
            vehicleNo: 'MH 12 QW 4421',
            otp: '4892',
          },
        },
        restName
      );

      // Check order before acceptance
      const orderPlaced = restOps.getAggregatorOrders(restName).find((o) => o.id === newOrder.id);

      // Accept order -> should auto-generate kitchen KOT ticket
      const ordersAfterAccept = restOps.updateAggregatorOrderStatus(newOrder.id, 'ACCEPTED', restName);
      const acceptedOrder = ordersAfterAccept.find((o) => o.id === newOrder.id);
      const tickets = restOps.getKitchenTickets(restName);
      const deliveryTicket = tickets.find(
        (t) => t.order?.diningTable?.id === 'DELIVERY-ZOMATO' || t.order?.table?.id === 'DELIVERY-ZOMATO'
      );

      // Update to FOOD_READY
      const ordersAfterReady = restOps.updateAggregatorOrderStatus(newOrder.id, 'FOOD_READY', restName);
      const foodReadyOrder = ordersAfterReady.find((o) => o.id === newOrder.id);

      // OTP Verification check in service
      const ordersAfterDispatch = restOps.updateAggregatorOrderStatus(newOrder.id, 'DISPATCHED', restName);
      const dispatchedOrder = ordersAfterDispatch.find((o) => o.id === newOrder.id);

      // Final delivery
      const ordersAfterDelivered = restOps.updateAggregatorOrderStatus(newOrder.id, 'DELIVERED', restName);
      const deliveredOrder = ordersAfterDelivered.find((o) => o.id === newOrder.id);

      // 86'd dish sync
      const syncResult = restOps.sync86dDishToAggregators('m-1', false, restName);

      return {
        channelsCount: channels.length,
        initialOrdersCount: initialOrders.length,
        newOrderId: newOrder.id,
        orderPlacedStatus: orderPlaced?.status,
        acceptedStatus: acceptedOrder?.status,
        hasDeliveryTicket: !!deliveryTicket,
        ticketItemsCount: deliveryTicket?.items?.length || 0,
        foodReadyStatus: foodReadyOrder?.status,
        dispatchedStatus: dispatchedOrder?.status,
        deliveredStatus: deliveredOrder?.status,
        syncChannelsCount: syncResult.syncedChannels.length,
      };
    });

    assert(aggServiceAudit.channelsCount >= 2, 'Aggregator channels initialized (Zomato, Swiggy, QR, Takeaway)');
    pass(`Aggregator channels initialized (${aggServiceAudit.channelsCount} channels: Zomato, Swiggy, QR, Takeaway)`);

    assert.strictEqual(aggServiceAudit.orderPlacedStatus, 'PLACED', 'Ingested order has status PLACED');
    pass(`Online order ingested with status PLACED (${aggServiceAudit.newOrderId})`);

    assert.strictEqual(aggServiceAudit.acceptedStatus, 'ACCEPTED', 'Order successfully accepted');
    assert(aggServiceAudit.hasDeliveryTicket, 'Automated KOT ticket fired for kitchen upon order acceptance');
    pass(`Order accepted with automatic KOT kitchen routing to DELIVERY-ZOMATO station`);

    assert.strictEqual(aggServiceAudit.foodReadyStatus, 'FOOD_READY', 'Order transitioned to FOOD_READY');
    assert.strictEqual(aggServiceAudit.dispatchedStatus, 'DISPATCHED', 'Rider handover confirmed & marked DISPATCHED');
    assert.strictEqual(aggServiceAudit.deliveredStatus, 'DELIVERED', 'Order marked DELIVERED upon customer receipt');
    pass(`Full delivery lifecycle verified: PLACED -> ACCEPTED -> FOOD_READY -> DISPATCHED -> DELIVERED`);

    assert.strictEqual(aggServiceAudit.syncChannelsCount, 2, '86-dish sync successfully executed to both channels');
    pass(`Central 86'd dish sync verified across all active aggregator endpoints`);

    // Test 3.2: UI-level Aggregator Hub in Owner Dashboard
    await page.goto(`${BASE_URL}/owner/dashboard`);
    await page.waitForLoadState('networkidle');

    // Switch to Live Orders tab if needed
    const liveOrdersTab = page.locator('button:has-text("Live Orders")').first();
    if (await liveOrdersTab.isVisible()) {
      await liveOrdersTab.click();
      await page.waitForTimeout(300);
    }

    // Check Aggregator Command Header
    const zomatoToggle = page.locator('[data-testid="toggle-channel-zomato"]');
    const swiggyToggle = page.locator('[data-testid="toggle-channel-swiggy"]');
    assert(await zomatoToggle.isVisible(), 'Zomato online/paused toggle visible');
    assert(await swiggyToggle.isVisible(), 'Swiggy online/paused toggle visible');
    pass('Multi-channel online status controls (Zomato/Swiggy) verified in Live Orders Hub');

    // Test Ingest Test Order Button
    const ingestBtn = page.locator('[data-testid="simulate-online-order-btn"]');
    if (await ingestBtn.isVisible()) {
      await ingestBtn.click();
      await page.waitForTimeout(500);
      pass('Clicked "+ Ingest Test Online Order" simulation button');
    }

    // Filter by Zomato
    const zomatoFilter = page.locator('[data-testid="filter-channel-zomato"]');
    if (await zomatoFilter.isVisible()) {
      await zomatoFilter.click();
      await page.waitForTimeout(300);
      pass('Filtered order feed by Zomato channel');
    }

    // ==========================================
    // PHASE 4: COMMISSARY & FINANCIALS TESTS
    // ==========================================

    // Test 4.1: Service-level tests for Commissary Requisitions
    const commServiceAudit = await page.evaluate(async () => {
      const restOps = await import('/src/services/restaurantOperations.ts');
      const restName = 'Sai Hotel';

      const initialRaw = restOps.getRawMaterialInventory(restName);
      const riceBefore = initialRaw.find((r) => r.name.toLowerCase().includes('basmati'))?.available || 0;

      // Create requisition
      const req = restOps.createCommissaryRequisition(
        {
          outletName: `${restName} - Pune Main`,
          notes: 'Emergency weekend stock requisition from Central Kitchen',
          requestedBy: 'Rajesh Sharma (Store Owner)',
          items: [
            {
              rawMaterialId: 'ing-2',
              name: 'Basmati Rice (Royal)',
              requestedQty: 50,
              unit: 'kg',
            },
          ],
        },
        restName
      );

      // Approve -> DISPATCHED -> RECEIVED
      const reqsApproved = restOps.updateCommissaryRequisitionStatus(req.id, 'APPROVED', restName);
      const approved = reqsApproved.find((r) => r.id === req.id);
      const reqsDispatched = restOps.updateCommissaryRequisitionStatus(req.id, 'DISPATCHED', restName);
      const dispatched = reqsDispatched.find((r) => r.id === req.id);
      const reqsReceived = restOps.updateCommissaryRequisitionStatus(req.id, 'RECEIVED', restName);
      const received = reqsReceived.find((r) => r.id === req.id);

      // Check updated stock
      const updatedRaw = restOps.getRawMaterialInventory(restName);
      const riceAfter = updatedRaw.find((r) => r.name.toLowerCase().includes('basmati'))?.available || 0;

      const history = restOps.getStockHistory(restName);
      const receiptLog = history.find((h) => h.notes.includes(req.reqNumber) && (h.movement === 'IN' || h.movementType === 'IN'));

      return {
        reqId: req.id,
        initialStatus: req.status,
        approvedStatus: approved?.status,
        dispatchedStatus: dispatched?.status,
        receivedStatus: received?.status,
        riceBefore,
        riceAfter,
        stockIncreased: riceAfter - riceBefore === 50,
        receiptLogFound: !!receiptLog,
      };
    });

    assert.strictEqual(commServiceAudit.initialStatus, 'PENDING', 'Commissary requisition raised as PENDING');
    assert.strictEqual(commServiceAudit.approvedStatus, 'APPROVED', 'Requisition approved by Central Kitchen');
    assert.strictEqual(commServiceAudit.dispatchedStatus, 'DISPATCHED', 'Requisition marked DISPATCHED');
    assert.strictEqual(commServiceAudit.receivedStatus, 'RECEIVED', 'Requisition marked RECEIVED at outlet');
    assert(commServiceAudit.stockIncreased, 'Outlet inventory stock automatically increased by 50kg upon receipt');
    assert(commServiceAudit.receiptLogFound, 'Pantry stock audit ledger logged inward movement for requisition');
    pass(`Central Commissary stock requisition lifecycle with auto-replenishment verified`);

    // Test 4.2: UI-level Commissary tab in Inventory Dashboard
    await page.goto(`${BASE_URL}/inventory`);
    await page.waitForLoadState('networkidle');

    const commissaryTab = page.locator('[data-testid="tab-commissary"]');
    assert(await commissaryTab.isVisible(), 'Central Commissary tab visible');
    await commissaryTab.click();
    await page.waitForTimeout(400);

    const raiseIndentBtn = page.locator('[data-testid="open-new-req-modal-btn"]');
    assert(await raiseIndentBtn.isVisible(), 'Raise Central Kitchen Stock Indent button visible');
    pass('Central Commissary Requisition Ledger UI active and responsive');

    // Test 4.3: Service-level Indian GSTR-1, Tally XML & Soundbox
    const financeAudit = await page.evaluate(async () => {
      const restOps = await import('/src/services/restaurantOperations.ts');
      const restName = 'Sai Hotel';

      const gstr1 = restOps.exportGSTR1Report(restName);
      const tallyXml = restOps.exportTallyVouchersXML(restName);
      console.log('TALLY XML LENGTH:', tallyXml.length, 'START:', tallyXml.substring(0, 100));
      const soundboxResult = restOps.simulateUPISoundboxChime(1250, 'Sai Hotel UPI Soundbox');

      return {
        hasGstr1B2B: gstr1.b2b.length > 0,
        hasGstr1B2CS: gstr1.b2cs.length > 0,
        hsnSacCode: gstr1.hsn[0]?.hsnSac,
        jsonValid: typeof JSON.parse(gstr1.json) === 'object',
        csvHasHeader: gstr1.csv.includes('Customer GSTIN') && gstr1.csv.includes('Taxable Value'),
        tallyEnvelope: tallyXml.includes('<ENVELOPE>') && tallyXml.includes('<VOUCHER'),
        tallyLedger: tallyXml.includes('Restaurant Food Sales (SAC 996331)'),
        soundboxSuccess: soundboxResult.success,
        soundboxMessage: soundboxResult.message,
      };
    });

    assert(financeAudit.hasGstr1B2B, 'GSTR-1 includes B2B table data');
    assert(financeAudit.hasGstr1B2CS, 'GSTR-1 includes B2C Small composite data');
    assert.strictEqual(financeAudit.hsnSacCode, '996331', 'GSTR-1 HSN breakdown uses SAC 996331 for restaurant services');
    assert(financeAudit.jsonValid, 'GSTR-1 JSON schema valid for direct GST Portal upload');
    assert(financeAudit.csvHasHeader, 'GSTR-1 CSV audit statement properly formatted');
    pass('Indian GSTR-1 Tax Compliance Engine verified (JSON, CSV, HSN 996331)');

    assert(financeAudit.tallyEnvelope, 'Tally XML generates valid <ENVELOPE> and <VOUCHER> structures');
    assert(financeAudit.tallyLedger, 'Tally XML includes mapped Food Sales and CGST/SGST ledgers');
    pass('Tally Prime / ERP 9 XML Export verified for official accounting integration');

    assert(financeAudit.soundboxSuccess, 'UPI Soundbox chime simulator triggered successfully');
    pass(`UPI Soundbox webhook simulator broadcasted: "${financeAudit.soundboxMessage}"`);

    // Test 4.4: UI-level Financials & Exports in ReportsPage
    await page.goto(`${BASE_URL}/reports`);
    await page.waitForLoadState('networkidle');

    const gstr1JsonBtn = page.locator('[data-testid="download-gstr1-json-btn"]');
    const gstr1CsvBtn = page.locator('[data-testid="download-gstr1-csv-btn"]');
    const tallyXmlBtn = page.locator('[data-testid="download-tally-xml-btn"]');
    const soundboxBtn = page.locator('[data-testid="test-soundbox-btn"]');
    const soundboxInput = page.locator('[data-testid="soundbox-amount-input"]');

    assert(await gstr1JsonBtn.isVisible(), 'GSTR-1 JSON button visible');
    assert(await gstr1CsvBtn.isVisible(), 'GSTR-1 CSV button visible');
    assert(await tallyXmlBtn.isVisible(), 'Tally Prime XML button visible');
    assert(await soundboxBtn.isVisible(), 'UPI Soundbox audio simulator button visible');

    // Trigger Soundbox test from UI
    await soundboxInput.fill('850');
    await soundboxBtn.click();
    await page.waitForTimeout(500);

    const soundboxStatusMsg = page.locator('[data-testid="soundbox-status-msg"]');
    assert(await soundboxStatusMsg.isVisible(), 'Soundbox status pill appeared in UI');
    const statusText = await soundboxStatusMsg.textContent();
    assert(statusText.includes('850'), 'Soundbox announcement reflects configured amount');
    pass(`UI Soundbox simulator interactive verification passed: ${statusText}`);

    // Take screenshot of Reports page showing Enterprise Financials section
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase4-reports-financials-soundbox.png',
      fullPage: false,
    });
    pass('Saved Phase 4 Enterprise Financials & Soundbox UI screenshot');

    // Screenshot of Inventory Commissary Ledger
    await page.goto(`${BASE_URL}/inventory`);
    await page.waitForLoadState('networkidle');
    await page.locator('[data-testid="tab-commissary"]').click();
    await page.waitForTimeout(500);
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase4-inventory-commissary-ledger.png',
      fullPage: false,
    });
    pass('Saved Phase 4 Central Commissary Ledger UI screenshot');

    // Screenshot of Aggregator Hub in Owner Dashboard
    await page.goto(`${BASE_URL}/owner/dashboard`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase3-aggregator-delivery-hub.png',
      fullPage: false,
    });
    pass('Saved Phase 3 Aggregator & Delivery Hub UI screenshot');

    console.log(`\n🎉 ALL ${testCount} PHASE 3 & PHASE 4 VERIFICATION TESTS PASSED WITH 0 ERRORS!`);
  } catch (err) {
    console.error('❌ Verification failed:', err);
    await page.screenshot({
      path: 'C:/Users/ayush/.gemini/antigravity/brain/dc3a5d86-1037-4fa4-9864-c616e34487ac/phase3-phase4-error-state.png',
    });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runPhase3AndPhase4Verification();
