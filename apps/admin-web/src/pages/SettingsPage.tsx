import React, { useState } from 'react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  Receipt,
  Printer,
  CheckCircle2,
  Save,
  Building,
  Clock,
  ChefHat,
  Smartphone,
  Shield,
  RefreshCw,
  Lock,
  Flame,
  Edit,
} from 'lucide-react';
import {
  type RoleSettingsState,
  loadRoleSettings,
  saveRoleSettings,
  DEFAULT_ROLE_SETTINGS,
} from '../types/settings';
import '../OwnerDashboard.css';

export const SettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const { user } = useAuth();

  const [saved, setSaved] = useState(false);
  const [roleSettings, setRoleSettings] = useState<RoleSettingsState>(() => loadRoleSettings());

  // Determine initial role tab based on authenticated user
  const initialTab =
    user?.roles?.includes('BRANCH_MANAGER')
      ? 'manager'
      : user?.roles?.includes('ORGANIZATION_OWNER')
      ? 'owner'
      : 'owner';

  const [activeTab, setActiveTab] = useState<'owner' | 'manager' | 'kitchen' | 'cashier' | 'waiter' | 'platform'>(initialTab);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveRoleSettings(roleSettings);
    setSaved(true);
    showToast('Role configuration saved and synchronized across all branch stations.', 'success', 'Settings Synchronized');
    setTimeout(() => setSaved(false), 3500);
  };

  const handleResetTab = (tabKey: keyof RoleSettingsState) => {
    const updated = { ...roleSettings, [tabKey]: DEFAULT_ROLE_SETTINGS[tabKey] };
    setRoleSettings(updated);
    saveRoleSettings(updated);
    showToast(`${tabKey.toUpperCase()} settings restored to defaults.`, 'info');
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      {/* Page Heading */}
      <div className="owner-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="owner-eyebrow">ORGANIZATION & ROLE CONFIGURATION</span>
          <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '4px 0 6px', color: '#0f172a' }}>
            Store Operations & Station Settings
          </h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            Configure role boundaries, fiscal rules, KDS SLA alerts, and hardware triggers tailored for each operational persona.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={() => handleResetTab(activeTab)}
            className="action-button secondary-btn"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', fontSize: '13px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}
          >
            <RefreshCw size={14} /> Reset Tab Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="primary-action"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 20px', fontSize: '13.5px', fontWeight: 700 }}
          >
            <Save size={16} /> Save Configuration
          </button>
        </div>
      </div>

      {saved && (
        <div
          style={{
            padding: '14px 20px',
            background: '#dcfce7',
            color: '#15803d',
            borderRadius: '10px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 600,
            fontSize: '14px',
            border: '1px solid #bbf7d0',
          }}
        >
          <CheckCircle2 size={18} />
          Configuration preferences committed and synced across all branch terminals.
        </div>
      )}

      {/* Role Switcher Tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', margin: '20px 0 28px' }}>
        {[
          { id: 'owner', label: 'Legal & Financial', sub: 'Restaurant Owner', icon: Building },
          { id: 'manager', label: 'Floor & Shifts', sub: 'Branch Manager', icon: Clock },
          { id: 'kitchen', label: 'Kitchen KDS', sub: 'Chef / Kitchen', icon: ChefHat },
          { id: 'cashier', label: 'Billing & POS', sub: 'Cashier Desk', icon: Printer },
          { id: 'waiter', label: 'Handheld POS', sub: 'Service Captain', icon: Smartphone },
          { id: 'platform', label: 'Platform SaaS', sub: 'Super Admin', icon: Shield },
        ].map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: '10px',
                border: isActive ? '1px solid #0f172a' : '1px solid #e2e8f0',
                background: isActive ? '#0f172a' : '#ffffff',
                color: isActive ? '#ffffff' : '#334155',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease',
                boxShadow: isActive ? '0 4px 12px rgba(15, 23, 42, 0.15)' : 'none',
              }}
            >
              <TabIcon size={18} color={isActive ? '#ef4444' : '#64748b'} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, lineHeight: 1.2 }}>{tab.label}</div>
                <div style={{ fontSize: '11px', color: isActive ? '#94a3b8' : '#64748b', marginTop: '2px' }}>{tab.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} style={{ display: 'grid', gap: '24px' }}>
        {/* Tab 1: ORGANIZATION_OWNER */}
        {activeTab === 'owner' && (
          <>
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Building size={18} color="#ef4444" /> Business & Legal Entity Profile
                  </h3>
                  <p>Printed on customer tax invoices, GSTR-1 summaries, and thermal slips</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Restaurant / Brand Name
                  </label>
                  <input
                    value={roleSettings.owner.restaurantName}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, restaurantName: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Registered Legal Entity
                  </label>
                  <input
                    value={roleSettings.owner.legalEntity}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, legalEntity: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    GSTIN (Goods and Services Tax ID)
                  </label>
                  <input
                    value={roleSettings.owner.gstin}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, gstin: e.target.value.toUpperCase() } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    FSSAI License Number
                  </label>
                  <input
                    value={roleSettings.owner.fssaiLicense}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, fssaiLicense: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace' }}
                    required
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Registered Head Office Address
                  </label>
                  <input
                    value={roleSettings.owner.registeredAddress}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, registeredAddress: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                  />
                </div>
              </div>
            </section>

            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Receipt size={18} color="#ef4444" /> Taxation, Charges & Invoice Sequence
                  </h3>
                  <p>Configure GST breakdown, service charges, and automated invoice sequencing</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    GST Tax Regime
                  </label>
                  <select
                    value={roleSettings.owner.gstTaxRegime}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, gstTaxRegime: e.target.value as any } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="5% Composite (No ITC)">5% Composite (2.5% CGST + 2.5% SGST)</option>
                    <option value="18% Regular GST">18% Regular GST (AC Dine-in with ITC)</option>
                    <option value="0% Tax Exempt">0% Tax Exempt (SEZ / Institutional)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Optional Service Charge
                  </label>
                  <select
                    value={roleSettings.owner.serviceChargeRate}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, serviceChargeRate: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="0">0% (Disabled - CCPA Guideline)</option>
                    <option value="5">5% (Discretionary)</option>
                    <option value="10">10% (Banquet / Large Party)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Invoice Series Prefix
                  </label>
                  <input
                    value={roleSettings.owner.invoicePrefix}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, invoicePrefix: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Invoice Round-off Method
                  </label>
                  <select
                    value={roleSettings.owner.roundOffMode}
                    onChange={(e) => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, roundOffMode: e.target.value as any } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="Nearest ₹1">Nearest ₹1 (Commercial Std)</option>
                    <option value="Floor (Down)">Floor Round Down</option>
                    <option value="Ceiling (Up)">Ceiling Round Up</option>
                    <option value="Exact Decimals">Exact 2 Decimals (No Rounding)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Mandatory Customer Mobile for Invoices Exceeding ₹500</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Prompts cashier for 10-digit mobile number for audit trail and digital WhatsApp receipt dispatch.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, mandatoryCustomerPhone: !roleSettings.owner.mandatoryCustomerPhone } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.owner.mandatoryCustomerPhone ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.owner.mandatoryCustomerPhone ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Tab 2: BRANCH_MANAGER */}
        {activeTab === 'manager' && (
          <>
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={18} color="#ef4444" /> Floor Speed of Service (SOS) & Seating Timers
                  </h3>
                  <p>Prevent table squatting and track table turnover velocity</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Table Squatting Alert Threshold
                  </label>
                  <select
                    value={roleSettings.manager.tableSquatAlertMin}
                    onChange={(e) => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, tableSquatAlertMin: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="45">45 Minutes (Fast Casual)</option>
                    <option value="60">60 Minutes (Standard Dine-in)</option>
                    <option value="90">90 Minutes (Fine Dining / Lounge)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Shift Opening Time
                  </label>
                  <input
                    type="time"
                    value={roleSettings.manager.openingShiftTime}
                    onChange={(e) => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, openingShiftTime: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Shift Closing Cutoff
                  </label>
                  <input
                    type="time"
                    value={roleSettings.manager.closingShiftTime}
                    onChange={(e) => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, closingShiftTime: e.target.value } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Mandatory Guest Cover Count on Seating</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Captains must punch number of guests before adding dishes to calculate average spend per cover (APC).</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, mandatoryGuestCovers: !roleSettings.manager.mandatoryGuestCovers } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.manager.mandatoryGuestCovers ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.mandatoryGuestCovers ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-Release Table to Available on Bill Settlement</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Instantly marks table green in floor map once cashier confirms cash/card/UPI payment.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, autoReleaseTableOnBill: !roleSettings.manager.autoReleaseTableOnBill } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.manager.autoReleaseTableOnBill ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.autoReleaseTableOnBill ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>
              </div>
            </section>

            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Lock size={18} color="#ef4444" /> Cash Drawer & Discount Safeguards
                  </h3>
                  <p>Protect revenue from unauthorized voids and drawer discrepancies</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Max Cashier Discount without Manager PIN
                  </label>
                  <select
                    value={roleSettings.manager.maxCashierDiscountNoPin}
                    onChange={(e) => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, maxCashierDiscountNoPin: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="0">0% (Strict: All discounts require Manager PIN)</option>
                    <option value="5">5% (Discretionary goodwill)</option>
                    <option value="10">10% (Standard staff allowance)</option>
                    <option value="15">15% (Senior Cashier only)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Drawer Variance Escalation Limit (₹)
                  </label>
                  <input
                    type="number"
                    value={roleSettings.manager.varianceAlertThreshold}
                    onChange={(e) => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, varianceAlertThreshold: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Require Supervisor PIN for Item Voids after KOT Punch</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Prevents food theft by ensuring items already sent to kitchen cannot be deleted without audit trace.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, requireManagerVoidApproval: !roleSettings.manager.requireManagerVoidApproval } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.manager.requireManagerVoidApproval ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.requireManagerVoidApproval ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Enforce Cash Drawer Blind Drop on Shift Close</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Cashier enters physical note counts blindly without seeing system expected total to prevent pocketing surplus.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, enforceBlindDrop: !roleSettings.manager.enforceBlindDrop } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.manager.enforceBlindDrop ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.enforceBlindDrop ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Tab 3: KITCHEN_STAFF */}
        {activeTab === 'kitchen' && (
          <>
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ChefHat size={18} color="#ef4444" /> KDS SLA Progressive Alert Thresholds
                  </h3>
                  <p>Live timers for ticket status transitions and visual breach escalation</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Amber Warning SLA (Minutes)
                  </label>
                  <select
                    value={roleSettings.kitchen.kdsAmberSlaMin}
                    onChange={(e) => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, kdsAmberSlaMin: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="8">8 Minutes (Express / QSR)</option>
                    <option value="10">10 Minutes (Recommended)</option>
                    <option value="15">15 Minutes (Fine Dine Courses)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Red SLA Breach Threshold (Minutes)
                  </label>
                  <select
                    value={roleSettings.kitchen.kdsRedSlaMin}
                    onChange={(e) => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, kdsRedSlaMin: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="15">15 Minutes (Express)</option>
                    <option value="20">20 Minutes (Standard Breach)</option>
                    <option value="25">25 Minutes (Slow Cook / Tandoor)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Audio Chime on New KOT
                  </label>
                  <select
                    value={roleSettings.kitchen.kdsAudioChime}
                    onChange={(e) => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, kdsAudioChime: e.target.value as any } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="Bell Chime">Bell Chime (Clear high tone)</option>
                    <option value="Double Beep">Double Beep (Kitchen buzzer)</option>
                    <option value="Digital Siren">Digital Siren (Peak rush)</option>
                    <option value="Mute">Mute (Silent visual only)</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Flame size={18} color="#ef4444" /> Station Split Routing & Food Safety Controls
                  </h3>
                  <p>Route dishes to respective kitchen lines and highlight allergies</p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-Split KOT by Kitchen Station (Curry, Tandoor, Chinese, Bar)</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Dispatches individual station items to their respective chef display screen while keeping unified order ID.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, autoSplitKotByStation: !roleSettings.kitchen.autoSplitKotByStation } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.kitchen.autoSplitKotByStation ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.autoSplitKotByStation ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Highlight Allergy & Dietary Cooking Notes in Bold Red</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Special dietary flags (Jain, Gluten-free, Nut allergy, No onion/garlic) appear highlighted with high-contrast badge.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, dietaryBoldAlert: !roleSettings.kitchen.dietaryBoldAlert } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.kitchen.dietaryBoldAlert ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.dietaryBoldAlert ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-86'd (Sold Out) Dishes when Raw Stock hits Zero</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Links inventory decrement directly to menu stockout to prevent punching dishes that kitchen cannot cook.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, autoStockoutOnZeroStock: !roleSettings.kitchen.autoStockoutOnZeroStock } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.kitchen.autoStockoutOnZeroStock ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.autoStockoutOnZeroStock ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Tab 4: CASHIER */}
        {activeTab === 'cashier' && (
          <>
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Printer size={18} color="#ef4444" /> Thermal Receipt Printer & ESC/POS Protocol
                  </h3>
                  <p>Configure hardware printing triggers and counter station peripherals</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Thermal Paper Roll Width
                  </label>
                  <select
                    value={roleSettings.cashier.receiptPaperWidth}
                    onChange={(e) => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, receiptPaperWidth: e.target.value as any } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="80mm (Standard)">80mm (Standard 48-char ESC/POS)</option>
                    <option value="58mm (Compact)">58mm (Compact 32-char Mobile Printer)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Default Payment Tender Priority
                  </label>
                  <select
                    value={roleSettings.cashier.defaultPaymentMode}
                    onChange={(e) => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, defaultPaymentMode: e.target.value as any } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="UPI Dynamic QR">UPI Dynamic QR (Fastest Settlement)</option>
                    <option value="Cash">Cash Currency Drawer</option>
                    <option value="Credit/Debit Card">Card EDC Terminal</option>
                    <option value="Split Tender">Split Tender (Multi-Guest)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Hardware Auto-Cut on ESC/POS Receipt</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Dispatches partial guillotine knife trigger (GS V 66 0) to printer immediately after bill print.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, thermalAutoCut: !roleSettings.cashier.thermalAutoCut } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.cashier.thermalAutoCut ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.thermalAutoCut ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Print Kitchen KOT Duplicate at Cashier Desk</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Spits physical audit slip at cashier desk whenever waiter punches KOT for immediate beverage/counter dispatch.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, printKotDuplicate: !roleSettings.cashier.printKotDuplicate } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.cashier.printKotDuplicate ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.printKotDuplicate ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Print Dynamic UPI / BharatPe QR Code on Invoice</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Generates instantaneous NPCI BharatPe QR with exact payable rupee total for contactless customer scan-and-pay.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, printOutletQr: !roleSettings.cashier.printOutletQr } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.cashier.printOutletQr ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.printOutletQr ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Tab 5: WAITER */}
        {activeTab === 'waiter' && (
          <>
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Smartphone size={18} color="#ef4444" /> Handheld POS Ergonomics & Order Punching
                  </h3>
                  <p>Optimize speed of service for captain handhelds and tablet terminals</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                    Default Suggested Guest Covers
                  </label>
                  <select
                    value={roleSettings.waiter.defaultCoverCount}
                    onChange={(e) => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, defaultCoverCount: Number(e.target.value) } })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <option value="1">1 Guest (Solo Dining)</option>
                    <option value="2">2 Guests (Couple / Standard)</option>
                    <option value="4">4 Guests (Family Dining)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      Quick-Fire KOT Mode <span style={{ fontSize: '11px', padding: '2px 6px', background: '#dbeafe', color: '#1e40af', borderRadius: '4px', fontWeight: 700 }}>SPEED BOOST</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Skips secondary confirmation modal when captain taps "Fire KOT" for hyper-fast service during peak hours.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, quickFireKot: !roleSettings.waiter.quickFireKot } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.waiter.quickFireKot ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.waiter.quickFireKot ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-Hide 86'd (Sold-Out) Dishes from Handheld Menu</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Hides dishes marked sold out in kitchen instead of showing them greyed out to declutter mobile screen.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, autoHideSoldOut86: !roleSettings.waiter.autoHideSoldOut86 } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.waiter.autoHideSoldOut86 ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.waiter.autoHideSoldOut86 ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Haptic Tactile Feedback on Adding Dishes</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Triggers subtle vibration pulse on mobile device when an item or modifier is tapped.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, hapticVibration: !roleSettings.waiter.hapticVibration } })}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: roleSettings.waiter.hapticVibration ? '#ef4444' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.waiter.hapticVibration ? '23px' : '3px', transition: 'all 0.2s' }} />
                  </button>
                </div>
              </div>
            </section>

            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Edit size={18} color="#ef4444" /> Quick-Punched Cooking Notes & Dietary Badges
                  </h3>
                  <p>One-touch shortcut tags displayed on captain handheld terminal</p>
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                  One-Touch Dietary Badges (Comma-Separated)
                </label>
                <input
                  value={roleSettings.waiter.quickCookingBadges}
                  onChange={(e) => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, quickCookingBadges: e.target.value } })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>
            </section>
          </>
        )}

        {/* Tab 6: PLATFORM_ADMIN */}
        {activeTab === 'platform' && (
          <section className="owner-panel">
            <div className="owner-panel-heading">
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={18} color="#ef4444" /> Platform SaaS Governance & Cloud Defaults
                </h3>
                <p>Global platform configuration and multi-tenant quotas</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginTop: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                  Platform Name
                </label>
                <input
                  value={roleSettings.platform.platformName}
                  onChange={(e) => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, platformName: e.target.value } })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                  Platform Admin Support Email
                </label>
                <input
                  value={roleSettings.platform.supportEmail}
                  onChange={(e) => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, supportEmail: e.target.value } })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: '#1e293b' }}>
                  Base Currency
                </label>
                <select
                  value={roleSettings.platform.defaultCurrency}
                  onChange={(e) => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, defaultCurrency: e.target.value as any } })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                >
                  <option value="INR (₹)">INR (₹) - Indian Rupee</option>
                  <option value="USD ($)">USD ($) - US Dollar</option>
                  <option value="EUR (€)">EUR (€) - Euro</option>
                  <option value="AED (د.إ)">AED (د.إ) - UAE Dirham</option>
                </select>
              </div>
            </div>
          </section>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
          <button
            type="submit"
            className="primary-action"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 28px',
              fontSize: '15px',
              fontWeight: 700,
            }}
          >
            <Save size={18} />
            Commit Configuration
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
