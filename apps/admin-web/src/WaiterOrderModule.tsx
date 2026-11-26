import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Utensils,
  Plus,
  Minus,
  Trash2,
  Receipt,
  Flame,
  ShoppingBag,
  Info,
  Clock,
  Users,
  Tag,
  Search,
  Keyboard,
  X,
  Package,
  Bell,
  QrCode,
  Layers,
  ArrowRightLeft,
  Sparkles,
} from 'lucide-react';
import { useToast } from './context/ToastContext';
import { getActiveRestaurant, type RestaurantProfile } from './config/restaurants';
import {
  getDiningTables,
  fireKitchenKOT,
  requestBillFromWaiter,
  getInventoryStock,
  getWaiterCalls,
  acknowledgeWaiterCall,
  playChimeSound,
  getMenuItems,
  vacateAndClearTable,
  mergeDiningTables,
  unmergeDiningTable,
  transferDiningTable,
  type TableState,
  type WaiterCallAlert,
  type MenuItemRecord,
  type CartItem,
  type ItemVariant,
  type ItemModifierOption,
} from './services/restaurantOperations';
import { TableManagementModal } from './components/TableManagementModal';
import { MenuManagementModal } from './components/MenuManagementModal';
import { ItemCustomizationModal } from './components/ItemCustomizationModal';
import { TableMergeModal } from './components/TableMergeModal';
import { TableTransferModal } from './components/TableTransferModal';
import './OwnerDashboard.css';

export type { CartItem };

interface WaiterOrderModuleProps {
  onOrderFiredToKitchen?: (tableId: string, items: CartItem[], notes: string, covers: number) => void;
  onSendToBilling?: (tableId: string, items: CartItem[], covers: number) => void;
}

