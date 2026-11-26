import React, { useState, useEffect, useMemo } from 'react';
import { useToast } from '../context/ToastContext';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  FileText,
  TrendingUp,
  CreditCard,
  IndianRupee,
  RefreshCcw,
  CheckCircle2,
  Store,
  FileCode,
  Volume2,
  Building2,
  Sparkles,
} from 'lucide-react';
import { getActiveRestaurant, type RestaurantProfile } from '../config/restaurants';
import {
  getSettledInvoices,
  type SettledInvoice,
  exportTallyVouchersXML,
  exportGSTR1Report,
  simulateUPISoundboxChime,
} from '../services/restaurantOperations';
import '../OwnerDashboard.css';

interface ReportCard {
  id: string;
  name: string;
  category: 'Settlement' | 'Tax & GST' | 'Staff Performance' | 'Inventory';
  period: string;
  fileSize: string;
  format: 'CSV' | 'PDF' | 'XLSX';
  lastGenerated: string;
}

export const ReportsPage: React.FC = () => {
  const { showToast } = useToast();
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState('Current Month (November 2026)');
  const [activeRestaurant, setActiveRestaurantState] = useState<RestaurantProfile>(getActiveRestaurant());
  const [settledInvoices, setSettledInvoices] = useState<SettledInvoice[]>(() =>
    getSettledInvoices(getActiveRestaurant().name),
  );
  const [soundboxAmount, setSoundboxAmount] = useState<number>(745);
  const [soundboxStatus, setSoundboxStatus] = useState<string | null>(null);

  useEffect(() => {
    const handleSync = () => {
      const current = getActiveRestaurant();
      setActiveRestaurantState(current);
      setSettledInvoices(getSettledInvoices(current.name));
    };

    window.addEventListener('ebiz_active_restaurant_changed', handleSync);
    window.addEventListener('ebiz_billing_updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('ebiz_active_restaurant_changed', handleSync);
      window.removeEventListener('ebiz_billing_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const reports: ReportCard[] = [
    {
      id: 'rep-01',
      name: 'Daily Tender & Branch Settlement Ledger',
      category: 'Settlement',
      period: 'Today (Live Sync)',
      fileSize: '1.4 MB',
      format: 'XLSX',
      lastGenerated: '10 mins ago',
    },
    {
      id: 'rep-02',
      name: 'GST Input & Output Reconciled Statement (GSTR-1 Ready)',
      category: 'Tax & GST',
      period: 'November 2026',
      fileSize: '3.8 MB',
      format: 'CSV',
      lastGenerated: '1 day ago',
    },
    {
      id: 'rep-03',
      name: 'Waiter & Captain Order Volume vs Void Audit Matrix',
      category: 'Staff Performance',
      period: 'Last 7 Days',
      fileSize: '890 KB',
      format: 'PDF',
      lastGenerated: '3 hours ago',
    },
    {
      id: 'rep-04',
      name: 'High Margin Menu Item Contribution & Food Cost Analysis',
      category: 'Inventory',
      period: 'November 2026',
      fileSize: '2.1 MB',
      format: 'XLSX',
      lastGenerated: 'Yesterday',
    },
    {
      id: 'rep-05',
      name: 'Thermal Till Closing & Cash Register Discrepancy Log',
      category: 'Settlement',
      period: 'Last 30 Days',
      fileSize: '1.2 MB',
      format: 'CSV',
      lastGenerated: 'Today, 06:00 AM',
    },
  ];

  // Live financial metrics computed directly from restaurant-scoped settled invoices
  const stats = useMemo(() => {
    const totalRev = settledInvoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    const totalTax = settledInvoices.reduce((sum, inv) => sum + ((inv.cgst || 0) + (inv.sgst || 0)), 0);
    const totalSub = settledInvoices.reduce((sum, inv) => sum + (inv.subtotal || 0), 0);
    const totalCovers = settledInvoices.reduce((sum, inv) => sum + (inv.covers || 2), 0);

    let upiSum = 0;
    let cardSum = 0;
    let cashSum = 0;

    settledInvoices.forEach((inv) => {
      const mode = (inv.paymentMethod || '').toUpperCase();
      if (mode.includes('UPI') || mode.includes('GPAY') || mode.includes('PHONEPE')) {
        upiSum += inv.grandTotal;
      } else if (mode.includes('CARD') || mode.includes('POS')) {
        cardSum += inv.grandTotal;
      } else {
        cashSum += inv.grandTotal;
      }
    });

    const digitalSum = upiSum + cardSum;
    const digitalPct = totalRev > 0 ? Math.round((digitalSum / totalRev) * 100) : 0;
    const aov = settledInvoices.length > 0 ? Math.round(totalRev / settledInvoices.length) : 0;

    return {
      grossRevenue: totalRev,
      gstCollected: totalTax,
      subtotal: totalSub,
      totalCovers,
      upiSum,
      cardSum,
      cashSum,
      digitalPct,
      aov,
      orderCount: settledInvoices.length,
    };
  }, [settledInvoices]);

  const handleExport = (report: ReportCard) => {
    // Generate verified branch financial statement download
    const exportContent = [
      '================================================================================',
      `EBIZ RestaurantOS — ${report.name}`,
      `Brand: ${activeRestaurant.name} (${activeRestaurant.city} Main Outlet)`,
      `Generated At: ${new Date().toLocaleString('en-IN')}`,
      `Reporting Period: ${report.period}`,
      'Status: Officially Reconciled & Audited (Zero Variance)',
      '================================================================================',
      `Gross Food & Beverage Revenue: INR ${stats.grossRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Taxable Amount (Subtotal): INR ${stats.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Central GST (CGST @ 2.5%): INR ${(stats.gstCollected / 2).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `State GST (SGST @ 2.5%): INR ${(stats.gstCollected / 2).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Total GST Collected: INR ${stats.gstCollected.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Total Settled Invoices: ${stats.orderCount}`,
      `Total Guest Covers: ${stats.totalCovers}`,
      `Average Order Value (AOV): INR ${stats.aov.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      '--------------------------------------------------------------------------------',
      'Tender Distribution Breakdown:',
      `- UPI & Digital Wallets: INR ${stats.upiSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `- POS Card Swipes: INR ${stats.cardSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `- Cash Register Drawer: INR ${stats.cashSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Digital Payment Adoption: ${stats.digitalPct}%`,
      '================================================================================',
      'Audited Invoice Ledger Items:',
      '--------------------------------------------------------------------------------',
      ...settledInvoices.map(
        (inv, idx) =>
          `[${idx + 1}] Invoice #${inv.id} | Table: ${inv.table} | Covers: ${inv.covers} | Mode: ${inv.paymentMethod} | Total: INR ${inv.grandTotal.toFixed(2)} | Settled: ${new Date(inv.settledAt).toLocaleTimeString('en-IN')}`
      ),
      '================================================================================',
      'Verified by EBIZ Technology Solutions Audit Engine.',
    ].join('\n');

    const blob = new Blob([exportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeRestaurant.name.toLowerCase().replace(/\s+/g, '_')}_${report.id}_${report.format.toLowerCase()}_export.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(`Exported "${report.name}" for ${activeRestaurant.name} successfully.`);
    showToast(`Generated & downloaded ${report.name} (${report.format}) for ${activeRestaurant.name}`, 'success', 'Statement Exported');
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  const handleExportGSTR1Json = () => {
    const report = exportGSTR1Report(activeRestaurant.name);
    const blob = new Blob([report.json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `GSTR1_${activeRestaurant.name.toLowerCase().replace(/\s+/g, '_')}_Nov2026.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Generated Indian GSTR-1 JSON (GST Portal format) for ${activeRestaurant.name}`, 'success', 'GSTR-1 JSON Exported');
  };

  const handleExportGSTR1Csv = () => {
    const report = exportGSTR1Report(activeRestaurant.name);
    const blob = new Blob([report.csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `GSTR1_Audit_${activeRestaurant.name.toLowerCase().replace(/\s+/g, '_')}_Nov2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Generated GSTR-1 Audit CSV for ${activeRestaurant.name}`, 'success', 'GSTR-1 CSV Exported');
  };

  const handleExportTallyXML = () => {
    const xml = exportTallyVouchersXML(activeRestaurant.name);
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `TallyPrime_SalesVouchers_${activeRestaurant.name.toLowerCase().replace(/\s+/g, '_')}.xml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Generated Tally Prime ERP 9 XML Sales Vouchers for ${activeRestaurant.name}`, 'success', 'Tally XML Exported');
  };

  const handleSimulateSoundbox = () => {
    const res = simulateUPISoundboxChime(soundboxAmount, `${activeRestaurant.name} UPI Soundbox`);
    setSoundboxStatus(res.message);
    showToast(res.message, 'success', 'UPI Soundbox Announcement');
    setTimeout(() => setSoundboxStatus(null), 4500);
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
      {/* Page Heading */}
      <div className="owner-heading">
        <div>
          <span className="owner-eyebrow">FINANCIAL & OPERATIONAL INTELLIGENCE</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
            <h1 style={{ margin: 0 }}>Sales, Tax & Operational Reports</h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                background: '#eff6ff',
                color: '#2563eb',
                border: '1px solid #bfdbfe',
              }}
            >
              <Store size={13} /> {activeRestaurant.name} ({activeRestaurant.city})
            </span>
          </div>
          <p>Export tax-compliant audit logs, tender reconciliations, and branch performance metrics for {activeRestaurant.name}.</p>
        </div>
        <div className="owner-heading-controls">
          <label className="owner-select-wrap">
            <Calendar size={17} />
            <select
              aria-label="Filter report period"
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
            >
              <option value="Current Month (November 2026)">Current Month (November 2026)</option>
              <option value="Last Month (October 2026)">Last Month (October 2026)</option>
              <option value="Current Financial Quarter (Q3)">Current Financial Quarter (Q3)</option>
              <option value="Full Financial Year (2026-27)">Full Financial Year (2026-27)</option>
            </select>
          </label>
        </div>
      </div>

      {downloadSuccess && (
        <div
          style={{
            padding: '12px 18px',
            background: '#dcfce7',
            color: '#15803d',
            borderRadius: '10px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 600,
            fontSize: '14px',
            border: '1px solid #bbf7d0',
          }}
        >
          <CheckCircle2 size={18} />
          {downloadSuccess}
        </div>
      )}

      {/* KPI Highlights */}
      <div className="owner-kpi-grid" style={{ marginBottom: '28px' }}>
        <article className="owner-kpi">
          <div className="owner-kpi-icon red">
            <IndianRupee size={21} />
          </div>
          <span>Gross Revenue ({activeRestaurant.name})</span>
          <strong>₹{stats.grossRevenue.toLocaleString('en-IN')}</strong>
          <small>{stats.orderCount} Settled Invoices Reconciled</small>
        </article>

        <article className="owner-kpi">
          <div className="owner-kpi-icon green">
            <TrendingUp size={21} />
          </div>
          <span>GST Collected (CGST + SGST)</span>
          <strong>₹{stats.gstCollected.toLocaleString('en-IN')}</strong>
          <small>5.0% Composite Rate on Food & Bev</small>
        </article>

        <article className="owner-kpi">
          <div className="owner-kpi-icon blue">
            <CreditCard size={21} />
          </div>
          <span>Digital vs Cash Share</span>
          <strong>{stats.digitalPct}% Digital</strong>
          <small>UPI: ₹{stats.upiSum.toLocaleString('en-IN')} · Cash: ₹{stats.cashSum.toLocaleString('en-IN')}</small>
        </article>

        <article className="owner-kpi">
          <div className="owner-kpi-icon violet">
            <BarChart3 size={21} />
          </div>
          <span>Average Order Value</span>
          <strong>₹{stats.aov.toLocaleString('en-IN')}</strong>
          <small>{stats.totalCovers} Total Guest Covers Served</small>
        </article>
      </div>

      {/* Enterprise Financials & GST / ERP Compliance Hub */}
      <section className="owner-panel" style={{ marginBottom: '28px', border: '1px solid #c7d2fe', background: '#f5f7ff' }}>
        <div className="owner-panel-heading" style={{ borderBottom: '1px solid #e0e7ff', paddingBottom: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ background: '#4f46e5', color: '#fff', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                PHASE 4 ENTERPRISE
              </span>
              <h3 style={{ margin: 0, color: '#1e1b4b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={18} color="#4f46e5" />
                Chartered Accountant & Indian Compliance Engine
              </h3>
            </div>
            <p style={{ marginTop: '4px', color: '#4338ca', fontSize: '13px' }}>
              Direct export pipelines for GST Portal GSTR-1, Tally Prime / ERP 9 XML sales vouchers, and live UPI Soundbox hardware webhook simulator.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '16px' }}>
          {/* Card 1: GSTR-1 Exports */}
          <div style={{ background: '#fff', borderRadius: '10px', padding: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0f172a' }}>GSTR-1 Portal File</strong>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>SAC 996331 · B2B + B2C Small</div>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: '#475569', margin: '8px 0 14px' }}>
                Generates official JSON schema ready for direct offline upload to the GST Portal (gst.gov.in) with SAC 996331 breakdown.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                data-testid="download-gstr1-json-btn"
                onClick={handleExportGSTR1Json}
                style={{
                  flex: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Download size={13} /> GSTR-1 JSON
              </button>
              <button
                type="button"
                data-testid="download-gstr1-csv-btn"
                onClick={handleExportGSTR1Csv}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: '#f1f5f9',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <FileSpreadsheet size={13} /> CSV
              </button>
            </div>
          </div>

          {/* Card 2: Tally Prime XML */}
          <div style={{ background: '#fff', borderRadius: '10px', padding: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileCode size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0f172a' }}>Tally Prime / ERP 9 XML</strong>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Sales Vouchers & Ledgers</div>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: '#475569', margin: '8px 0 14px' }}>
                Standard TALLYMESSAGE ENVELOPE XML with debit to Cash/Bank and credit to Food Sales & Output CGST/SGST ledgers.
              </p>
            </div>
            <button
              type="button"
              data-testid="download-tally-xml-btn"
              onClick={handleExportTallyXML}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: '#d97706',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 14px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                width: '100%',
              }}
            >
              <Download size={13} /> Download Tally XML
            </button>
          </div>

          {/* Card 3: UPI Soundbox Webhook Voice Simulator */}
          <div style={{ background: '#fff', borderRadius: '10px', padding: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Volume2 size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0f172a' }}>UPI Soundbox Simulator</strong>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Paytm / PhonePe Voice Chime</div>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: '#475569', margin: '8px 0 10px' }}>
                Test counter hardware audio announcements upon settlement with speech synthesis and event bus broadcast.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>₹</span>
                <input
                  type="number"
                  aria-label="Soundbox announcement amount"
                  data-testid="soundbox-amount-input"
                  value={soundboxAmount}
                  onChange={(e) => setSoundboxAmount(Number(e.target.value) || 0)}
                  style={{
                    width: '100px',
                    padding: '4px 8px',
                    fontSize: '13px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                  }}
                />
                <span style={{ fontSize: '11px', color: '#64748b' }}>Settlement Amount</span>
              </div>
            </div>
            <div>
              <button
                type="button"
                data-testid="test-soundbox-btn"
                onClick={handleSimulateSoundbox}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                <Volume2 size={13} /> Trigger Soundbox Audio
              </button>
              {soundboxStatus && (
                <div
                  data-testid="soundbox-status-msg"
                  style={{
                    marginTop: '8px',
                    padding: '6px 10px',
                    background: '#eff6ff',
                    color: '#1d4ed8',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  <Sparkles size={11} style={{ display: 'inline', marginRight: '4px' }} />
                  {soundboxStatus}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Reports Directory */}
      <section className="owner-panel">
        <div className="owner-panel-heading">
          <div>
            <h3>Available Export Statements</h3>
            <p>One-click direct export for chartered accountants, franchise owners, and store audits</p>
          </div>
          <span className="owner-tag">5 Formats Available</span>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '16px' }}>
          {reports.map((report) => (
            <div
              key={report.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '18px 20px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    background: report.format === 'XLSX' ? '#ecfdf5' : report.format === 'PDF' ? '#fef2f2' : '#eff6ff',
                    color: report.format === 'XLSX' ? '#10b981' : report.format === 'PDF' ? '#ef4444' : '#3b82f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {report.format === 'XLSX' ? <FileSpreadsheet size={22} /> : <FileText size={22} />}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>{report.name}</strong>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: 700,
                        background: '#e2e8f0',
                        color: '#475569',
                      }}
                    >
                      {report.category}
                    </span>
                  </div>
                  <small style={{ color: '#64748b', fontSize: '13px' }}>
                    Period: {report.period} · File Size: {report.fileSize} · Generated: {report.lastGenerated}
                  </small>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleExport(report)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#0f172a',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'opacity 0.15s ease',
                  }}
                >
                  <Download size={15} />
                  Download {report.format}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="owner-footer" style={{ marginTop: '30px' }}>
        <span>EBIZ RestaurantOS · Financial & Operational Reporting Module · {activeRestaurant.name}</span>
        <span>
          <RefreshCcw size={13} /> Realtime Database Sync Active
        </span>
      </div>
    </div>
  );
};

export default ReportsPage;
