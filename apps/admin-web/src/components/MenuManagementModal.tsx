import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  UtensilsCrossed,
  Search,
  CheckCircle,
  AlertOctagon,
  Clock,
} from 'lucide-react';
import {
  getMenuItems,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
  type MenuItemRecord,
} from '../services/restaurantOperations';
import { getActiveRestaurant } from '../config/restaurants';
import { useToast } from '../context/ToastContext';

interface MenuManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  canEditStructure?: boolean; // Waiter can toggle 86'd stock; Manager/Owner can also Add/Edit/Delete
}

const CATEGORIES: MenuItemRecord['category'][] = [
  'Starters',
  'Main Course',
  'Breads',
  'Rice',
  'Beverages',
  'Desserts',
];

export const MenuManagementModal: React.FC<MenuManagementModalProps> = ({
  isOpen,
  onClose,
  canEditStructure = true,
}) => {
  const { showToast } = useToast();
  const activeRestaurant = getActiveRestaurant();
  const [items, setItems] = useState<MenuItemRecord[]>(() => getMenuItems(activeRestaurant.name));
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MenuItemRecord['category']>('Main Course');
  const [price, setPrice] = useState(250);
  const [veg, setVeg] = useState(true);
  const [prepTime, setPrepTime] = useState(15);
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const refreshMenu = () => {
    const list = getMenuItems(activeRestaurant.name);
    setItems(list);
  };

  useEffect(() => {
    if (isOpen) {
      refreshMenu();
    }
  }, [isOpen, activeRestaurant.name]);

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setIsEditing(true);
    setEditingId(null);
    setName('');
    setCategory('Main Course');
    setPrice(250);
    setVeg(true);
    setPrepTime(15);
    setDescription('');
    setErrorMsg('');
  };

  const handleStartEdit = (item: MenuItemRecord) => {
    setIsEditing(true);
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setPrice(item.price);
    setVeg(item.veg);
    setPrepTime(item.prepTimeMinutes);
    setDescription(item.description || '');
    setErrorMsg('');
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Dish name is required');
      return;
    }
    if (price <= 0) {
      setErrorMsg('Valid price is required');
      return;
    }

    try {
      if (editingId) {
        updateMenuItem(activeRestaurant.name, editingId, {
          name: name.trim(),
          category,
          price: Number(price),
          veg,
          prepTimeMinutes: Number(prepTime),
          description: description.trim(),
        });
        showToast(`${name} updated successfully`, 'success', 'Dish Updated');
      } else {
        addMenuItem(activeRestaurant.name, {
          name: name.trim(),
          category,
          price: Number(price),
          veg,
          prepTimeMinutes: Number(prepTime),
          description: description.trim(),
          isAvailable: true,
        });
        showToast(`${name} added to menu catalog`, 'success', 'Dish Created');
      }
      setIsEditing(false);
      refreshMenu();
    } catch {
      setErrorMsg('Failed to save menu item');
    }
  };

  const handleDeleteItem = (id: string, itemName: string) => {
    if (confirm(`Remove "${itemName}" from ${activeRestaurant.name}'s menu?`)) {
      deleteMenuItem(activeRestaurant.name, id);
      showToast(`${itemName} removed from catalog`, 'info', 'Dish Deleted');
      refreshMenu();
    }
  };

  const handleToggleStock = (item: MenuItemRecord) => {
    const nextState = !item.isAvailable;
    toggleMenuItemAvailability(activeRestaurant.name, item.id, nextState);
    refreshMenu();
    showToast(
      `${item.name} marked as ${nextState ? 'In Stock (Available)' : '86\'d / Sold Out'}`,
      nextState ? 'success' : 'warning',
      nextState ? 'Stock Restored' : '86\'d Sold Out'
    );
  };

  const filteredItems = items.filter((i) => {
    if (selectedCategory !== 'ALL' && i.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 110,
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
          maxWidth: '1000px',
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
            padding: '18px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#fee2e2',
                color: '#e52432',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UtensilsCrossed size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                Menu &amp; Dish Availability (86'd Station)
              </h2>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                {activeRestaurant.name} • {items.length} dishes registered •{' '}
                <strong style={{ color: '#ef4444' }}>
                  {items.filter((i) => !i.isAvailable).length} Sold Out
                </strong>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {canEditStructure && (
              <button
                type="button"
                onClick={handleStartAdd}
                style={{
                  background: '#e52432',
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Plus size={14} /> Add New Dish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div
          style={{
            padding: '12px 24px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: selectedCategory === 'ALL' ? '#0f172a' : '#f1f5f9',
                color: selectedCategory === 'ALL' ? '#ffffff' : '#475569',
              }}
            >
              All ({items.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = items.filter((i) => i.category === cat).length;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: isSelected ? '#0f172a' : '#f1f5f9',
                    color: isSelected ? '#ffffff' : '#475569',
                  }}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div style={{ position: 'relative', width: '220px' }}>
            <Search
              size={14}
              color="#94a3b8"
              style={{ position: 'absolute', left: '10px', top: '10px' }}
            />
            <input
              type="text"
              placeholder="Search dish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px 7px 30px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '12px',
              }}
            />
          </div>
        </div>

        {/* Form Drawer (if editing or adding) */}
        {isEditing && (
          <form
            onSubmit={handleSaveItem}
            style={{
              padding: '16px 24px',
              background: '#f8fafc',
              borderBottom: '2px solid #e2e8f0',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              alignItems: 'end',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Dish Name *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Paneer Tikka Masala"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MenuItemRecord['category'])}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Price (₹) *
              </label>
              <input
                required
                type="number"
                min="10"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Dietary
              </label>
              <button
                type="button"
                onClick={() => setVeg(!veg)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: veg ? '#dcfce7' : '#fee2e2',
                  color: veg ? '#166534' : '#991b1b',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {veg ? '🌱 Veg' : '🍗 Non-Veg'}
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Prep Time (Mins)
              </label>
              <input
                type="number"
                min="2"
                max="60"
                value={prepTime}
                onChange={(e) => setPrepTime(Number(e.target.value))}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  background: '#16a34a',
                  color: '#ffffff',
                  border: 'none',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {editingId ? 'Save Dish' : 'Add Dish'}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  background: '#e2e8f0',
                  color: '#475569',
                  border: 'none',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
            {errorMsg && (
              <div style={{ gridColumn: '1 / -1', color: '#dc2626', fontSize: '12px', fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}
          </form>
        )}

        {/* Menu Items List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '12px',
            }}
          >
            {filteredItems.map((item) => {
              const isAvailable = item.isAvailable;
              return (
                <div
                  key={item.id}
                  style={{
                    background: isAvailable ? '#ffffff' : '#fffbeb',
                    border: isAvailable ? '1px solid #e2e8f0' : '2px dashed #f59e0b',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '2px',
                            background: item.veg ? '#16a34a' : '#dc2626',
                            display: 'inline-block',
                          }}
                        />
                        <strong style={{ fontSize: '14px', color: '#0f172a' }}>{item.name}</strong>
                      </div>
                      <strong style={{ fontSize: '14px', color: '#0f172a' }}>₹{item.price}</strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                      <span style={{ fontSize: '11px', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                        {item.category}
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Clock size={11} /> {item.prepTimeMinutes}m
                      </span>
                    </div>

                    {item.description && (
                      <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#64748b', lineHeight: 1.4 }}>
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Stock Toggle & Admin Actions */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '12px',
                      paddingTop: '10px',
                      borderTop: '1px solid #f1f5f9',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleStock(item)}
                      style={{
                        background: isAvailable ? '#dcfce7' : '#fee2e2',
                        color: isAvailable ? '#166534' : '#991b1b',
                        border: 'none',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                      title="Toggle availability for floor waiters and customer digital menu"
                    >
                      {isAvailable ? <CheckCircle size={13} /> : <AlertOctagon size={13} />}
                      {isAvailable ? 'In Stock' : '86\'d (Sold Out)'}
                    </button>

                    {canEditStructure && (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          style={{
                            background: '#f1f5f9',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '6px 8px',
                            cursor: 'pointer',
                            color: '#475569',
                          }}
                          title="Edit Price & Details"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, item.name)}
                          style={{
                            background: '#fef2f2',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '6px 8px',
                            cursor: 'pointer',
                            color: '#dc2626',
                          }}
                          title="Delete Dish"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
