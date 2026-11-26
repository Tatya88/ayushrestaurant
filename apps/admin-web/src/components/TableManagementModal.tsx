import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  QrCode,
  Printer,
  Download,
  ExternalLink,
  Users,
  AlertCircle,
} from 'lucide-react';
import {
  getDiningTables,
  addDiningTable,
  updateDiningTable,
  deleteDiningTable,
  setTableStatusOverride,
  resetAllTablesToAvailable,
  type TableState,
  type TableStatus,
} from '../services/restaurantOperations';
import { getActiveRestaurant } from '../config/restaurants';
import { renderQRCodeSVG } from '../utils/qrCode';
import { useToast } from '../context/ToastContext';

interface TableManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTableSelected?: (tableId: string) => void;
}

export const TableManagementModal: React.FC<TableManagementModalProps> = ({
  isOpen,
  onClose,
  onTableSelected,
}) => {
  const { showToast } = useToast();
  const activeRestaurant = getActiveRestaurant();
  const [tables, setTables] = useState<TableState[]>(() => getDiningTables(activeRestaurant.name));
  const [selectedTable, setSelectedTable] = useState<TableState | null>(null);
  const [filterSection, setFilterSection] = useState<string>('ALL');

  // Form states for Add / Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [formNumber, setFormNumber] = useState('');
  const [formFloor, setFormFloor] = useState<TableState['floor']>('Ground Floor');
  const [formSeats, setFormSeats] = useState(4);
  const [errorMsg, setErrorMsg] = useState('');

  const refreshTables = () => {
    const list = getDiningTables(activeRestaurant.name);
    setTables(list);
    if (selectedTable) {
      const match = list.find((t) => t.id === selectedTable.id);
      setSelectedTable(match || list[0] || null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const list = getDiningTables(activeRestaurant.name);
      setTables(list);
      if (list.length > 0 && !selectedTable) {
        setSelectedTable(list[0]);
      }
    }
  }, [isOpen, activeRestaurant.name]);

  if (!isOpen) return null;

  const filteredTables = tables.filter((t) => {
    if (filterSection === 'ALL') return true;
    return t.floor === filterSection;
  });

  const getMenuUrl = (tableId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
    return `${origin}/menu/${tableId}?restaurant=${encodeURIComponent(activeRestaurant.name)}`;
  };

  const handleStatusChange = (tableId: string, newStatus: TableStatus) => {
    setTableStatusOverride(tableId, newStatus, activeRestaurant.name);
    refreshTables();
    showToast(`Table ${tableId} marked as ${newStatus}`, 'info', 'Status Updated');
  };

  const handleResetAllTables = () => {
    if (confirm(`Reset all tables at ${activeRestaurant.name} to Available?`)) {
      resetAllTablesToAvailable(activeRestaurant.name);
      refreshTables();
      showToast('All tables reset to Available', 'success', 'Floor Reset');
    }
  };

  const handleStartAdd = () => {
    setIsEditing(true);
    setEditingTableId(null);
    const nextNum = `T-${String(tables.length + 1).padStart(2, '0')}`;
    setFormNumber(nextNum);
    setFormFloor('Ground Floor');
    setFormSeats(4);
    setErrorMsg('');
  };

  const handleStartEdit = (t: TableState) => {
    setIsEditing(true);
    setEditingTableId(t.id);
    setFormNumber(t.id);
    setFormFloor(t.floor);
    setFormSeats(t.seats);
    setErrorMsg('');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const tableId = formNumber.trim().toUpperCase();
    if (!tableId) {
      setErrorMsg('Table number is required (e.g. T-09)');
      return;
    }

    try {
      if (editingTableId) {
        updateDiningTable(activeRestaurant.name, editingTableId, {
          name: `Table ${tableId}`,
          floor: formFloor,
          seats: formSeats,
        });
        showToast(`Table ${tableId} updated successfully`, 'success', 'Table Updated');
      } else {
        addDiningTable(activeRestaurant.name, {
          id: tableId,
          name: `Table ${tableId}`,
          floor: formFloor,
          seats: formSeats,
          status: 'Available',
          restaurantName: activeRestaurant.name,
        });
        showToast(`New Table ${tableId} added to floor layout`, 'success', 'Table Added');
      }
      setIsEditing(false);
      refreshTables();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save table';
      setErrorMsg(msg);
    }
  };

  const handleDeleteTable = (tableId: string) => {
    if (confirm(`Are you sure you want to delete table ${tableId}?`)) {
      deleteDiningTable(activeRestaurant.name, tableId);
      showToast(`Table ${tableId} removed from floor map`, 'info', 'Table Deleted');
      refreshTables();
    }
  };

  const handleDownloadSVG = (table: TableState) => {
    const svgStr = renderQRCodeSVG(getMenuUrl(table.id), { size: 400 });
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-Table-${table.id}-${activeRestaurant.name.replace(/\s+/g, '_')}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`QR Code SVG downloaded for Table ${table.id}`, 'success', 'Downloaded');
  };

  const handlePrintTentCard = (table: TableState) => {
    const qrSvg = renderQRCodeSVG(getMenuUrl(table.id), { size: 260 });
    const printWindow = window.open('', '_blank', 'width=700,height=900');
    if (!printWindow) {
      showToast('Popup blocker prevented print window', 'warning');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Table Tent Card - ${table.id}</title>
          <style>
            @page { size: A5 portrait; margin: 15mm; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #0f172a;
              text-align: center;
              margin: 0;
              padding: 20px;
            }
            .card {
              border: 3px solid #0f172a;
              border-radius: 16px;
              padding: 30px 20px;
              max-width: 440px;
              margin: 0 auto;
            }
            .brand {
              font-size: 24px;
              font-weight: 800;
              letter-spacing: -0.5px;
              margin-bottom: 4px;
              text-transform: uppercase;
            }
            .city {
              font-size: 13px;
              color: #64748b;
              font-weight: 600;
              margin-bottom: 24px;
            }
            .table-badge {
              display: inline-block;
              background: #e52432;
              color: #ffffff;
              font-size: 32px;
              font-weight: 900;
              padding: 8px 30px;
              border-radius: 12px;
              margin-bottom: 20px;
              letter-spacing: 1px;
            }
            .qr-wrap {
              background: #ffffff;
              padding: 16px;
              display: inline-block;
              border-radius: 12px;
              box-shadow: 0 4px 14px rgba(0,0,0,0.08);
              margin-bottom: 20px;
            }
            .instructions {
              font-size: 16px;
              font-weight: 700;
              color: #0f172a;
              margin-bottom: 6px;
            }
            .subtext {
              font-size: 13px;
              color: #64748b;
              margin-bottom: 24px;
              line-height: 1.4;
            }
            .footer-tags {
              font-size: 12px;
              font-weight: 700;
              color: #e52432;
              display: flex;
              justify-content: center;
              gap: 16px;
              border-top: 1px dashed #cbd5e1;
              padding-top: 14px;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="brand">${activeRestaurant.name}</div>
            <div class="city">${activeRestaurant.city} Outlet • Managed POS Edition</div>
            
            <div class="table-badge">${table.id}</div>
            
            <div class="qr-wrap">
              ${qrSvg}
            </div>

            <div class="instructions">📱 SCAN CAMERA TO VIEW MENU &amp; ORDER</div>
            <div class="subtext">
              Instant digital ordering • Real-time kitchen status • Call Floor Waiter
            </div>

            <div class="footer-tags">
              <span>🌱 Pure Veg Options</span>
              <span>⚡ Fast Service</span>
              <span>💳 UPI / Cash / Card</span>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '1050px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f8fafc',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <QrCode size={22} color="#e52432" />
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
                Dining Tables & Contactless QR Station
              </h2>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
              Manage tables, live status, and generate printable QR tent cards for <strong>{activeRestaurant.name}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={handleResetAllTables}
              style={{
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #cbd5e1',
                padding: '8px 14px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
              title="Reset all tables to clean Available state"
            >
              ⟳ Reset All to Available
            </button>
            <button
              type="button"
              onClick={handleStartAdd}
              style={{
                background: '#e52432',
                color: '#ffffff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 8px rgba(229, 36, 50, 0.25)',
              }}
            >
              <Plus size={16} /> Add Table
            </button>
            <button
              type="button"
              aria-label="Close Table Station"
              onClick={onClose}
              style={{
                background: '#e2e8f0',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} color="#475569" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left Table Grid, Right QR Tent Card Preview */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Column: Tables List */}
          <div
            style={{
              flex: '1 1 55%',
              borderRight: '1px solid #e2e8f0',
              padding: '20px',
              overflowY: 'auto',
            }}
          >
            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
              {['ALL', 'Ground Floor', 'Family Hall', 'Terrace Garden', 'Sea Lounge', 'Grand Courtyard'].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setFilterSection(sec)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: filterSection === sec ? '#e52432' : '#e2e8f0',
                    background: filterSection === sec ? '#fff1f2' : '#ffffff',
                    color: filterSection === sec ? '#e52432' : '#64748b',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sec === 'ALL' ? 'All Sections' : sec}
                </button>
              ))}
            </div>

            {/* Table Cards Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: '12px',
              }}
            >
              {filteredTables.map((t) => {
                const isSelected = selectedTable?.id === t.id;
                const isOccupied = t.status === 'Occupied';
                const isBilling = t.status === 'Billing';

                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSelectedTable(t);
                      if (onTableSelected) onTableSelected(t.id);
                    }}
                    style={{
                      border: isSelected ? '2px solid #e52432' : '1px solid #e2e8f0',
                      background: isSelected ? '#fff5f5' : '#ffffff',
                      borderRadius: '12px',
                      padding: '12px',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 4px 12px rgba(229, 36, 50, 0.12)' : 'none',
                      position: 'relative',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <strong style={{ fontSize: '15px', color: '#0f172a', display: 'block' }}>{t.id}</strong>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>{t.floor}</span>
                      </div>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: '6px',
                          background: isBilling ? '#fef3c7' : isOccupied ? '#fee2e2' : '#dcfce7',
                          color: isBilling ? '#92400e' : isOccupied ? '#991b1b' : '#166534',
                        }}
                      >
                        {t.status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px', fontSize: '12px', color: '#475569' }}>
                      <Users size={14} color="#64748b" />
                      <span>{t.seats} Seats</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(t);
                        }}
                        style={{ border: 'none', background: '#f1f5f9', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', color: '#475569' }}
                        title="Edit Table"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTable(t.id);
                        }}
                        style={{ border: 'none', background: '#fef2f2', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', color: '#ef4444' }}
                        title="Delete Table"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add / Edit Form Drawer */}
            {isEditing && (
              <form
                onSubmit={handleSaveForm}
                style={{
                  marginTop: '20px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 800 }}>
                    {editingTableId ? `Edit Table ${editingTableId}` : 'Add New Table'}
                  </h4>
                  <button type="button" onClick={() => setIsEditing(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                    <X size={16} />
                  </button>
                </div>

                {errorMsg && (
                  <div style={{ padding: '8px 12px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', fontSize: '12px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertCircle size={14} /> {errorMsg}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Table ID</label>
                    <input
                      type="text"
                      value={formNumber}
                      onChange={(e) => setFormNumber(e.target.value)}
                      placeholder="e.g. T-09"
                      required
                      disabled={Boolean(editingTableId)}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Section / Floor</label>
                    <select
                      value={formFloor}
                      onChange={(e) => setFormFloor(e.target.value as TableState['floor'])}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    >
                      <option value="Ground Floor">Ground Floor</option>
                      <option value="Family Hall">Family Hall</option>
                      <option value="Terrace Garden">Terrace Garden</option>
                      <option value="Sea Lounge">Sea Lounge</option>
                      <option value="Grand Courtyard">Grand Courtyard</option>
                      <option value="Main Hall">Main Hall</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Seats</label>
                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={formSeats}
                      onChange={(e) => setFormSeats(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    style={{ padding: '7px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ padding: '7px 16px', borderRadius: '8px', border: 'none', background: '#e52432', color: '#ffffff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Save Table
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Live QR Code & Tent Card Preview */}
          <div
            style={{
              flex: '1 1 45%',
              background: '#f8fafc',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              overflowY: 'auto',
            }}
          >
            {selectedTable ? (
              <div
                style={{
                  background: '#ffffff',
                  border: '2px solid #0f172a',
                  borderRadius: '16px',
                  padding: '24px',
                  width: '100%',
                  maxWidth: '340px',
                  textAlign: 'center',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                }}
              >
                <div style={{ fontSize: '16px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.3px', color: '#0f172a' }}>
                  {activeRestaurant.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginBottom: '14px' }}>
                  {activeRestaurant.city} Outlet • Table QR Menu
                </div>

                <div
                  style={{
                    display: 'inline-block',
                    background: '#e52432',
                    color: '#ffffff',
                    fontSize: '22px',
                    fontWeight: 900,
                    padding: '6px 20px',
                    borderRadius: '8px',
                    marginBottom: '16px',
                  }}
                >
                  {selectedTable.id}
                </div>

                <div
                  style={{
                    background: '#ffffff',
                    padding: '12px',
                    borderRadius: '12px',
                    display: 'inline-block',
                    border: '1px solid #e2e8f0',
                    marginBottom: '12px',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: renderQRCodeSVG(getMenuUrl(selectedTable.id), { size: 190 }),
                  }}
                />

                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>
                  📱 SCAN WITH PHONE CAMERA
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px', wordBreak: 'break-all' }}>
                  {getMenuUrl(selectedTable.id)}
                </div>

                {/* Live Status Override Controls */}
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', marginBottom: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '6px', textAlign: 'left' }}>
                    Floor Status: <strong style={{ color: selectedTable.status === 'Available' ? '#16a34a' : selectedTable.status === 'Occupied' ? '#dc2626' : '#d97706' }}>{selectedTable.status}</strong>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedTable.id, 'Available')}
                      style={{
                        padding: '5px 4px',
                        background: selectedTable.status === 'Available' ? '#16a34a' : '#ffffff',
                        color: selectedTable.status === 'Available' ? '#ffffff' : '#166534',
                        border: '1px solid #bbf7d0',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Available
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedTable.id, 'Occupied')}
                      style={{
                        padding: '5px 4px',
                        background: selectedTable.status === 'Occupied' ? '#dc2626' : '#ffffff',
                        color: selectedTable.status === 'Occupied' ? '#ffffff' : '#991b1b',
                        border: '1px solid #fecaca',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Occupied
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedTable.id, 'Billing')}
                      style={{
                        padding: '5px 4px',
                        background: selectedTable.status === 'Billing' ? '#d97706' : '#ffffff',
                        color: selectedTable.status === 'Billing' ? '#ffffff' : '#92400e',
                        border: '1px solid #fde68a',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Billing
                    </button>
                  </div>
                </div>

                {/* Quick Actions */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                  <button
                    type="button"
                    onClick={() => handlePrintTentCard(selectedTable)}
                    style={{
                      padding: '9px',
                      background: '#0f172a',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Printer size={14} /> Print Tent Card
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadSVG(selectedTable)}
                    style={{
                      padding: '9px',
                      background: '#ffffff',
                      color: '#0f172a',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Download size={14} /> Download SVG
                  </button>
                </div>

                <a
                  href={getMenuUrl(selectedTable.id)}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#e52432',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    textDecoration: 'none',
                  }}
                >
                  Open Live Customer Menu <ExternalLink size={12} />
                </a>
              </div>
            ) : (
              <div style={{ color: '#64748b', fontSize: '13px' }}>Select a table to view its scannable QR card</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
