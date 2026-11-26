import React, { useState } from 'react';
import { X, Split, Calculator, ShoppingBag } from 'lucide-react';
import type { ActiveBill } from '../services/restaurantOperations';

export interface BillSplitModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: ActiveBill | null;
  onSplitEqually: (splitCount: number) => void;
  onSplitByItems: (splits: { label: string; itemIds: string[] }[]) => void;
}

export const BillSplitModal: React.FC<BillSplitModalProps> = ({
  isOpen,
  onClose,
  bill,
  onSplitEqually,
  onSplitByItems,
}) => {
  const [mode, setMode] = useState<'EQUAL' | 'ITEMIZED'>('EQUAL');
  const [equalGuestCount, setEqualGuestCount] = useState<number>(2);
  const [itemizedGuestCount, setItemizedGuestCount] = useState<number>(2);
  const [itemAssignments, setItemAssignments] = useState<Record<string, number>>({});

  if (!isOpen || !bill) return null;

  const totalAmount = bill.grandTotal || (bill.subtotal ? Math.round(bill.subtotal * 1.05) : 0);
  const perGuestEqual = Math.round(totalAmount / equalGuestCount);
  const subtotalPerGuest = Math.round((bill.subtotal || totalAmount) / equalGuestCount);
  const taxPerGuest = Math.round(
    ((bill.tax || 0) || Math.round(bill.subtotal ? bill.subtotal * 0.05 : 0)) / equalGuestCount
  );

  const handleEqualSplitSubmit = () => {
    onSplitEqually(equalGuestCount);
    onClose();
  };

  const handleItemizedSplitSubmit = () => {
    const splits = Array.from({ length: itemizedGuestCount }, (_, i) => {
      const assignedItemIds = bill.items
        .filter((item) => (itemAssignments[item.id] ?? 0) === i)
        .map((item) => item.id);
      return {
        label: `Guest ${i + 1}`,
        itemIds: assignedItemIds,
      };
    }).filter((s) => s.itemIds.length > 0);

    if (splits.length === 0) return;
    onSplitByItems(splits);
    onClose();
  };

  const getItemGuest = (itemId: string): number => {
    return itemAssignments[itemId] ?? 0;
  };

  const setItemGuest = (itemId: string, guestIdx: number) => {
    setItemAssignments((prev) => ({
      ...prev,
      [itemId]: guestIdx,
    }));
  };

  return (
    <div
      data-testid="bill-split-modal"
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
        fontFamily: "'DM Sans', sans-serif",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '18px',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 22px',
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
                background: '#dcfce7',
                color: '#16a34a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Split size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                Split Dining Bill
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                {bill.table} · Total: ₹{totalAmount}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div
          style={{
            padding: '12px 20px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={() => setMode('EQUAL')}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              border: 'none',
              background: mode === 'EQUAL' ? '#16a34a' : '#f1f5f9',
              color: mode === 'EQUAL' ? '#ffffff' : '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Calculator size={15} />
            <span>Equal Split (N Ways)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('ITEMIZED')}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer',
              border: 'none',
              background: mode === 'ITEMIZED' ? '#16a34a' : '#f1f5f9',
              color: mode === 'ITEMIZED' ? '#ffffff' : '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <ShoppingBag size={15} />
            <span>By Ordered Items</span>
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1 }}>
          {mode === 'EQUAL' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: '#64748b',
                    marginBottom: '8px',
                  }}
                >
                  Number of Guests Splitting
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                  {[2, 3, 4, 5, 6].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setEqualGuestCount(count)}
                      style={{
                        padding: '10px 4px',
                        borderRadius: '10px',
                        textAlign: 'center',
                        fontWeight: 800,
                        fontSize: '13px',
                        cursor: 'pointer',
                        border: equalGuestCount === count ? '2px solid #16a34a' : '1px solid #cbd5e1',
                        background: equalGuestCount === count ? '#dcfce7' : '#ffffff',
                        color: equalGuestCount === count ? '#166534' : '#334155',
                      }}
                    >
                      {count} Ways
                    </button>
                  ))}
                </div>
              </div>

              {/* Equal Calculation Card */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166534' }}>
                  <span>Subtotal per person:</span>
                  <strong>₹{subtotalPerGuest}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166534' }}>
                  <span>5% GST per person:</span>
                  <strong>₹{taxPerGuest}</strong>
                </div>
                <div
                  style={{
                    paddingTop: '8px',
                    borderTop: '1px dashed #86efac',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#14532d' }}>
                    Each Guest Pays:
                  </span>
                  <span style={{ fontSize: '22px', fontWeight: 900, color: '#16a34a' }}>
                    ₹{perGuestEqual}
                  </span>
                </div>
              </div>

              <div
                style={{
                  fontSize: '11px',
                  color: '#64748b',
                  background: '#f8fafc',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <strong style={{ color: '#0f172a', display: 'block', marginBottom: '2px' }}>
                  Independent Invoices:
                </strong>
                Generates {equalGuestCount} independent invoices ready to be settled separately via Cash, UPI, or Card.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: '#64748b',
                    marginBottom: '8px',
                  }}
                >
                  Number of Sub-Bills
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[2, 3, 4].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setItemizedGuestCount(cnt)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '10px',
                        fontWeight: 800,
                        fontSize: '12px',
                        cursor: 'pointer',
                        border: itemizedGuestCount === cnt ? '2px solid #16a34a' : '1px solid #cbd5e1',
                        background: itemizedGuestCount === cnt ? '#dcfce7' : '#ffffff',
                        color: itemizedGuestCount === cnt ? '#166534' : '#334155',
                      }}
                    >
                      {cnt} Guests
                    </button>
                  ))}
                </div>
              </div>

              {/* Items List with Guest Assigner */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: '#64748b',
                    marginBottom: '8px',
                  }}
                >
                  Assign Items to Guests
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                  {bill.items.map((item) => {
                    const currentGuest = getItemGuest(item.id);
                    return (
                      <div
                        key={item.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          background: '#f8fafc',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '13px', color: '#0f172a', display: 'block' }}>
                            {item.name}
                          </strong>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            {item.qty}x · ₹{item.price * item.qty}
                          </span>
                        </div>

                        {/* Guest Selector Pills */}
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {Array.from({ length: itemizedGuestCount }, (_, gIdx) => (
                            <button
                              key={gIdx}
                              type="button"
                              onClick={() => setItemGuest(item.id, gIdx)}
                              style={{
                                padding: '4px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 800,
                                cursor: 'pointer',
                                border: 'none',
                                background: currentGuest === gIdx ? '#16a34a' : '#e2e8f0',
                                color: currentGuest === gIdx ? '#ffffff' : '#475569',
                              }}
                            >
                              G{gIdx + 1}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#475569',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="confirm-split-btn"
            onClick={mode === 'EQUAL' ? handleEqualSplitSubmit : handleItemizedSplitSubmit}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#16a34a',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
            }}
          >
            <Split size={16} />
            <span>
              {mode === 'EQUAL'
                ? `Split into ${equalGuestCount} Bills`
                : 'Confirm Itemized Splits'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BillSplitModal;