export const WaiterOrderModule: React.FC<WaiterOrderModuleProps> = ({
  onOrderFiredToKitchen,
  onSendToBilling,
}) => {
  const { showToast } = useToast();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  const [activeRestaurant, setActiveRestaurant] = useState<RestaurantProfile>(() => getActiveRestaurant());
  const [tables, setTables] = useState<TableState[]>(() => getDiningTables(getActiveRestaurant().name));
  const [selectedTableId, setSelectedTableId] = useState<string>(() => getDiningTables(getActiveRestaurant().name)[0]?.id || 'T-01');
  const [orderMode, setOrderMode] = useState<'DINE_IN' | 'TAKEAWAY'>('DINE_IN');
  const [takeawayToken, setTakeawayToken] = useState<string>(() => `TK-${Math.floor(100 + Math.random() * 900)}`);

  const [covers, setCovers] = useState(2);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderNotes, setOrderNotes] = useState('');
  const [showHotkeysModal, setShowHotkeysModal] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItemRecord | null>(null);
  const [showCustomizationModal, setShowCustomizationModal] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>(() =>
    getMenuItems(getActiveRestaurant().name)
  );
  const [pendingCalls, setPendingCalls] = useState<WaiterCallAlert[]>(() =>
    getWaiterCalls(getActiveRestaurant().name).filter((c) => c.status === 'PENDING')
  );
  const [foodReadyAlert, setFoodReadyAlert] = useState<{ ticketNumber: string; table: string; time: string } | null>(null);
  const [inventoryStock, setInventoryStock] = useState<Record<string, number>>(() => getInventoryStock(getActiveRestaurant().name));

  // Sync state reactively across stations
  useEffect(() => {
    const handleSync = () => {
      const rest = getActiveRestaurant();
      setActiveRestaurant(rest);
      const updated = getDiningTables(rest.name);
      setTables(updated);
      setInventoryStock(getInventoryStock(rest.name));
      setPendingCalls(getWaiterCalls(rest.name).filter((c) => c.status === 'PENDING'));
      setMenuItems(getMenuItems(rest.name));

      setSelectedTableId((prev) => {
        const nextId = updated.some((t) => t.id === prev) ? prev : updated[0]?.id || 'T-01';
        const target = updated.find((t) => t.id === nextId);
        if (target?.activeCart && target.activeCart.length > 0) {
          setCart(target.activeCart);
          if (target.currentCovers) setCovers(target.currentCovers);
          if (target.orderNotes) setOrderNotes(target.orderNotes);
        } else if (target?.status === 'Available') {
          // Auto-reset cart when table status is Available
          setCart([]);
          setOrderNotes('');
        }
        return nextId;
      });
    };

    const handleCallAlert = (e: Event) => {
      handleSync();
      playChimeSound();
      const custom = e as CustomEvent<WaiterCallAlert>;
      if (custom.detail) {
        showToast(
          `Table ${custom.detail.tableId} is requesting assistance!`,
          'info',
          '🔔 Floor Service Alert'
        );
      }
    };

    const handleFoodReadyAlert = (e: Event) => {
      handleSync();
      playChimeSound();
      const custom = e as CustomEvent<{ ticketNumber: string; table: string; time: string }>;
      if (custom.detail) {
        setFoodReadyAlert(custom.detail);
        showToast(
          `Dishes for Table ${custom.detail.table} (${custom.detail.ticketNumber}) are READY for pickup!`,
          'success',
          '🍲 Kitchen Food Ready'
        );
      }
    };

    window.addEventListener('ebiz_tables_updated', handleSync);
    window.addEventListener('ebiz_active_restaurant_changed', handleSync);
    window.addEventListener('ebiz_inventory_updated', handleSync);
    window.addEventListener('ebiz_waiter_calls_updated', handleSync);
    window.addEventListener('ebiz_menu_updated', handleSync);
    window.addEventListener('ebiz_waiter_call_event', handleCallAlert);
    window.addEventListener('ebiz_food_ready_event', handleFoodReadyAlert);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('ebiz_tables_updated', handleSync);
      window.removeEventListener('ebiz_active_restaurant_changed', handleSync);
      window.removeEventListener('ebiz_inventory_updated', handleSync);
      window.removeEventListener('ebiz_waiter_calls_updated', handleSync);
      window.removeEventListener('ebiz_menu_updated', handleSync);
      window.removeEventListener('ebiz_waiter_call_event', handleCallAlert);
      window.removeEventListener('ebiz_food_ready_event', handleFoodReadyAlert);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const handleVacateTable = (tableId: string) => {
    const updated = vacateAndClearTable(tableId, activeRestaurant.name);
    setTables(updated);
    setCart([]);
    setOrderNotes('');
    showToast(`Table ${tableId} marked clean and available`, 'success', 'Table Cleared');
  };

  const handleAcknowledgeCall = (callId: string) => {
    acknowledgeWaiterCall(activeRestaurant.name, callId);
    setPendingCalls((prev) => prev.filter((c) => c.id !== callId));
    showToast('Service call acknowledged', 'success');
  };

  const quickInstructionChips = [
    'Jain (No Onion/Garlic)',
    'Less Spicy / Mild',
    'Extra Crispy',
    'Nut Free (Allergy)',
    'Kids Friendly',
  ];

  const currentTable = tables.find((t) => t.id === selectedTableId) || tables[0] || {
    id: selectedTableId,
    name: `Table ${selectedTableId}`,
    floor: 'Main Hall',
    seats: 4,
    status: 'Available',
  };

  const categories = ['All', 'Starters', 'Main Course', 'Breads', 'Rice', 'Beverages', 'Desserts'];

  // Filter menu items by category and instant search query
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, searchQuery, menuItems]);

  const handleSelectTable = (tableId: string) => {
    setSelectedTableId(tableId);
    setOrderMode('DINE_IN');
    const target = tables.find((t) => t.id === tableId);
    if (target?.activeCart && target.activeCart.length > 0) {
      setCart(target.activeCart);
      if (target.currentCovers) setCovers(target.currentCovers);
      if (target.orderNotes) setOrderNotes(target.orderNotes);
    } else {
      setCart([]);
      setCovers(target?.seats ? Math.min(2, target.seats) : 2);
      setOrderNotes('');
    }
  };

  const addToCart = (item: MenuItemRecord) => {
    const stock = inventoryStock[item.id] ?? 20;
    if (item.isAvailable === false || stock <= 0) {
      showToast(`${item.name} is currently 86'd / Sold out!`, 'error', 'Dish Unavailable');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          category: item.category,
          price: item.price,
          qty: 1,
          station: item.station || 'KITCHEN',
        },
      ];
    });
    showToast(`Added ${item.name}`, 'info', undefined, 1200);
  };

  const handleDishClick = (item: MenuItemRecord) => {
    const stock = inventoryStock[item.id] ?? 20;
    if (item.isAvailable === false || stock <= 0) {
      showToast(`${item.name} is currently 86'd / Sold out!`, 'error', 'Dish Unavailable');
      return;
    }
    if (
      (item.variants && item.variants.length > 0) ||
      (item.modifierGroups && item.modifierGroups.length > 0)
    ) {
      setCustomizingItem(item);
      setShowCustomizationModal(true);
    } else {
      addToCart(item);
    }
  };

  const handleCustomizedAddToCart = (configured: {
    item: MenuItemRecord;
    selectedVariant?: ItemVariant;
    selectedModifiers?: ItemModifierOption[];
    notes?: string;
    qty: number;
    unitPrice: number;
    totalPrice: number;
  }) => {
    const { item, selectedVariant, selectedModifiers, notes, qty, unitPrice } = configured;
    const modKey = (selectedModifiers || [])
      .map((m) => m.id)
      .sort()
      .join('_');
    const variantKey = selectedVariant ? selectedVariant.id : 'base';
    const cartItemId = `${item.id}:${variantKey}:${modKey}`;
    const displayName = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === cartItemId);
      if (existing) {
        return prev.map((i) => (i.id === cartItemId ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        {
          id: cartItemId,
          name: displayName,
          category: item.category,
          price: unitPrice,
          qty,
          notes,
          station: item.station || 'KITCHEN',
          selectedVariant,
          selectedModifiers,
        },
      ];
    });
    showToast(`Added ${displayName}`, 'info', undefined, 1200);
  };

  const handleMergeTables = (primaryId: string, secondaryIds: string[]) => {
    const updated = mergeDiningTables({
      restaurantName: activeRestaurant.name,
      primaryTableId: primaryId,
      secondaryTableIds: secondaryIds,
    });
    setTables(updated);
    showToast(`Merged ${secondaryIds.join(', ')} into Table ${primaryId}`, 'success', 'Tables Joined');
  };

  const handleUnmergeTable = (primaryId: string) => {
    const updated = unmergeDiningTable({
      restaurantName: activeRestaurant.name,
      primaryTableId: primaryId,
    });
    setTables(updated);
    showToast(`Unmerged Table ${primaryId} and freed child tables`, 'info', 'Tables Released');
  };

  const handleTransferTable = (sourceId: string, targetId: string) => {
    const updated = transferDiningTable({
      restaurantName: activeRestaurant.name,
      sourceTableId: sourceId,
      targetTableId: targetId,
    });
    setTables(updated);
    setSelectedTableId(targetId);
    showToast(`Transferred active session to Table ${targetId}`, 'success', 'Table Transferred');
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setOrderNotes('');
    showToast('Order ticket cleared', 'info');
  };

  const handleAddInstructionChip = (chip: string) => {
    setOrderNotes((prev) => (prev ? `${prev}, ${chip}` : chip));
  };

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + tax;

  const effectiveTableIdentifier = orderMode === 'DINE_IN' ? selectedTableId : takeawayToken;
  const effectiveTableName = orderMode === 'DINE_IN' ? currentTable.name || `Table ${selectedTableId}` : `Takeaway ${takeawayToken}`;

  const handleFireKOT = () => {
    if (cart.length === 0) {
      showToast('Please add items to order ticket before firing KOT', 'error', 'Order Empty');
      return;
    }

    const { ticket, tables: updatedTables } = fireKitchenKOT({
      tableId: effectiveTableIdentifier,
      tableName: effectiveTableName,
      items: cart,
      notes: orderNotes,
      covers: orderMode === 'DINE_IN' ? covers : 1,
      waiterName: 'Floor Captain',
      restaurantName: activeRestaurant.name,
    });

    if (orderMode === 'DINE_IN') {
      setTables(updatedTables);
    }
    setInventoryStock(getInventoryStock(activeRestaurant.name));

    if (onOrderFiredToKitchen) {
      onOrderFiredToKitchen(effectiveTableIdentifier, cart, orderNotes, covers);
    }

    showToast(
      `${ticket.ticketNumber} fired for ${effectiveTableName} (${cart.reduce((s, i) => s + i.qty, 0)} items) to ${activeRestaurant.name} KDS!`,
      'success',
      '🔥 Kitchen Ticket Dispatched'
    );

    if (orderMode === 'TAKEAWAY') {
      // Regenerate token for next parcel
      setTakeawayToken(`TK-${Math.floor(100 + Math.random() * 900)}`);
      setCart([]);
      setOrderNotes('');
    }
  };

  const handleSendToBilling = () => {
    if (cart.length === 0) {
      showToast('No items to bill on this order', 'error', 'Empty Order');
      return;
    }

    const { bill, tables: updatedTables } = requestBillFromWaiter({
      tableId: effectiveTableIdentifier,
      tableName: effectiveTableName,
      items: cart,
      covers: orderMode === 'DINE_IN' ? covers : 1,
      notes: orderNotes,
      customerName: orderMode === 'DINE_IN' ? 'Dining Guest' : 'Takeaway Guest',
      waiterName: 'Floor Captain',
      restaurantName: activeRestaurant.name,
    });

    if (orderMode === 'DINE_IN') {
      setTables(updatedTables);
    }

    if (onSendToBilling) {
      onSendToBilling(effectiveTableIdentifier, cart, covers);
    }

    showToast(
      `${effectiveTableName} bill created (${bill.orderNumber} • ₹${grandTotal.toLocaleString('en-IN')}). Cashier POS notified!`,
      'success',
      '💳 Billing Request Sent'
    );

    if (orderMode === 'TAKEAWAY') {
      setTakeawayToken(`TK-${Math.floor(100 + Math.random() * 900)}`);
      setCart([]);
      setOrderNotes('');
    }
  };

  // Keyboard Hotkeys Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in a notes or standard input (unless F-keys)
      if (e.key === 'F1') {
        e.preventDefault();
        setShowHotkeysModal((prev) => !prev);
      } else if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'F3') {
        e.preventDefault();
        handleFireKOT();
      } else if (e.key === 'F4') {
        e.preventDefault();
        handleSendToBilling();
      } else if (e.key === 'Escape') {
        if (showHotkeysModal) {
          setShowHotkeysModal(false);
        } else if (searchQuery) {
          setSearchQuery('');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showHotkeysModal, searchQuery, cart, selectedTableId, orderMode]);

  return (
    <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Banner & Control Bar */}
      <div
        style={{
          background: '#ffffff',
          padding: '14px 20px',
          borderRadius: '14px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: '#fee2e2',
              color: '#e52432',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Utensils size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#e52432', letterSpacing: '0.05em' }}>
                SERVICE CAPTAIN & WAITER POS
              </span>
              <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontWeight: 700, color: '#475569' }}>
                {activeRestaurant.name}
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
              Fast Order Dispatcher
            </h1>
          </div>
        </div>

        {/* Action Controls & Hotkeys Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Order Mode Toggle */}
          <div
            style={{
              display: 'flex',
              background: '#f1f5f9',
              padding: '3px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
            }}
          >
            <button
              type="button"
              onClick={() => setOrderMode('DINE_IN')}
              style={{
                border: 'none',
                background: orderMode === 'DINE_IN' ? '#ffffff' : 'transparent',
                color: orderMode === 'DINE_IN' ? '#0f172a' : '#64748b',
                fontWeight: 800,
                fontSize: '13px',
                padding: '6px 14px',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: orderMode === 'DINE_IN' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              🍽️ Dine-In Table
            </button>
            <button
              type="button"
              onClick={() => setOrderMode('TAKEAWAY')}
              style={{
                border: 'none',
                background: orderMode === 'TAKEAWAY' ? '#ffffff' : 'transparent',
                color: orderMode === 'TAKEAWAY' ? '#0f172a' : '#64748b',
                fontWeight: 800,
                fontSize: '13px',
                padding: '6px 14px',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: orderMode === 'TAKEAWAY' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              🥡 Takeaway Parcel
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHotkeysModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              padding: '7px 12px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#334155',
              cursor: 'pointer',
            }}
            title="Press F1 for keyboard shortcuts"
          >
            <Keyboard size={15} /> Hotkeys (F1)
          </button>
        </div>
      </div>

      {/* Pending Waiter Call Alert Banner */}
      {pendingCalls.length > 0 && (
        <div
          style={{
            marginBottom: '16px',
            background: 'linear-gradient(135deg, #fef3c7 0%, #fee2e2 100%)',
            border: '2px solid #ef4444',
            borderRadius: '14px',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(239, 68, 68, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: '#ef4444', color: '#fff', borderRadius: '50%', width: '32px', height: '32px', display: 'grid', placeItems: 'center' }}>
              <Bell size={18} />
            </div>
            <div>
              <strong style={{ fontSize: '14px', color: '#991b1b', display: 'block' }}>
                Floor Service Alert: Table {pendingCalls[0].tableId} is requesting {pendingCalls[0].type === 'BILL_REQUEST' ? 'the Bill' : 'Assistance'}!
              </strong>
              <span style={{ fontSize: '12px', color: '#7f1d1d' }}>
                Customer: {pendingCalls[0].customerName || 'Table Guest'} • Called at {pendingCalls[0].time}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleAcknowledgeCall(pendingCalls[0].id)}
            style={{
              background: '#ef4444',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(239, 68, 68, 0.3)',
            }}
          >
            ✓ Acknowledge & Attend
          </button>
        </div>
      )}

      {/* Kitchen Food Ready Alert Banner */}
      {foodReadyAlert && (
        <div
          style={{
            marginBottom: '16px',
            background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
            border: '2px solid #10b981',
            borderRadius: '14px',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: '#10b981', color: '#fff', borderRadius: '50%', width: '32px', height: '32px', display: 'grid', placeItems: 'center', fontSize: '16px' }}>
              🍲
            </div>
            <div>
              <strong style={{ fontSize: '14px', color: '#065f46', display: 'block' }}>
                Kitchen Alert: Order {foodReadyAlert.ticketNumber} for Table {foodReadyAlert.table} is READY for pickup!
              </strong>
              <span style={{ fontSize: '12px', color: '#047857' }}>
                Chef marked ready at {foodReadyAlert.time} • Ready to serve to guests
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFoodReadyAlert(null)}
            style={{
              background: '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
            }}
          >
            ✓ Pickup &amp; Serve
          </button>
        </div>
      )}

      {/* Main 2-Column POS Layout with Mobile Breakdown */}
      <div className="pos-responsive-layout">
        {/* LEFT COLUMN: Table Picker, Search, Category Pills, Dish Catalog */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Floor Table Chips (Only if Dine-In mode) */}
          {orderMode === 'DINE_IN' ? (
            <div
              style={{
                background: '#ffffff',
                padding: '14px 18px',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Floor Tables ({tables.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTableModal(true)}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#0f172a',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <QrCode size={13} color="#e52432" /> Tables &amp; QR Cards
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMenuModal(true)}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#0f172a',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Utensils size={13} color="#e52432" /> Manage 86'd Dishes
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMergeModal(true)}
                    style={{
                      background: '#f5f3ff',
                      border: '1px solid #ddd6fe',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#6d28d9',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Layers size={13} color="#7c3aed" /> Merge Tables
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTransferModal(true)}
                    style={{
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#1d4ed8',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <ArrowRightLeft size={13} color="#2563eb" /> Transfer Table
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    Selected: <strong style={{ color: '#e52432' }}>{currentTable.id}</strong> ({currentTable.seats} seats · {currentTable.status})
                    {currentTable.mergedChildTableIds && currentTable.mergedChildTableIds.length > 0 && (
                      <span style={{ background: '#f3e8ff', color: '#6b21a8', fontSize: '10px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px', marginLeft: '6px' }}>
                        Merged with: {currentTable.mergedChildTableIds.join(', ')}
                      </span>
                    )}
                  </span>
                  {currentTable.status !== 'Available' && (
                    <button
                      type="button"
                      onClick={() => handleVacateTable(currentTable.id)}
                      style={{
                        background: '#dcfce7',
                        color: '#166534',
                        border: '1px solid #86efac',
                        borderRadius: '6px',
                        padding: '2px 8px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                      title="Reset table to clean Available status"
                    >
                      ✓ Mark Available
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                {tables.map((t) => {
                  const isSelected = selectedTableId === t.id;
                  const isOccupied = t.status === 'Occupied';
                  const isBilling = t.status === 'Billing';
                  const isCalling = pendingCalls.some((c) => c.tableId === t.id);

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTable(t.id)}
                      style={{
                        flex: '0 0 auto',
                        border: isSelected ? '2px solid #e52432' : isCalling ? '2px solid #ef4444' : '1px solid #cbd5e1',
                        background: isSelected ? '#fff1f2' : isCalling ? '#fee2e2' : isOccupied ? '#fef2f2' : isBilling ? '#fffbeb' : '#f8fafc',
                        padding: '8px 14px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: isCalling ? '#ef4444' : isBilling ? '#f59e0b' : isOccupied ? '#ef4444' : '#10b981',
                          }}
                        />
                        <strong style={{ fontSize: '13px', color: isSelected ? '#e52432' : '#0f172a' }}>{t.id}</strong>
                        {t.mergedWithTableId && (
                          <span style={{ background: '#f3e8ff', color: '#6b21a8', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px' }}>
                            JOINED
                          </span>
                        )}
                        {t.mergedChildTableIds && t.mergedChildTableIds.length > 0 && (
                          <span style={{ background: '#f3e8ff', color: '#6b21a8', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px' }}>
                            +{t.mergedChildTableIds.length}
                          </span>
                        )}
                        {isCalling && (
                          <span style={{ background: '#ef4444', color: '#fff', fontSize: '9px', fontWeight: 900, padding: '1px 5px', borderRadius: '4px', marginLeft: '4px' }}>
                            🔔 CALL
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                        {isCalling ? 'Calling Staff' : t.mergedWithTableId ? `Merged in ${t.mergedWithTableId}` : t.status}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div
              style={{
                background: '#eff6ff',
                padding: '12px 18px',
                borderRadius: '14px',
                border: '1px solid #bfdbfe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Package size={20} color="#2563eb" />
                <div>
                  <strong style={{ fontSize: '14px', color: '#1e3a8a' }}>Takeaway Parcel Counter</strong>
                  <div style={{ fontSize: '12px', color: '#3b82f6' }}>Order identifier: {takeawayToken}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTakeawayToken(`TK-${Math.floor(100 + Math.random() * 900)}`)}
                style={{
                  background: '#ffffff',
                  border: '1px solid #93c5fd',
                  color: '#1d4ed8',
                  borderRadius: '8px',
                  padding: '5px 10px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                New Token
              </button>
            </div>
          )}

          {/* Search Bar & Category Pills */}
          <div
            style={{
              background: '#ffffff',
              padding: '14px 18px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* Instant Search Bar */}
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search dishes by name or category (Press F2 to focus)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 36px 10px 40px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  background: '#f8fafc',
                  outline: 'none',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    border: categoryFilter === cat ? '1px solid #e52432' : '1px solid #cbd5e1',
                    background: categoryFilter === cat ? '#e52432' : '#ffffff',
                    color: categoryFilter === cat ? '#ffffff' : '#475569',
                    fontWeight: 700,
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Dish Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '12px',
            }}
          >
            {filteredItems.map((item) => {
              const stock = inventoryStock[item.id] ?? 20;
              const isAvailable = item.isAvailable !== false && stock > 0;
              const inCart = cart.find((i) => i.id === item.id);

              const hasCustomizations = Boolean(
                (item.variants && item.variants.length > 0) ||
                (item.modifierGroups && item.modifierGroups.length > 0)
              );

              return (
                <div
                  key={item.id}
                  className={`pos-dish-card ${inCart ? 'is-in-cart' : ''}`}
                  onClick={() => isAvailable && handleDishClick(item)}
                  style={{
                    background: isAvailable ? '#ffffff' : '#fff5f5',
                    border: isAvailable ? (inCart ? '1px solid #e52432' : '1px solid #e2e8f0') : '1px solid #fca5a5',
                    borderRadius: '14px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: inCart ? '0 4px 12px rgba(229, 36, 50, 0.12)' : '0 1px 3px rgba(0,0,0,0.04)',
                    opacity: isAvailable ? 1 : 0.75,
                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                    touchAction: 'manipulation',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: item.veg ? '#16a34a' : '#dc2626',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>
                          {item.category}
                        </span>
                        {item.station && (
                          <span style={{ fontSize: '9px', padding: '1px 4px', borderRadius: '3px', background: '#f1f5f9', color: '#475569', fontWeight: 800 }}>
                            {item.station}
                          </span>
                        )}
                      </div>

                      {!isAvailable ? (
                        <span style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', fontWeight: 800, background: '#fee2e2', color: '#dc2626' }}>
                          86'd SOLD OUT
                        </span>
                      ) : inCart ? (
                        <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '6px', fontWeight: 800, background: '#fee2e2', color: '#dc2626' }}>
                          {inCart.qty} in cart
                        </span>
                      ) : (
                        <span style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Clock size={12} /> {item.prepTimeMinutes}m
                        </span>
                      )}
                    </div>

                    <strong style={{ fontSize: '14px', color: '#0f172a', display: 'block', minHeight: '36px', lineHeight: 1.35 }}>
                      {item.name}
                    </strong>
                    {hasCustomizations && (
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: '#e0f2fe', color: '#0369a1', fontWeight: 700 }}>
                          Customizable
                        </span>
                        {item.variants && item.variants.length > 0 && (
                          <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: '#fef3c7', color: '#92400e', fontWeight: 700 }}>
                            {item.variants.length} Sizes
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                    <span style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                      ₹{item.price}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDishClick(item);
                      }}
                      disabled={!isAvailable}
                      style={{
                        background: isAvailable ? (hasCustomizations ? '#d97706' : '#e52432') : '#cbd5e1',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: isAvailable ? 'pointer' : 'not-allowed',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {hasCustomizations ? <Sparkles size={14} /> : <Plus size={15} />}
                      {hasCustomizations ? 'Customise' : 'Add'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Order Ticket & Checkout Actions */}
        <div
          ref={cartRef}
          data-testid="pos-cart-panel"
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            position: 'sticky',
            top: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          {/* Order Ticket Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '12px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShoppingBag size={18} color="#e52432" />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                  {effectiveTableName}
                </h3>
              </div>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                {orderMode === 'DINE_IN' ? `${covers} Covers Seated` : 'Takeaway Order'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {orderMode === 'DINE_IN' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#f8fafc', padding: '4px 8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <Users size={14} style={{ color: '#64748b' }} />
                  <select
                    value={covers}
                    onChange={(e) => setCovers(Number(e.target.value))}
                    style={{ border: 'none', background: 'transparent', fontWeight: 800, fontSize: '12px', color: '#0f172a', cursor: 'pointer' }}
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                      <option key={num} value={num}>
                        {num} Guests
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  style={{
                    border: 'none',
                    background: '#fef2f2',
                    color: '#dc2626',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Clear entire order"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Item Rows List */}
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 14px', color: '#94a3b8' }}>
              <Info size={30} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
              <p style={{ margin: 0, fontWeight: 700, color: '#475569', fontSize: '14px' }}>Ticket is empty.</p>
              <small style={{ fontSize: '12px', color: '#94a3b8' }}>Click "+ Add" on menu dishes to punch an order.</small>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto', paddingRight: '4px' }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#f8fafc',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0, paddingRight: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <strong style={{ fontSize: '13px', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.name}
                      </strong>
                      {item.selectedVariant && (
                        <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px' }}>
                          {item.selectedVariant.name}
                        </span>
                      )}
                    </div>
                    {item.selectedModifiers && item.selectedModifiers.length > 0 && (
                      <div style={{ fontSize: '10px', color: '#2563eb', fontWeight: 600, marginTop: '1px' }}>
                        + {item.selectedModifiers.map((m) => m.name).join(', ')}
                      </div>
                    )}
                    {item.notes && (
                      <div style={{ fontSize: '10px', color: '#d97706', fontStyle: 'italic', marginTop: '1px' }}>
                        Note: {item.notes}
                      </div>
                    )}
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      ₹{item.price} × {item.qty} = <strong style={{ color: '#0f172a' }}>₹{item.price * item.qty}</strong>
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      className="pos-stepper-btn"
                      onClick={() => updateQty(item.id, -1)}
                      title="Decrease quantity"
                    >
                      <Minus size={15} strokeWidth={2.5} />
                    </button>
                    <strong style={{ minWidth: '22px', textAlign: 'center', fontSize: '15px', color: '#0f172a' }}>{item.qty}</strong>
                    <button
                      type="button"
                      className="pos-stepper-btn"
                      onClick={() => updateQty(item.id, 1)}
                      title="Increase quantity"
                    >
                      <Plus size={15} strokeWidth={2.5} />
                    </button>
                    <button
                      type="button"
                      className="pos-stepper-btn"
                      onClick={() => removeItem(item.id)}
                      style={{ color: '#ef4444', borderColor: '#fecaca', background: '#fef2f2' }}
                      title="Remove dish"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Cooking Instructions */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              <Tag size={12} /> Chef Notes:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
              {quickInstructionChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAddInstructionChip(chip)}
                  style={{
                    fontSize: '11px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    color: '#334155',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  + {chip}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Special instructions (e.g. Serve dessert together)..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
              }}
            />
          </div>

          {/* Financial Totals */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '3px' }}>
              <span>Items Total ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
              <span>GST (5%)</span>
              <span>₹{tax.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '14px' }}>
              <span>Payable Amount</span>
              <span style={{ color: '#e52432' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>

            {/* High Visibility Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className="pos-touch-btn"
                onClick={handleFireKOT}
                disabled={cart.length === 0}
                style={{
                  minHeight: '48px',
                  background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: cart.length === 0 ? 0.6 : 1,
                  boxShadow: '0 4px 12px rgba(249, 115, 22, 0.25)',
                }}
              >
                <Flame size={17} /> Fire KOT (F3)
              </button>

              <button
                type="button"
                className="pos-touch-btn"
                onClick={handleSendToBilling}
                disabled={cart.length === 0}
                style={{
                  minHeight: '48px',
                  background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: cart.length === 0 ? 0.6 : 1,
                  boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
                }}
              >
                <Receipt size={17} /> Settle / Bill (F4)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hotkeys Cheatsheet Modal */}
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
              maxWidth: '480px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Keyboard size={20} color="#e52432" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>POS Fast Keyboard Shortcuts</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHotkeysModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { key: 'F1', desc: 'Toggle keyboard shortcuts cheat-sheet' },
                { key: 'F2', desc: 'Focus instant menu search bar' },
                { key: 'F3', desc: 'Fire active order to kitchen (KOT dispatch)' },
                { key: 'F4', desc: 'Request bill & transfer to Cashier register' },
                { key: 'Esc', desc: 'Clear search filter or close open dialog' },
              ].map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#f8fafc',
                    padding: '10px 14px',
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
                      padding: '3px 10px',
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
                marginTop: '18px',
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
              Close Cheatsheet (Esc)
            </button>
          </div>
        </div>
      )}

      {/* Mobile Floating Action Cart Bar (Smartphone / Handheld View) */}
      {cart.length > 0 && (
        <div
          className="pos-mobile-cart-bar"
          onClick={() => {
            cartRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={18} />
            <span>{cart.reduce((s, i) => s + i.qty, 0)} items &bull; ₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
          <span style={{ fontSize: '12px', color: '#f87171', fontWeight: 800 }}>Review &amp; Fire KOT &rarr;</span>
        </div>
      )}
      {/* Dining Tables & QR Management Modal */}
      <TableManagementModal
        isOpen={showTableModal}
        onClose={() => setShowTableModal(false)}
        onTableSelected={(tableId) => {
          setSelectedTableId(tableId);
          setShowTableModal(false);
        }}
      />

      {/* 86'd Dishes & Stock Management Modal */}
      <MenuManagementModal
        isOpen={showMenuModal}
        onClose={() => setShowMenuModal(false)}
        canEditStructure={true}
      />

      {/* Table Merge Modal */}
      <TableMergeModal
        isOpen={showMergeModal}
        onClose={() => setShowMergeModal(false)}
        currentTableId={selectedTableId}
        tables={tables}
        onMerge={handleMergeTables}
        onUnmerge={handleUnmergeTable}
      />

      {/* Table Transfer Modal */}
      <TableTransferModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
        sourceTableId={selectedTableId}
        tables={tables}
        onTransfer={handleTransferTable}
      />

      {/* Item Customization & Modifiers Modal */}
      <ItemCustomizationModal
        isOpen={showCustomizationModal}
        onClose={() => {
          setShowCustomizationModal(false);
          setCustomizingItem(null);
        }}
        item={customizingItem}
        onAddToCart={handleCustomizedAddToCart}
      />
    </div>
  );
};

export default WaiterOrderModule;