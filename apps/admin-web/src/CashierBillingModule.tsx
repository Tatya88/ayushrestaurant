import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  CreditCard,
  Printer,
  CheckCircle2,
  Receipt,
  Search,
  Plus,
  Split,
  Wallet,
  Smartphone,
  ShieldAlert,
  Coins,
  X,
  History,
  Download,
  FileSpreadsheet,
  Keyboard,
} from 'lucide-react';
import { useToast } from './context/ToastContext';
import {
  getActiveRestaurant,
  type RestaurantProfile,
} from './config/restaurants';
import {
  getActiveBills,
  settleBillAtCashier,
  getSettledInvoices,
  exportSettledInvoicesToCSV,
  exportSettledInvoicesToJSON,
  saveActiveBills,
  getDiningTables,
  generateUPIQRCodeURI,
  splitBillEqually,
  splitBillByItems,
  type ActiveBill,
  type SettledInvoice,
  type BillItem,
} from './services/restaurantOperations';
import { BillSplitModal } from './components/BillSplitModal';
import './OwnerDashboard.css';

const menuCatalog = [
  { name: 'Paneer Butter Masala', price: 280 },
  { name: 'Butter Naan', price: 45 },
  { name: 'Jeera Rice', price: 160 },
  { name: 'Dal Tadka', price: 180 },
  { name: 'Veg Biryani', price: 260 },
  { name: 'Chicken Biryani Handi', price: 450 },
  { name: 'Gulab Jamun (2 pcs)', price: 90 },
  { name: 'Cold Beverage', price: 50 },
];

