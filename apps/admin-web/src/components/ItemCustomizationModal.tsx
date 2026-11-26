import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, Sparkles, ChefHat } from 'lucide-react';
import type {
  MenuItemRecord,
  ItemVariant,
  ItemModifierOption,
} from '../services/restaurantOperations';

export interface ItemCustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItemRecord | null;
  onAddToCart: (configured: {
    item: MenuItemRecord;
    selectedVariant?: ItemVariant;
    selectedModifiers?: ItemModifierOption[];
    notes?: string;
    qty: number;
    unitPrice: number;
    totalPrice: number;
  }) => void;
}

export const ItemCustomizationModal: React.FC<ItemCustomizationModalProps> = ({
  isOpen,
  onClose,
  item,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<ItemVariant | undefined>(undefined);
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, ItemModifierOption>>({});
  const [qty, setQty] = useState(1);
  const [kitchenNotes, setKitchenNotes] = useState('');

  useEffect(() => {
    if (item) {
      if (item.variants && item.variants.length > 0) {
        setSelectedVariant(item.variants[0]);
      } else {
        setSelectedVariant(undefined);
      }
      setSelectedModifiers({});
      setQty(1);
      setKitchenNotes('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const basePrice = selectedVariant ? selectedVariant.price : item.price;
  const modifiersPriceSum = Object.values(selectedModifiers).reduce(
    (sum, mod) => sum + mod.additionalPrice,
    0
  );
  const unitPrice = basePrice + modifiersPriceSum;
  const totalPrice = unitPrice * qty;

  const toggleModifier = (
    groupId: string,
    option: ItemModifierOption,
    maxSelection: number
  ) => {
    setSelectedModifiers((prev) => {
      const copy = { ...prev };
      const key = `${groupId}:${option.id}`;

      if (copy[key]) {
        delete copy[key];
        return copy;
      }

      if (maxSelection === 1) {
        Object.keys(copy).forEach((k) => {
          if (k.startsWith(`${groupId}:`)) {
            delete copy[k];
          }
        });
        copy[key] = option;
        return copy;
      }

      const currentInGroup = Object.keys(copy).filter((k) => k.startsWith(`${groupId}:`)).length;
      if (maxSelection > 0 && currentInGroup >= maxSelection) {
        return copy;
      }

      copy[key] = option;
      return copy;
    });
  };

  const handleConfirm = () => {
    onAddToCart({
      item,
      selectedVariant,
      selectedModifiers: Object.values(selectedModifiers),
      notes: kitchenNotes.trim() ? kitchenNotes.trim() : undefined,
      qty,
      unitPrice,
      totalPrice,
    });
    onClose();
  };

  return (
    <div
      data-testid="item-customization-modal"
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
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            background: '#f8fafc',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '2px',
                  border: `2px solid ${item.veg ? '#16a34a' : '#dc2626'}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: item.veg ? '#16a34a' : '#dc2626' }} />
              </span>
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
                {item.category}
              </span>
              {item.station && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: '4px',
                    background: '#e0f2fe',
                    color: '#0369a1',
                  }}
                >
                  {item.station}
                </span>
              )}
            </div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
              {item.name}
            </h3>
            {item.description && (
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>{item.description}</p>
            )}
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

        {/* Scrollable Content */}
        <div style={{ padding: '18px 22px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Variants / Portion Sizes */}
          {item.variants && item.variants.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ChefHat size={16} color="#d97706" /> Select Portion / Size
                </label>
                <span style={{ fontSize: '11px', color: '#d97706', fontWeight: 700 }}>Required</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {item.variants.map((v) => {
                  const isSelected = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #d97706' : '1px solid #cbd5e1',
                        background: isSelected ? '#fef3c7' : '#ffffff',
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '13px', color: isSelected ? '#78350f' : '#0f172a', display: 'block' }}>
                          {v.name}
                        </strong>
                        <span style={{ fontSize: '12px', color: isSelected ? '#92400e' : '#64748b', fontWeight: 700 }}>
                          ₹{v.price}
                        </span>
                      </div>
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: isSelected ? '2px solid #d97706' : '2px solid #cbd5e1',
                          background: isSelected ? '#d97706' : 'transparent',
                          color: '#ffffff',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Modifier Groups */}
          {item.modifierGroups &&
            item.modifierGroups.map((group) => (
              <div key={group.id} style={{ paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={15} color="#2563eb" /> {group.title}
                  </label>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {group.maxSelection === 1 ? 'Choose 1' : `Up to ${group.maxSelection}`}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {group.options.map((opt) => {
                    const isChecked = Boolean(selectedModifiers[`${group.id}:${opt.id}`]);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleModifier(group.id, opt, group.maxSelection)}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: isChecked ? '1px solid #2563eb' : '1px solid #e2e8f0',
                          background: isChecked ? '#eff6ff' : '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{
                              width: '16px',
                              height: '16px',
                              borderRadius: '4px',
                              border: isChecked ? '1px solid #2563eb' : '1px solid #cbd5e1',
                              background: isChecked ? '#2563eb' : '#ffffff',
                              color: '#ffffff',
                              display: 'grid',
                              placeItems: 'center',
                            }}
                          >
                            {isChecked && <Check size={12} strokeWidth={3} />}
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: isChecked ? 700 : 500, color: isChecked ? '#1e3a8a' : '#0f172a' }}>
                            {opt.name}
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>
                          {opt.additionalPrice > 0 ? `+₹${opt.additionalPrice}` : 'Free'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

          {/* Kitchen Special Instructions */}
          <div style={{ paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
              Special Kitchen Instructions
            </label>
            <input
              type="text"
              value={kitchenNotes}
              onChange={(e) => setKitchenNotes(e.target.value)}
              placeholder="e.g. Less spicy, well-done, Jain prep..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          {/* Quantity Controls */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '2px 4px' }}>
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              style={{ border: 'none', background: 'transparent', padding: '6px', cursor: qty > 1 ? 'pointer' : 'default', opacity: qty <= 1 ? 0.4 : 1, display: 'grid', placeItems: 'center' }}
            >
              <Minus size={14} color="#0f172a" />
            </button>
            <span style={{ width: '28px', textAlign: 'center', fontWeight: 800, fontSize: '14px', color: '#0f172a' }}>
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              style={{ border: 'none', background: 'transparent', padding: '6px', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
            >
              <Plus size={14} color="#0f172a" />
            </button>
          </div>

          {/* Add to Order Button */}
          <button
            type="button"
            data-testid="add-to-order-btn"
            onClick={handleConfirm}
            style={{
              flex: 1,
              padding: '12px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#e52432',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 12px rgba(229, 36, 50, 0.25)',
            }}
          >
            <span>Add to Order</span>
            <span>₹{totalPrice}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemCustomizationModal;
