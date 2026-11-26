import React, { useState } from 'react';
import { X, Layers, Users, Check, AlertCircle, ChevronDown } from 'lucide-react';
import type { TableState } from '../services/restaurantOperations';

export interface TableMergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTableId: string;
  tables: TableState[];
  onMerge: (primaryTableId: string, secondaryTableIds: string[]) => void;
  onUnmerge?: (primaryTableId: string) => void;
}

export const TableMergeModal: React.FC<TableMergeModalProps> = ({
  isOpen,
  onClose,
  currentTableId,
  tables,
  onMerge,
  onUnmerge,
}) => {
  const [primaryId, setPrimaryId] = useState(currentTableId);
  const [selectedSecondaries, setSelectedSecondaries] = useState<string[]>([]);

  if (!isOpen) return null;

  const primaryTable = tables.find((t) => t.id === primaryId) || tables[0];
  const isAlreadyMerged = Boolean(
    primaryTable?.mergedChildTableIds && primaryTable.mergedChildTableIds.length > 0
  );

  const availableForMerge = tables.filter(
    (t) => t.id !== primaryId && !t.mergedWithTableId
  );

  const toggleSecondary = (tableId: string) => {
    setSelectedSecondaries((prev) =>
      prev.includes(tableId) ? prev.filter((id) => id !== tableId) : [...prev, tableId]
    );
  };

  const handleConfirmMerge = () => {
    if (selectedSecondaries.length === 0) return;
    onMerge(primaryId, selectedSecondaries);
    onClose();
  };

  const handleConfirmUnmerge = () => {
    if (onUnmerge && primaryTable) {
      onUnmerge(primaryTable.id);
    }
    onClose();
  };

  const totalSeats =
    (primaryTable?.seats || 0) +
    selectedSecondaries.reduce((sum, secId) => {
      const sec = tables.find((t) => t.id === secId);
      return sum + (sec?.seats || 0);
    }, 0);

  return (
    <div
      data-testid="table-merge-modal"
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
                background: '#f3e8ff',
                color: '#7e22ce',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Layers size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                Merge Dining Tables
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Join multiple tables for large group seatings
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
          {/* Primary Table Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
              Primary Table (Anchor)
            </label>
            <div style={{ position: 'relative' }}>
              <select
                value={primaryId}
                onChange={(e) => {
                  setPrimaryId(e.target.value);
                  setSelectedSecondaries([]);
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
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name || `Table ${t.id}`} ({t.seats} Seats) — {t.status}
                  </option>
                ))}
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

          {/* Already Merged Info */}
          {isAlreadyMerged && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: '10px',
                background: '#fef3c7',
                border: '1px solid #fde68a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={18} color="#b45309" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#92400e' }}>
                  Currently joined with: {primaryTable?.mergedChildTableIds?.join(', ')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleConfirmUnmerge}
                style={{
                  background: '#b45309',
                  color: '#ffffff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Split Tables
              </button>
            </div>
          )}

          {/* Table Picker */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Select Tables to Join into {primaryTable?.name || primaryId}
              </label>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                {selectedSecondaries.length} selected
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))',
                gap: '10px',
              }}
            >
              {availableForMerge.map((t) => {
                const isSelected = selectedSecondaries.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleSecondary(t.id)}
                    style={{
                      padding: '10px',
                      borderRadius: '10px',
                      border: isSelected ? '2px solid #7e22ce' : '1px solid #e2e8f0',
                      background: isSelected ? '#faf5ff' : '#f8fafc',
                      cursor: 'pointer',
                      textAlign: 'left',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '13px', color: '#0f172a' }}>{t.id}</strong>
                      {isSelected ? (
                        <Check size={14} color="#7e22ce" />
                      ) : (
                        <span style={{ fontSize: '10px', color: '#64748b' }}>{t.seats}s</span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 600,
                        color: t.status === 'Available' ? '#16a34a' : t.status === 'Occupied' ? '#2563eb' : '#d97706',
                      }}
                    >
                      {t.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Total Capacity Summary */}
          {selectedSecondaries.length > 0 && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: '10px',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={16} color="#2563eb" />
                <span style={{ fontSize: '13px', color: '#1e40af', fontWeight: 600 }}>
                  Combined Capacity: <strong>{totalSeats} Seats</strong>
                </span>
              </div>
              <span style={{ fontSize: '12px', color: '#3b82f6' }}>
                {1 + selectedSecondaries.length} Tables Linked
              </span>
            </div>
          )}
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
            onClick={handleConfirmMerge}
            disabled={selectedSecondaries.length === 0}
            style={{
              padding: '9px 20px',
              borderRadius: '8px',
              border: 'none',
              background: selectedSecondaries.length === 0 ? '#cbd5e1' : '#7e22ce',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: selectedSecondaries.length === 0 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Join {selectedSecondaries.length} Table{selectedSecondaries.length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TableMergeModal;
