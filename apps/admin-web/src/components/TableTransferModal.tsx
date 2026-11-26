import React, { useState } from 'react';
import { X, ArrowRightLeft, Users, Check, ChevronDown } from 'lucide-react';
import type { TableState } from '../services/restaurantOperations';

export interface TableTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceTableId: string;
  tables: TableState[];
  onTransfer: (sourceTableId: string, targetTableId: string) => void;
}

export const TableTransferModal: React.FC<TableTransferModalProps> = ({
  isOpen,
  onClose,
  sourceTableId,
  tables,
  onTransfer,
}) => {
  const [sourceId, setSourceId] = useState(sourceTableId);
  const [targetId, setTargetId] = useState<string>('');

  if (!isOpen) return null;

  const sourceTable = tables.find((t) => t.id === sourceId) || tables[0];
  const occupiedTables = tables.filter((t) => t.status === 'Occupied' || t.status === 'Billing');
  const availableTargetTables = tables.filter(
    (t) => t.id !== sourceId && t.status === 'Available' && !t.mergedWithTableId
  );

  const handleConfirm = () => {
    if (!targetId || !sourceTable) return;
    onTransfer(sourceTable.id, targetId);
    onClose();
  };

  return (
    <div
      data-testid="table-transfer-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          fontFamily: "'DM Sans', sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowRightLeft size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                Transfer Active Table
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Move active order, tickets, and bill to another vacant table
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#94a3b8',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Source Table Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
              Source Table (Active Order)
            </label>
            <div style={{ position: 'relative' }}>
              <select
                value={sourceId}
                onChange={(e) => {
                  setSourceId(e.target.value);
                  setTargetId('');
                }}
                style={{
                  width: '100%',
                  padding: '11px 36px 11px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  color: '#0f172a',
                  background: '#ffffff',
                  fontWeight: 600,
                  outline: 'none',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                }}
              >
                {occupiedTables.length === 0 ? (
                  <option value={sourceId}>{sourceTable?.name || `Table ${sourceId}`} (Selected)</option>
                ) : (
                  occupiedTables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name || `Table ${t.id}`} ({t.currentCovers || t.seats} Covers) — {t.activeCart?.length || 0} Items
                    </option>
                  ))
                )}
              </select>
              <ChevronDown
                size={18}
                color="#64748b"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>

          {/* Active Order Summary Card */}
          {sourceTable && (
            <div
              style={{
                padding: '14px 18px',
                borderRadius: '12px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <strong style={{ fontSize: '14px', color: '#0f172a', display: 'block' }}>
                  {sourceTable.name || `Table ${sourceTable.id}`}
                </strong>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {sourceTable.floor || 'Ground Floor'} · {sourceTable.seats} Seats
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    background: '#fef2f2',
                    color: '#dc2626',
                    marginBottom: '2px',
                  }}
                >
                  {sourceTable.status}
                </span>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  {sourceTable.activeCart?.length || 0} Active Items
                </div>
              </div>
            </div>
          )}

          {/* Destination Vacant Table Picker */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Select Destination Vacant Table
              </label>
              <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>
                {availableTargetTables.length} Available
              </span>
            </div>

            {availableTargetTables.length === 0 ? (
              <div
                style={{
                  padding: '20px',
                  textAlign: 'center',
                  background: '#f8fafc',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  color: '#64748b',
                  fontSize: '13px',
                }}
              >
                No vacant tables available to transfer to.
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))',
                  gap: '10px',
                }}
              >
                {availableTargetTables.map((t) => {
                  const isSelected = targetId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTargetId(t.id)}
                      style={{
                        padding: '12px 10px',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #2563eb' : '1px solid #e2e8f0',
                        background: isSelected ? '#eff6ff' : '#f8fafc',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '13px', color: '#0f172a' }}>{t.id}</strong>
                        {isSelected ? <Check size={14} color="#2563eb" /> : <Users size={12} color="#94a3b8" />}
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {t.seats} seats · <span style={{ color: '#16a34a', fontWeight: 600 }}>Available</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#475569',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!targetId}
            style={{
              padding: '9px 20px',
              borderRadius: '8px',
              border: 'none',
              background: !targetId ? '#cbd5e1' : '#2563eb',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: !targetId ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ArrowRightLeft size={14} />
            Transfer to {targetId || 'Destination'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TableTransferModal;