export const CashierBillingModule: React.FC = () => {
  const { showToast } = useToast();
  const [activeRestaurant, setActiveRestaurantState] = useState<RestaurantProfile>(() => getActiveRestaurant());
  const [bills, setBills] = useState<ActiveBill[]>(() => getActiveBills(getActiveRestaurant().name));
  const [settledInvoices, setSettledInvoices] = useState<SettledInvoice[]>(() => getSettledInvoices(getActiveRestaurant().name));
  const [activeTab, setActiveTab] = useState<'active' | 'ledger'>('active');
  const [selectedBill, setSelectedBill] = useState<ActiveBill | null>(() => getActiveBills(getActiveRestaurant().name)[0] || null);
  const [previewInvoice, setPreviewInvoice] = useState<SettledInvoice | null>(null);

  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'CARD' | 'SPLIT'>('UPI');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const discountReason = 'Loyalty Guest';
  const [managerApprovalPin, setManagerApprovalPin] = useState('');
  const [isManagerApproved, setIsManagerApproved] = useState(false);
  const [search, setSearch] = useState('');

  // Ledger Filter State
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerPaymentFilter, setLedgerPaymentFilter] = useState('ALL');

  // Modals
  const [showNewBillModal, setShowNewBillModal] = useState(false);
  const [showShiftFloatModal, setShowShiftFloatModal] = useState(false);
  const [showSplitCalculator, setShowSplitCalculator] = useState(false);
  const [showThermalPreview, setShowThermalPreview] = useState(false);
  const [showHotkeysModal, setShowHotkeysModal] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Cash register state
  const [cashTendered, setCashTendered] = useState<number | ''>('');

  // Shift Float State (Opening & Closing)
  const [openingFloat] = useState(2000);
  const [countedCash, setCountedCash] = useState('2000');

  // New bill state
  const [newTable, setNewTable] = useState(() => {
    const firstTable = getDiningTables(getActiveRestaurant().name)[0];
    return firstTable ? `Table ${firstTable.id}` : 'Table T-01';
  });
  const [newCustomer, setNewCustomer] = useState('');
  const [newItems, setNewItems] = useState<BillItem[]>([]);

  // Reactive listener for real-time station synchronization
  useEffect(() => {
    const handleSync = () => {
      const current = getActiveRestaurant();
      setActiveRestaurantState(current);
      const active = getActiveBills(current.name);
      setBills(active);
      setSettledInvoices(getSettledInvoices(current.name));
      setSelectedBill((prev) => {
        if (!prev) return active[0] || null;
        return active.find((b) => b.id === prev.id) || active[0] || null;
      });
    };

    window.addEventListener('ebiz_billing_updated', handleSync);
    window.addEventListener('ebiz_settled_invoices_updated', handleSync);
    window.addEventListener('ebiz_active_restaurant_changed', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('ebiz_billing_updated', handleSync);
      window.removeEventListener('ebiz_settled_invoices_updated', handleSync);
      window.removeEventListener('ebiz_active_restaurant_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const unpaidBills = useMemo(() => bills.filter((b: ActiveBill) => b.paymentStatus === 'UNPAID'), [bills]);

  const filteredBills = unpaidBills.filter(
    (b: ActiveBill) =>
      b.table.toLowerCase().includes(search.toLowerCase()) ||
      b.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase())
  );

  const filteredInvoices = settledInvoices.filter((inv) => {
    const matchSearch =
      inv.table.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      inv.orderNumber.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      inv.id.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      inv.waiter.toLowerCase().includes(ledgerSearch.toLowerCase());

    const matchPayment =
      ledgerPaymentFilter === 'ALL' || inv.paymentMethod === ledgerPaymentFilter;

    return matchSearch && matchPayment;
  });

  // Bill Calculations for currently active bill
  const subtotal =
    selectedBill?.items.reduce((acc, item) => acc + item.price * item.qty, 0) || 0;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const taxableAmount = subtotal - discountAmount;
  const cgst = Math.round(taxableAmount * 0.025); // 2.5% CGST
  const sgst = Math.round(taxableAmount * 0.025); // 2.5% SGST
  const grandTotal = taxableAmount + cgst + sgst;

  // Shift cash reconciliation
  const cashSalesAccumulator = settledInvoices
    .filter((inv) => inv.paymentMethod === 'CASH')
    .reduce((sum, inv) => sum + inv.grandTotal, 0);
  const expectedCashInDrawer = openingFloat + cashSalesAccumulator;
  const cashVariance = Number(countedCash || 0) - expectedCashInDrawer;

  // Ledger Aggregates
  const totalSettledRevenue = settledInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
  const totalDigitalCollected = settledInvoices
    .filter((inv) => inv.paymentMethod === 'UPI' || inv.paymentMethod === 'CARD')
    .reduce((sum, inv) => sum + inv.grandTotal, 0);
  const totalTaxCollected = settledInvoices.reduce((sum, inv) => sum + inv.cgst + inv.sgst, 0);

  const handleSettleBill = () => {
    if (!selectedBill) return;

    if (discountPercent > 10 && !isManagerApproved) {
      showToast('Discounts above 10% require Manager Authorization PIN!', 'error', 'Manager Approval Required');
      return;
    }

    try {
      const { settledInvoice, activeBills: updatedBills } = settleBillAtCashier({
        billId: selectedBill.id,
        paymentMethod: paymentMode,
        discountPercent,
        cashierName: 'Cashier Main Till',
        restaurantName: activeRestaurant.name,
      });

      setBills(updatedBills);
      setSettledInvoices(getSettledInvoices(activeRestaurant.name));
      setSelectedBill(updatedBills[0] || null);
      setPreviewInvoice(settledInvoice);

      showToast(
        `Table ${selectedBill.table} settled (₹${grandTotal.toLocaleString('en-IN')} via ${paymentMode})! ${settledInvoice.id} generated. Table vacated & cleared.`,
        'success',
        '✅ Bill Settled & Table Vacated'
      );
    } catch (err) {
      console.error(err);
      showToast('Failed to settle bill', 'error');
    }
  };

  const handlePrintReceipt = () => {
    setPreviewInvoice(null);
    setShowThermalPreview(true);
  };

  const handlePrintSettledInvoice = (invoice: SettledInvoice) => {
    setPreviewInvoice(invoice);
    setShowThermalPreview(true);
  };

  const handleSplitEqually = (splitCount: number) => {
    if (!selectedBill) return;
    const { splitBills } = splitBillEqually({
      billId: selectedBill.id,
      splitCount,
      restaurantName: activeRestaurant.name,
    });
    const refreshed = getActiveBills(activeRestaurant.name);
    setBills(refreshed);
    setSelectedBill(splitBills[0] || refreshed[0] || null);
    showToast(`Bill ${selectedBill.id} split into ${splitCount} equal guest checks!`, 'success', 'Bill Split');
  };

  const handleSplitByItems = (splits: { label: string; itemIds: string[] }[]) => {
    if (!selectedBill) return;
    const { splitBills } = splitBillByItems({
      billId: selectedBill.id,
      splits,
      restaurantName: activeRestaurant.name,
    });
    const refreshed = getActiveBills(activeRestaurant.name);
    setBills(refreshed);
    setSelectedBill(splitBills[0] || refreshed[0] || null);
    showToast(`Bill ${selectedBill.id} split into ${splits.length} itemized guest checks!`, 'success', 'Itemized Split');
  };

  const handleCreateNewBill = (e: React.FormEvent) => {
    e.preventDefault();
    const newBill: ActiveBill = {
      id: `BILL-${Math.floor(100 + Math.random() * 900)}`,
      orderNumber: `#ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      table: newTable,
      customerName: newCustomer || 'Walk-in Guest',
      waiter: 'Captain Floor',
      items: newItems,
      paymentStatus: 'UNPAID',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [newBill, ...bills];
    setBills(updated);
    saveActiveBills(updated, activeRestaurant.name);
    setSelectedBill(newBill);
    setShowNewBillModal(false);
    showToast(`Opened new bill ${newBill.orderNumber} for ${newBill.table}`, 'success');
  };

  // Keyboard Hotkeys Listener for Cashier Fast Input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      if (e.key === 'F1') {
        e.preventDefault();
        setShowHotkeysModal((prev) => !prev);
      } else if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (!isInput) {
        if (e.key === '1') {
          setPaymentMode('UPI');
        } else if (e.key === '2') {
          setPaymentMode('CASH');
        } else if (e.key === '3') {
          setPaymentMode('CARD');
        } else if (e.key === '4') {
          setPaymentMode('SPLIT');
        } else if (e.key === 'Enter') {
          if (selectedBill && selectedBill.paymentStatus === 'UNPAID') {
            e.preventDefault();
            handleSettleBill();
          }
        }
      }

      if (e.key === 'Escape') {
        if (showHotkeysModal) setShowHotkeysModal(false);
        if (showThermalPreview) setShowThermalPreview(false);
        if (showNewBillModal) setShowNewBillModal(false);
        if (showShiftFloatModal) setShowShiftFloatModal(false);
        if (showSplitCalculator) setShowSplitCalculator(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showHotkeysModal, showThermalPreview, showNewBillModal, showShiftFloatModal, showSplitCalculator, selectedBill, paymentMode, discountPercent, isManagerApproved]);

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1600px', margin: '0 auto' }}>
      {/* Header with Shift Float & New Order */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '11px', fontWeight: 800, color: '#ef4444', letterSpacing: '1.5px' }}>
            POINT OF SALE & CASH REGISTER
          </span>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '4px 0 0', color: '#0f172a' }}>
            Cashier Billing Counter
          </h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
            Settle live dining tables, reconcile shift cash floats, split multi-party checks, and print GST invoices.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {/* Fast Keyboard Hotkeys Cheat-sheet Button */}
          <button
            type="button"
            onClick={() => setShowHotkeysModal(true)}
            style={{
              background: '#f8fafc',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              padding: '11px 14px',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
            title="Press F1 for keyboard shortcuts"
          >
            <Keyboard size={16} /> Hotkeys (F1)
          </button>

          {/* Shift Drawer Reconciliation Button */}
          <button
            type="button"
            onClick={() => setShowShiftFloatModal(true)}
            style={{
              background: '#f8fafc',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              padding: '11px 16px',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <Coins size={16} style={{ color: '#f59e0b' }} /> Till Float Register
          </button>

          <button
            type="button"
            onClick={() => setShowNewBillModal(true)}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              padding: '11px 18px',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(239, 68, 68, 0.3)',
              cursor: 'pointer',
            }}
          >
            <Plus size={16} /> New Table Order
          </button>
        </div>
      </div>

      {/* Sub-Navigation: Active Bills vs Counter Ledger */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          style={{
            background: activeTab === 'active' ? '#ef4444' : '#f8fafc',
            color: activeTab === 'active' ? '#ffffff' : '#475569',
            border: activeTab === 'active' ? 'none' : '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '10px 18px',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            boxShadow: activeTab === 'active' ? '0 4px 12px rgba(239, 68, 68, 0.25)' : 'none',
          }}
        >
          <CreditCard size={17} /> Live Dining Bills ({bills.filter((b) => b.paymentStatus === 'UNPAID').length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ledger')}
          style={{
            background: activeTab === 'ledger' ? '#ef4444' : '#f8fafc',
            color: activeTab === 'ledger' ? '#ffffff' : '#475569',
            border: activeTab === 'ledger' ? 'none' : '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '10px 18px',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            boxShadow: activeTab === 'ledger' ? '0 4px 12px rgba(239, 68, 68, 0.25)' : 'none',
          }}
        >
          <History size={17} /> Counter Transaction Ledger & History ({settledInvoices.length})
        </button>
      </div>

      {/* Main Billing Grid */}
      {activeTab === 'active' && (
      <div className="pos-billing-grid">
        {/* Left: Active Tables / Bills List */}
        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
            <Search size={16} color="#64748b" />
            <input
              ref={searchInputRef}
              placeholder="Search table, order, guest name (Press F2 to focus)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '600px' }}>
            {filteredBills.map((b: ActiveBill) => {
              const isSelected = selectedBill?.id === b.id;
              const billTotal = b.items.reduce((acc: number, i: BillItem) => acc + i.price * i.qty, 0);

              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBill(b)}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: isSelected ? '2px solid #ef4444' : '1px solid #e2e8f0',
                    background: isSelected ? '#fff5f5' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>{b.table}</strong>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 800,
                        background: b.paymentStatus === 'PAID' ? '#dcfce7' : '#fee2e2',
                        color: b.paymentStatus === 'PAID' ? '#15803d' : '#dc2626',
                      }}
                    >
                      {b.paymentStatus === 'PAID' ? 'PAID' : 'UNPAID'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                    <span>{b.customerName}</span>
                    <span>{b.time}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #e2e8f0', paddingTop: '8px' }}>
                    <small style={{ color: '#94a3b8' }}>{b.items.length} dishes · {b.waiter}</small>
                    <strong style={{ fontSize: '14px', color: '#0f172a' }}>₹{billTotal}</strong>
                  </div>
                </div>
              );
            })}

            {filteredBills.length === 0 && (
              <div style={{ padding: '36px 16px', textAlign: 'center', color: '#64748b' }}>
                <Receipt size={38} color="#94a3b8" style={{ margin: '0 auto 12px', display: 'block', opacity: 0.7 }} />
                <strong style={{ display: 'block', color: '#1e293b', fontSize: '14px', marginBottom: '4px' }}>
                  No Active Dining Bills for {activeRestaurant.name}
                </strong>
                <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: '#64748b' }}>
                  Orders requested from Waiter POS or opened via "New Table Order" appear here live.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Bill Preview, Discount, Settle & Print */}
        {selectedBill ? (
          <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', display: 'flex', flexDirection: 'column' }}>
            {/* Mobile Back to Bills Navigation */}
            <div className="d-block d-md-none" style={{ marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                style={{
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
                &larr; Back to Dining Bills List
              </button>
            </div>

            {/* Bill Header */}
            <div style={{ borderBottom: '2px solid #f1f5f9', paddingBottom: '16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 800 }}>TAX INVOICE BILLING</span>
                <h3 style={{ margin: '2px 0 0', fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
                  {activeRestaurant.name}
                </h3>
                <small style={{ color: '#64748b' }}>{activeRestaurant.city} Main Outlet &bull; GSTIN: 27AABCS1429B1Z{activeRestaurant.id || '8'}</small>
              </div>

              <div style={{ textAlign: 'right' }}>
                <strong style={{ display: 'block', fontSize: '15px', color: '#0f172a' }}>{selectedBill.table}</strong>
                <span style={{ fontSize: '12px', color: '#64748b' }}>{selectedBill.orderNumber}</span>
              </div>
            </div>

            {/* Bill Items Table */}
            <div style={{ flex: 1, overflowY: 'auto', marginBottom: '18px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                    <th style={{ padding: '8px 0' }}>Item Description</th>
                    <th style={{ padding: '8px 0', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>Rate</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedBill.items.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '10px 0', fontWeight: 600, color: '#1e293b' }}>{item.name}</td>
                      <td style={{ padding: '10px 0', textAlign: 'center' }}>{item.qty}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', color: '#64748b' }}>₹{item.price}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                        ₹{item.price * item.qty}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Discount & Taxes Breakdown */}
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>Discretionary Discount:</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[0, 5, 10, 15].map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => {
                        setDiscountPercent(d);
                        if (d > 10) setIsManagerApproved(false);
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: discountPercent === d ? '1px solid #ef4444' : '1px solid #cbd5e1',
                        background: discountPercent === d ? '#fee2e2' : '#ffffff',
                        color: discountPercent === d ? '#dc2626' : '#334155',
                        fontWeight: 700,
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      {d}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Manager Approval Barrier for > 10% Discount */}
              {discountPercent > 10 && !isManagerApproved && (
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '10px', borderRadius: '8px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldAlert size={18} style={{ color: '#d97706', flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: '12px' }}>
                    <strong>Manager PIN Required:</strong> 15% discount exceeds cashier limit.
                  </div>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="PIN"
                    value={managerApprovalPin}
                    onChange={(e) => {
                      setManagerApprovalPin(e.target.value);
                      if (e.target.value === '1234') {
                        setIsManagerApproved(true);
                        showToast('Manager authorized 15% discount', 'success');
                      }
                    }}
                    style={{ width: '60px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', textAlign: 'center' }}
                  />
                </div>
              )}

              {discountPercent > 10 && isManagerApproved && (
                <div style={{ color: '#15803d', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
                  ✓ 15% discount authorized by Branch Manager (Reason: {discountReason})
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', margin: '4px 0', color: '#475569' }}>
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discountPercent > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', margin: '4px 0', color: '#16a34a', fontWeight: 600 }}>
                  <span>Discount ({discountPercent}%)</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', margin: '4px 0', color: '#475569' }}>
                <span>CGST (2.5%)</span>
                <span>₹{cgst}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', margin: '4px 0', color: '#475569' }}>
                <span>SGST (2.5%)</span>
                <span>₹{sgst}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, marginTop: '10px', borderTop: '2px solid #e2e8f0', paddingTop: '10px', color: '#0f172a' }}>
                <span>Grand Total</span>
                <span style={{ color: '#ef4444' }}>₹{grandTotal}</span>
              </div>
            </div>

            {/* Split Bill Trigger */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
              <button
                type="button"
                data-testid="cashier-split-bill-btn"
                onClick={() => setShowSplitCalculator(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  color: '#059669',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Split size={14} /> Split Bill (Equal / Items)
              </button>
            </div>

            {/* Payment Method Selector */}
            {selectedBill.paymentStatus === 'UNPAID' ? (
              <div>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <span>Select Tender Settlement Channel</span>
                  <span style={{ textTransform: 'none', color: '#94a3b8' }}>Hotkeys: [1-4] to select, [Enter] to settle</span>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '18px' }}>
                  {[
                    { mode: 'UPI', icon: Smartphone, label: 'UPI QR (1)' },
                    { mode: 'CASH', icon: Wallet, label: 'Cash (2)' },
                    { mode: 'CARD', icon: CreditCard, label: 'EDC Card (3)' },
                    { mode: 'SPLIT', icon: Split, label: 'Split (4)' },
                  ].map((p) => {
                    const Icon = p.icon;
                    const isSelected = paymentMode === p.mode;
                    return (
                      <button
                        type="button"
                        key={p.mode}
                        onClick={() => setPaymentMode(p.mode as any)}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '12px',
                          borderRadius: '10px',
                          border: isSelected ? '2px solid #ef4444' : '1px solid #cbd5e1',
                          background: isSelected ? '#fee2e2' : '#f8fafc',
                          color: isSelected ? '#dc2626' : '#334155',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '12px',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Icon size={18} />
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Cash Presets & Change Return Calculator */}
                {paymentMode === 'CASH' && (
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                        💵 Quick Cash Received Presets:
                      </span>
                      {typeof cashTendered === 'number' && (
                        <button
                          type="button"
                          onClick={() => setCashTendered('')}
                          style={{ border: 'none', background: 'transparent', color: '#64748b', fontSize: '11px', cursor: 'pointer', fontWeight: 700 }}
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <button
                        type="button"
                        className="pos-cash-quick-btn"
                        onClick={() => setCashTendered(grandTotal)}
                        style={{ background: cashTendered === grandTotal ? '#dcfce7' : '#ffffff', borderColor: cashTendered === grandTotal ? '#16a34a' : '#cbd5e1' }}
                      >
                        Exact (₹{grandTotal})
                      </button>
                      {[500, 1000, 2000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          className="pos-cash-quick-btn"
                          onClick={() => setCashTendered(amt)}
                          style={{
                            background: cashTendered === amt ? '#dcfce7' : '#ffffff',
                            borderColor: cashTendered === amt ? '#16a34a' : '#cbd5e1',
                            opacity: amt < grandTotal ? 0.5 : 1,
                          }}
                        >
                          ₹{amt.toLocaleString('en-IN')}
                        </button>
                      ))}
                    </div>

                    {typeof cashTendered === 'number' && cashTendered >= grandTotal && (
                      <div
                        style={{
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontSize: '13px', color: '#065f46', fontWeight: 700 }}>
                          Change Due to Guest:
                        </span>
                        <strong style={{ fontSize: '18px', color: '#047857' }}>
                          ₹{(cashTendered - grandTotal).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    className="pos-touch-btn"
                    onClick={handleSettleBill}
                    style={{
                      flex: 1,
                      minHeight: '48px',
                      padding: '14px',
                      borderRadius: '12px',
                      background: '#16a34a',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 800,
                      fontSize: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)',
                    }}
                  >
                    <CheckCircle2 size={18} /> Settle & Receive ₹{grandTotal} (Enter)
                  </button>

                  <button
                    type="button"
                    className="pos-touch-btn"
                    onClick={handlePrintReceipt}
                    style={{
                      minHeight: '48px',
                      padding: '14px 20px',
                      borderRadius: '12px',
                      background: '#0f172a',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <Printer size={18} /> Thermal Preview
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ flex: 1, padding: '12px 16px', background: '#dcfce7', borderRadius: '10px', color: '#15803d', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={20} /> Bill Settled via {selectedBill.paymentMethod}
                </div>
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '10px',
                    background: '#0f172a',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <Printer size={18} /> Re-print Invoice
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '40px', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
            <Receipt size={48} color="#94a3b8" />
            <h3 style={{ margin: '14px 0 6px' }}>Select an Order to Settle</h3>
            <p style={{ color: '#64748b', fontSize: '13px' }}>Pick a table from the left list to review items, apply discounts, or collect payment.</p>
          </div>
        )}
      </div>
      )}

      {/* Counter Ledger & Settled History View */}
      {activeTab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* KPI Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#fff', padding: '18px 20px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Settled Revenue</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#0f172a', margin: '6px 0 2px' }}>₹{totalSettledRevenue.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>Across {settledInvoices.length} Settled Invoices</div>
            </div>

            <div style={{ background: '#fff', padding: '18px 20px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cash In Register Till</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#0f172a', margin: '6px 0 2px' }}>₹{cashSalesAccumulator.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Excl. ₹{openingFloat} Float Base</div>
            </div>

            <div style={{ background: '#fff', padding: '18px 20px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>UPI & Card Digital</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#2563eb', margin: '6px 0 2px' }}>₹{totalDigitalCollected.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Direct to Bank Settlement</div>
            </div>

            <div style={{ background: '#fff', padding: '18px 20px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total GST Accrued (5%)</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#0f172a', margin: '6px 0 2px' }}>₹{totalTaxCollected.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>CGST 2.5% + SGST 2.5%</div>
            </div>
          </div>

          {/* Action Bar & Downloads */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '280px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '9px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', flex: 1 }}>
                <Search size={16} color="#64748b" />
                <input
                  placeholder="Filter by table, invoice #, guest, or server..."
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px' }}
                />
              </div>

              <select
                value={ledgerPaymentFilter}
                onChange={(e) => setLedgerPaymentFilter(e.target.value)}
                style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}
              >
                <option value="ALL">All Tender Modes</option>
                <option value="UPI">UPI QR</option>
                <option value="CASH">Cash</option>
                <option value="CARD">EDC Card</option>
                <option value="SPLIT">Split Tender</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => exportSettledInvoicesToCSV()}
                style={{
                  background: '#16a34a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(22, 163, 74, 0.25)',
                }}
              >
                <FileSpreadsheet size={16} /> Download CSV Ledger
              </button>

              <button
                type="button"
                onClick={() => exportSettledInvoicesToJSON()}
                style={{
                  background: '#0f172a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                }}
              >
                <Download size={16} /> Download JSON
              </button>
            </div>
          </div>

          {/* Ledger Table */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <th style={{ padding: '14px 18px' }}>Invoice ID</th>
                    <th style={{ padding: '14px 18px' }}>Table / Guest</th>
                    <th style={{ padding: '14px 18px' }}>Items Summary</th>
                    <th style={{ padding: '14px 18px' }}>Payment Mode</th>
                    <th style={{ padding: '14px 18px' }}>Settled Amount</th>
                    <th style={{ padding: '14px 18px' }}>Settled Time</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                        No settled counter transactions match your query.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((inv) => (
                      <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}>
                        <td style={{ padding: '14px 18px' }}>
                          <strong style={{ color: '#0f172a', display: 'block' }}>{inv.id}</strong>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{inv.orderNumber}</span>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <strong style={{ color: '#0f172a', display: 'block' }}>{inv.table}</strong>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{inv.customerName} • {inv.waiter}</span>
                        </td>
                        <td style={{ padding: '14px 18px', maxWidth: '300px' }}>
                          <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#334155' }}>
                            {inv.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                          </div>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{inv.itemsCount} items total</span>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 800,
                              background: inv.paymentMethod === 'UPI' ? '#eff6ff' : inv.paymentMethod === 'CASH' ? '#dcfce7' : '#fef3c7',
                              color: inv.paymentMethod === 'UPI' ? '#1d4ed8' : inv.paymentMethod === 'CASH' ? '#15803d' : '#b45309',
                            }}
                          >
                            {inv.paymentMethod}
                          </span>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <strong style={{ color: '#0f172a', fontSize: '14px', display: 'block' }}>₹{inv.grandTotal.toLocaleString('en-IN')}</strong>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>Incl. ₹{inv.cgst + inv.sgst} GST</span>
                        </td>
                        <td style={{ padding: '14px 18px', color: '#64748b', fontSize: '12px' }}>
                          {new Date(inv.settledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          <div style={{ fontSize: '11px' }}>{new Date(inv.settledAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={() => handlePrintSettledInvoice(inv)}
                            style={{
                              padding: '7px 12px',
                              borderRadius: '8px',
                              background: '#f8fafc',
                              color: '#0f172a',
                              border: '1px solid #cbd5e1',
                              fontWeight: 700,
                              fontSize: '12px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <Printer size={14} /> Receipt
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Split Bill Modal (Petpooja Parity: Equal & Itemized Splits) */}
      <BillSplitModal
        isOpen={showSplitCalculator}
        onClose={() => setShowSplitCalculator(false)}
        bill={selectedBill}
        onSplitEqually={handleSplitEqually}
        onSplitByItems={handleSplitByItems}
      />

      {/* Shift Float & Drawer Reconciliation Modal */}
      {showShiftFloatModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)', display: 'grid', placeItems: 'center', zIndex: 9999, padding: '20px' }}>
          <div className="modal-animate-enter" style={{ background: '#fff', padding: '24px', borderRadius: '16px', maxWidth: '480px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Cash Drawer & Till Float</h3>
                <small style={{ color: '#64748b' }}>Reconcile physical cash drawer against system transactions</small>
              </div>
              <button type="button" onClick={() => setShowShiftFloatModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: '12px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '13px', color: '#64748b' }}>Morning Opening Cash Float:</span>
                <strong style={{ fontSize: '13px' }}>₹{openingFloat}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '13px', color: '#64748b' }}>Cash Sales Logged Today:</span>
                <strong style={{ fontSize: '13px', color: '#16a34a' }}>+₹{cashSalesAccumulator}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f1f5f9', borderRadius: '8px', borderTop: '2px solid #cbd5e1' }}>
                <span style={{ fontSize: '14px', fontWeight: 700 }}>Expected Drawer Balance:</span>
                <strong style={{ fontSize: '14px', color: '#0f172a' }}>₹{expectedCashInDrawer}</strong>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                  Physical Cash Counted in Drawer (₹):
                </label>
                <input
                  type="number"
                  value={countedCash}
                  onChange={(e) => setCountedCash(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px', fontWeight: 700 }}
                />
              </div>

              {/* Variance Indicator */}
              <div
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  background: cashVariance === 0 ? '#dcfce7' : cashVariance > 0 ? '#eff6ff' : '#fee2e2',
                  color: cashVariance === 0 ? '#15803d' : cashVariance > 0 ? '#1d4ed8' : '#b91c1c',
                  fontWeight: 700,
                  fontSize: '13px',
                  textAlign: 'center',
                }}
              >
                {cashVariance === 0
                  ? '✓ Perfect Reconciliation (0 Variance)'
                  : cashVariance > 0
                  ? `Excess Cash: +₹${cashVariance}`
                  : `Drawer Shortage: -₹${Math.abs(cashVariance)}`}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setShowShiftFloatModal(false);
                  showToast('Cashier shift drawer committed with audit signoff.', 'success');
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  background: '#0f172a',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sign Off & Close Shift
              </button>
            </div>
          </div>
        </div>
      )}

      {/* High-Fidelity 80mm ESC/POS Thermal Receipt Preview */}
      {showThermalPreview && (previewInvoice || selectedBill) && (() => {
        const receipt = previewInvoice
          ? {
              orderNumber: previewInvoice.orderNumber,
              invoiceId: previewInvoice.id,
              table: previewInvoice.table,
              waiter: previewInvoice.waiter,
              time: new Date(previewInvoice.settledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              items: previewInvoice.items,
              subtotal: previewInvoice.subtotal,
              discountPercent: previewInvoice.discountPercent,
              discountAmount: previewInvoice.discountAmount,
              cgst: previewInvoice.cgst,
              sgst: previewInvoice.sgst,
              grandTotal: previewInvoice.grandTotal,
              paymentMode: previewInvoice.paymentMethod,
            }
          : selectedBill
          ? {
              orderNumber: selectedBill.orderNumber,
              invoiceId: undefined,
              table: selectedBill.table,
              waiter: selectedBill.waiter,
              time: selectedBill.time,
              items: selectedBill.items,
              subtotal,
              discountPercent,
              discountAmount,
              cgst,
              sgst,
              grandTotal,
              paymentMode,
            }
          : null;

        if (!receipt) return null;

        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)', display: 'grid', placeItems: 'center', zIndex: 9999, padding: '20px' }}>
            <div className="modal-animate-enter" style={{ background: '#fff', borderRadius: '16px', maxWidth: '380px', width: '100%', padding: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#ef4444' }}>80MM THERMAL RECEIPT</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowThermalPreview(false);
                    setPreviewInvoice(null);
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Thermal Print Slip Mock */}
              <div
                className="printable-thermal-receipt"
                style={{
                  background: '#fafafa',
                  border: '1px dashed #94a3b8',
                  borderRadius: '8px',
                  padding: '20px 16px',
                  fontFamily: 'Courier, monospace',
                  fontSize: '12px',
                  lineHeight: 1.4,
                  color: '#111',
                }}
              >
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <strong style={{ fontSize: '15px' }}>{activeRestaurant.name.toUpperCase()}</strong>
                  <div>{activeRestaurant.city} Main Outlet</div>
                  <div>GSTIN: 27AABCS1429B1Z{activeRestaurant.id || '1'}</div>
                  <div>FSSAI: 115210340001{activeRestaurant.id || '23'}</div>
                  {receipt.invoiceId && <div style={{ fontWeight: 'bold' }}>{receipt.invoiceId}</div>}
                  <div>--------------------------------</div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Bill: {receipt.orderNumber}</span>
                  <span>{receipt.table}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span>Server: {receipt.waiter}</span>
                  <span>{receipt.time}</span>
                </div>
                <div>--------------------------------</div>

                <div style={{ margin: '8px 0' }}>
                  {receipt.items.map((i) => (
                    <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{i.qty}x {i.name}</span>
                      <span>₹{i.price * i.qty}</span>
                    </div>
                  ))}
                </div>

                <div>--------------------------------</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>SUBTOTAL:</span>
                  <span>₹{receipt.subtotal}</span>
                </div>
                {receipt.discountPercent > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>DISC ({receipt.discountPercent}%):</span>
                    <span>-₹{receipt.discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>CGST (2.5%):</span>
                  <span>₹{receipt.cgst}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>SGST (2.5%):</span>
                  <span>₹{receipt.sgst}</span>
                </div>
                <div>--------------------------------</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 800 }}>
                  <span>TOTAL PAID:</span>
                  <span>₹{receipt.grandTotal}</span>
                </div>
                <div>Tender Mode: {receipt.paymentMode}</div>

                {/* Printable Dynamic UPI QR Code for Contactless Payment */}
                <div style={{ textAlign: 'center', margin: '12px 0 8px', borderTop: '1px dashed #94a3b8', borderBottom: '1px dashed #94a3b8', padding: '8px 0' }}>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
                    📱 SCAN TO PAY VIA UPI (GPay/PhonePe/Paytm)
                  </div>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=2&data=${encodeURIComponent(
                      generateUPIQRCodeURI({
                        upiId: 'ebizpos@icici',
                        payeeName: activeRestaurant.name,
                        amount: receipt.grandTotal,
                        transactionRef: (receipt.orderNumber || 'ORD101').replace(/[^a-zA-Z0-9]/g, ''),
                        note: `${activeRestaurant.name} Bill`
                      })
                    )}`}
                    alt="UPI QR Code"
                    style={{ width: '120px', height: '120px', margin: '0 auto', display: 'block' }}
                  />
                  <div style={{ fontSize: '9px', color: '#64748b', marginTop: '4px' }}>
                    UPI ID: ebizpos@icici &bull; Fast Checkout
                  </div>
                </div>

                <div>--------------------------------</div>
                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                  ** THANK YOU! VISIT AGAIN **
                </div>
                <div style={{ textAlign: 'center', fontSize: '10px', color: '#64748b', marginTop: '4px' }}>
                  [ESC/POS AUTO-CUT COMMITTED]
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    setShowThermalPreview(false);
                    setPreviewInvoice(null);
                    showToast('Thermal invoice job dispatched to ESC/POS print buffer', 'success');
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '8px',
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Printer size={16} /> Print to 80mm
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowThermalPreview(false);
                    setPreviewInvoice(null);
                  }}
                  style={{
                    padding: '12px 18px',
                    borderRadius: '8px',
                    background: '#f1f5f9',
                    color: '#475569',
                    border: 'none',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* New Bill Modal */}
      {showNewBillModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 9999, padding: '20px' }}>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', maxWidth: '520px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: 800 }}>Create New Table Bill</h3>
            <form onSubmit={handleCreateNewBill} style={{ display: 'grid', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Table Number</label>
                <select
                  value={newTable}
                  onChange={(e) => setNewTable(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  {getDiningTables(activeRestaurant.name).map((t) => (
                    <option key={t.id} value={`Table ${t.id}`}>
                      {`Table ${t.id} (${t.floor || 'Dining Floor'})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Customer Name / Reference</label>
                <input
                  placeholder="e.g. Anand Shinde"
                  value={newCustomer}
                  onChange={(e) => setNewCustomer(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Add Dish to Table</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {menuCatalog.slice(0, 4).map((m) => (
                    <button
                      type="button"
                      key={m.name}
                      onClick={() =>
                        setNewItems([...newItems, { id: String(Date.now()), name: m.name, price: m.price, qty: 1 }])
                      }
                      style={{ padding: '6px 10px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: 600 }}
                    >
                      + {m.name} (₹{m.price})
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowNewBillModal(false)}
                  style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 20px', borderRadius: '8px', background: '#ef4444', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                >
                  Confirm & Open Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Cashier Keyboard Shortcuts Modal */}
      {showHotkeysModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
          onClick={() => setShowHotkeysModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Keyboard size={20} color="#ef4444" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Cashier POS Fast Shortcuts</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHotkeysModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {[
                { key: 'F1', desc: 'Toggle keyboard shortcuts guide' },
                { key: 'F2', desc: 'Focus instant bill / table search bar' },
                { key: '1', desc: 'Select UPI QR payment method' },
                { key: '2', desc: 'Select Cash tender method' },
                { key: '3', desc: 'Select EDC Card payment method' },
                { key: '4', desc: 'Select Split payment method' },
                { key: 'Enter', desc: 'Settle active bill & vacate table' },
                { key: 'Esc', desc: 'Dismiss active dialog or preview' },
              ].map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#f8fafc',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <span style={{ fontSize: '13px', color: '#334155' }}>{item.desc}</span>
                  <kbd
                    style={{
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      boxShadow: '0 2px 0 #cbd5e1',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '12px',
                      fontWeight: 800,
                      color: '#0f172a',
                    }}
                  >
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowHotkeysModal(false)}
              style={{
                width: '100%',
                marginTop: '16px',
                padding: '10px',
                borderRadius: '8px',
                border: 'none',
                background: '#0f172a',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close Guide (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierBillingModule;
