import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useToast } from './context/ToastContext';
import { useAuth } from './context/AuthContext';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  Package,
  X,
  FileSpreadsheet,
  ChefHat,
  Layers,
  ShoppingCart,
  CheckCircle,
  Truck,
  Send,
} from 'lucide-react';
import type {
  RawIngredient,
  StockHistoryRecord,
  DishRecipe,
  MenuItemRecord,
  CommissaryRequisition,
} from './services/restaurantOperations';
import {
  getRawMaterialInventory,
  saveRawMaterialInventory,
  getStockHistory,
  saveStockHistory,
  getDishRecipes,
  saveDishRecipe,
  calculateRecipeFoodCost,
  calculateMaxCookablePortions,
  generateAutoReorderPurchaseOrder,
  receivePurchaseOrder,
  getMenuItems,
  getCommissaryRequisitions,
  createCommissaryRequisition,
  updateCommissaryRequisitionStatus,
} from './services/restaurantOperations';
import { getActiveRestaurant } from './config/restaurants';
import './InventoryDashboard.css';

type InventoryTab = 'pantry' | 'bom' | 'audit' | 'indent' | 'commissary';

export default function InventoryDashboard() {
  const { showToast } = useToast();
  const { user } = useAuth();
  const activeRestaurantName =
    user?.memberships?.[0]?.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const userName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Staff Member';

  // Navigation Sub-Tab State
  const [activeTab, setActiveTab] = useState<InventoryTab>('pantry');

  // Multi-tenant Scoped State
  const [ingredients, setIngredients] = useState<RawIngredient[]>(() =>
    getRawMaterialInventory(activeRestaurantName)
  );
  const [history, setHistory] = useState<StockHistoryRecord[]>(() =>
    getStockHistory(activeRestaurantName)
  );
  const [recipes, setRecipes] = useState<DishRecipe[]>(() =>
    getDishRecipes(activeRestaurantName)
  );
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>(() =>
    getMenuItems(activeRestaurantName)
  );
  const [commissaryReqs, setCommissaryReqs] = useState<CommissaryRequisition[]>(() =>
    getCommissaryRequisitions(activeRestaurantName)
  );

  // New Requisition Modal State
  const [showNewReqModal, setShowNewReqModal] = useState(false);
  const [reqOutletName, setReqOutletName] = useState('Pune FC Road Outlet');
  const [reqRawId, setReqRawId] = useState('ing-1');
  const [reqQty, setReqQty] = useState('20');

  // Sync with storage & events
  const refreshData = useCallback(() => {
    setIngredients(getRawMaterialInventory(activeRestaurantName));
    setHistory(getStockHistory(activeRestaurantName));
    setRecipes(getDishRecipes(activeRestaurantName));
    setMenuItems(getMenuItems(activeRestaurantName));
    setCommissaryReqs(getCommissaryRequisitions(activeRestaurantName));
  }, [activeRestaurantName]);

  useEffect(() => {
    refreshData();
  }, [activeRestaurantName, refreshData]);

  useEffect(() => {
    const handleUpdate = () => refreshData();
    window.addEventListener('ebiz_inventory_updated', handleUpdate);
    window.addEventListener('ebiz_recipes_updated', handleUpdate);
    window.addEventListener('ebiz_commissary_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('ebiz_inventory_updated', handleUpdate);
      window.removeEventListener('ebiz_recipes_updated', handleUpdate);
      window.removeEventListener('ebiz_commissary_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refreshData]);

  // Tab 1: Pantry Filters & Search
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);

  // Add Item Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addName, setAddName] = useState('');
  const [addCategory, setAddCategory] = useState('Dairy');
  const [addAvailable, setAddAvailable] = useState('');
  const [addUnit, setAddUnit] = useState('kg');
  const [addMinStock, setAddMinStock] = useState('');
  const [addCost, setAddCost] = useState('100');

  // Edit Item Modal
  const [editingItem, setEditingItem] = useState<RawIngredient | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editAvailable, setEditAvailable] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editMinStock, setEditMinStock] = useState('');
  const [editCost, setEditCost] = useState('');

  // Quick Adjustment Modal (Restock IN or Spoilage OUT)
  const [adjustItem, setAdjustItem] = useState<RawIngredient | null>(null);
  const [adjustType, setAdjustType] = useState<'IN' | 'OUT'>('IN');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  // Delete Confirmation
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<RawIngredient | null>(null);

  // Tab 2: Recipe BOM Modal State
  const [bomSearch, setBomSearch] = useState('');
  const [editingRecipe, setEditingRecipe] = useState<{
    menuItem: MenuItemRecord;
    recipe: DishRecipe;
  } | null>(null);
  const [newIngredientId, setNewIngredientId] = useState('');
  const [newIngredientQty, setNewIngredientQty] = useState('0.1');

  // Tab 3: Audit Filter State
  const [auditMovementFilter, setAuditMovementFilter] = useState<'ALL' | 'IN' | 'OUT' | 'ADJUST'>('ALL');

  // Categories list
  const categories = ['ALL', 'Dairy', 'Vegetables', 'Grains', 'Spices', 'Meat', 'Oils', 'Packaging'];

  // Filtered Pantry Ingredients
  const filteredIngredients = useMemo(() => {
    return ingredients.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchesLowStock = filterLowStockOnly ? item.status !== 'In Stock' : true;
      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [ingredients, search, selectedCategory, filterLowStockOnly]);

  const totalItems = ingredients.length;
  const lowStockCount = ingredients.filter((i) => i.status === 'Low Stock').length;
  const outOfStockCount = ingredients.filter((i) => i.status === 'Out of Stock').length;
  const totalValuation = ingredients.reduce((sum, item) => sum + item.available * (item.costPerUnit || 100), 0);

  // Helper: Status calculator
  const calculateStatus = (available: number, minStock: number): RawIngredient['status'] => {
    if (available <= 0) return 'Out of Stock';
    if (available <= minStock) return 'Low Stock';
    return 'In Stock';
  };

  // 1. ADD INGREDIENT
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addAvailable || !addMinStock) {
      showToast('Please fill in all required fields', 'warning');
      return;
    }

    const avail = parseFloat(addAvailable);
    const min = parseFloat(addMinStock);
    const cost = parseFloat(addCost) || 0;
    const status = calculateStatus(avail, min);

    const newItem: RawIngredient = {
      id: `ing-${Date.now()}`,
      name: addName.trim(),
      category: addCategory,
      available: avail,
      unit: addUnit,
      minStock: min,
      costPerUnit: cost,
      status,
    };

    const updated = [newItem, ...ingredients];
    setIngredients(updated);
    saveRawMaterialInventory(updated, activeRestaurantName);

    const logEntry: StockHistoryRecord = {
      id: `H-${Date.now()}`,
      dateTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      ingredient: newItem.name,
      movement: 'IN',
      quantity: avail,
      unit: newItem.unit,
      before: 0,
      after: avail,
      notes: 'Initial stock intake on registration',
      performedBy: userName,
    };
    const updatedHistory = [logEntry, ...history];
    setHistory(updatedHistory);
    saveStockHistory(updatedHistory, activeRestaurantName);

    showToast(`Added ${newItem.name} (${newItem.available} ${newItem.unit}) to store inventory`, 'success');
    setShowAddModal(false);
    setAddName('');
    setAddAvailable('');
    setAddMinStock('');
    setAddCost('100');
  };

  // 2. OPEN EDIT MODAL
  const handleStartEdit = (item: RawIngredient) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditAvailable(String(item.available));
    setEditUnit(item.unit);
    setEditMinStock(String(item.minStock));
    setEditCost(String(item.costPerUnit || 100));
  };

  // 3. SAVE EDIT
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const avail = parseFloat(editAvailable);
    const min = parseFloat(editMinStock);
    const cost = parseFloat(editCost) || 0;
    const status = calculateStatus(avail, min);
    const oldAvail = editingItem.available;

    const updated = ingredients.map((item) => {
      if (item.id === editingItem.id) {
        return {
          ...item,
          name: editName.trim(),
          category: editCategory,
          available: avail,
          unit: editUnit,
          minStock: min,
          costPerUnit: cost,
          status,
        };
      }
      return item;
    });

    setIngredients(updated);
    saveRawMaterialInventory(updated, activeRestaurantName);

    if (avail !== oldAvail) {
      const diff = avail - oldAvail;
      const logEntry: StockHistoryRecord = {
        id: `H-${Date.now()}`,
        dateTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        ingredient: editName.trim(),
        movement: diff > 0 ? 'IN' : 'ADJUST',
        quantity: Math.abs(diff),
        unit: editUnit,
        before: oldAvail,
        after: avail,
        notes: `Inventory adjustment by ${userName}`,
        performedBy: userName,
      };
      const updatedHistory = [logEntry, ...history];
      setHistory(updatedHistory);
      saveStockHistory(updatedHistory, activeRestaurantName);
    }

    showToast(`Updated details for ${editName.trim()}`, 'success');
    setEditingItem(null);
  };

  // 4. DELETE ITEM
  const handleConfirmDelete = () => {
    if (!deleteConfirmItem) return;

    const updated = ingredients.filter((i) => i.id !== deleteConfirmItem.id);
    setIngredients(updated);
    saveRawMaterialInventory(updated, activeRestaurantName);

    const logEntry: StockHistoryRecord = {
      id: `H-${Date.now()}`,
      dateTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      ingredient: deleteConfirmItem.name,
      movement: 'OUT',
      quantity: deleteConfirmItem.available,
      unit: deleteConfirmItem.unit,
      before: deleteConfirmItem.available,
      after: 0,
      notes: 'Item discontinued / deleted from inventory',
      performedBy: userName,
    };
    const updatedHistory = [logEntry, ...history];
    setHistory(updatedHistory);
    saveStockHistory(updatedHistory, activeRestaurantName);

    showToast(`Deleted ${deleteConfirmItem.name} from inventory`, 'info');
    setDeleteConfirmItem(null);
  };

  // 5. QUICK ADJUSTMENT (Restock or Spoilage)
  const handleQuickAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem || !adjustAmount) return;

    const qty = parseFloat(adjustAmount);
    if (isNaN(qty) || qty <= 0) {
      showToast('Please enter a valid positive quantity', 'warning');
      return;
    }

    const before = adjustItem.available;
    let after = before;

    if (adjustType === 'IN') {
      after = Math.round((before + qty) * 100) / 100;
    } else {
      if (qty > before) {
        showToast(`Cannot consume more than available stock (${before} ${adjustItem.unit})`, 'error');
        return;
      }
      after = Math.round((before - qty) * 100) / 100;
    }

    const newStatus = calculateStatus(after, adjustItem.minStock);

    const updated = ingredients.map((i) =>
      i.id === adjustItem.id ? { ...i, available: after, status: newStatus } : i
    );
    setIngredients(updated);
    saveRawMaterialInventory(updated, activeRestaurantName);

    const logEntry: StockHistoryRecord = {
      id: `H-${Date.now()}`,
      dateTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      ingredient: adjustItem.name,
      movement: adjustType,
      quantity: qty,
      unit: adjustItem.unit,
      before,
      after,
      notes: adjustReason.trim() || (adjustType === 'IN' ? 'Delivery restock' : 'Kitchen usage / wastage'),
      performedBy: userName,
    };
    const updatedHistory = [logEntry, ...history];
    setHistory(updatedHistory);
    saveStockHistory(updatedHistory, activeRestaurantName);

    showToast(
      `${adjustType === 'IN' ? 'Restocked' : 'Deducted'} ${qty} ${adjustItem.unit} of ${adjustItem.name}`,
      adjustType === 'IN' ? 'success' : 'info'
    );

    setAdjustItem(null);
    setAdjustAmount('');
    setAdjustReason('');
  };

  // 6. CSV EXPORT
  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Available', 'Unit', 'Min Threshold', 'Cost Per Unit', 'Status'];
    const rows = ingredients.map((item) => [
      item.id,
      `"${item.name.replace(/"/g, '""')}"`,
      item.category,
      item.available,
      item.unit,
      item.minStock,
      item.costPerUnit,
      item.status,
    ]);
    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeRestaurantName.toLowerCase().replace(/\s+/g, '-')}-inventory-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported inventory ledger to CSV', 'success');
  };

  // 7. AUTO-INDENT PURCHASE ORDER (ONE-CLICK RECEIVE)
  const autoPO = useMemo(() => {
    return generateAutoReorderPurchaseOrder(activeRestaurantName);
  }, [activeRestaurantName, ingredients]);

  const handleReceiveAutoPO = () => {
    if (autoPO.items.length === 0) {
      showToast('No ingredients are currently below reorder levels', 'info');
      return;
    }
    const updated = receivePurchaseOrder(autoPO, activeRestaurantName, userName);
    setIngredients(updated);
    setHistory(getStockHistory(activeRestaurantName));
    showToast(`Received & restocked PO ${autoPO.poNumber} (${autoPO.items.length} items replenished)`, 'success', 'PO Received');
  };

  // 8. RECIPE BOM CONFIGURATION
  const handleOpenRecipeModal = (item: MenuItemRecord) => {
    const existingRecipe = recipes.find(
      (r) => r.menuItemId === item.id || r.menuItemName.toLowerCase().trim() === item.name.toLowerCase().trim()
    );
    const recipeToEdit: DishRecipe = existingRecipe || {
      menuItemId: item.id,
      menuItemName: item.name,
      yieldPortions: 1,
      preparationTimeMins: item.prepTimeMinutes || 15,
      instructions: item.description || '',
      ingredients: [],
    };
    setEditingRecipe({ menuItem: item, recipe: recipeToEdit });
    setNewIngredientId('');
    setNewIngredientQty('0.1');
  };

  const handleAddIngredientToRecipe = () => {
    if (!editingRecipe || !newIngredientId) return;
    const ingRecord = ingredients.find((i) => i.id === newIngredientId);
    if (!ingRecord) return;

    const qty = parseFloat(newIngredientQty);
    if (isNaN(qty) || qty <= 0) {
      showToast('Please enter a valid positive quantity', 'warning');
      return;
    }

    const currentIngs = editingRecipe.recipe.ingredients.filter((i) => i.ingredientId !== newIngredientId);
    const updatedIngs = [
      ...currentIngs,
      {
        ingredientId: ingRecord.id,
        ingredientName: ingRecord.name,
        quantity: qty,
        unit: ingRecord.unit,
      },
    ];

    setEditingRecipe({
      ...editingRecipe,
      recipe: { ...editingRecipe.recipe, ingredients: updatedIngs },
    });
    setNewIngredientId('');
    setNewIngredientQty('0.1');
  };

  const handleRemoveIngredientFromRecipe = (ingId: string) => {
    if (!editingRecipe) return;
    const updatedIngs = editingRecipe.recipe.ingredients.filter((i) => i.ingredientId !== ingId);
    setEditingRecipe({
      ...editingRecipe,
      recipe: { ...editingRecipe.recipe, ingredients: updatedIngs },
    });
  };

  const handleSaveRecipeBOM = () => {
    if (!editingRecipe) return;
    const updated = saveDishRecipe(editingRecipe.recipe, activeRestaurantName);
    setRecipes(updated);
    showToast(`Saved recipe BOM for ${editingRecipe.menuItem.name}`, 'success');
    setEditingRecipe(null);
  };

  const handleUpdateReqStatus = (reqId: string, nextStatus: CommissaryRequisition['status']) => {
    const updated = updateCommissaryRequisitionStatus(reqId, nextStatus, activeRestaurantName);
    setCommissaryReqs(updated);
    setIngredients(getRawMaterialInventory(activeRestaurantName));
    setHistory(getStockHistory(activeRestaurantName));
    showToast(`Requisition status updated to ${nextStatus}`, 'success');
  };

  const handleCreateRequisitionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ing = ingredients.find((i) => i.id === reqRawId);
    if (!ing) return;
    const qty = parseFloat(reqQty);
    if (isNaN(qty) || qty <= 0) {
      showToast('Please enter a valid positive quantity', 'warning');
      return;
    }

    createCommissaryRequisition(
      {
        outletName: reqOutletName,
        restaurantName: activeRestaurantName,
        items: [{ rawMaterialId: ing.id, name: ing.name, requestedQty: qty, unit: ing.unit }],
        requestedBy: userName,
        notes: `Urgent stock replenishment requested by ${userName}`,
      },
      activeRestaurantName
    );

    setCommissaryReqs(getCommissaryRequisitions(activeRestaurantName));
    showToast(`Created new stock requisition for ${ing.name} (${qty} ${ing.unit})`, 'success');
    setShowNewReqModal(false);
  };

  return (
    <div className="inv-main" style={{ padding: '24px 28px', maxWidth: '1440px', margin: '0 auto' }}>
      {/* Top Header */}
      <div
        className="inv-title"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        <div>
          <span
            className="inv-eyebrow"
            style={{ color: '#e52432', fontWeight: 800, fontSize: '11px', letterSpacing: '1px' }}
          >
            {activeRestaurantName.toUpperCase()} · INVENTORY & RECIPE HUB
          </span>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '4px 0', color: '#0f172a' }}>
            Store Inventory & Recipe BOM
          </h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>
            Real-time raw material pantry, automatic KOT recipe deductions, food costing studio, and vendor indenting.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="inv-btn"
            onClick={handleExportCSV}
            style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              color: '#334155',
              borderRadius: '8px',
              padding: '8px 14px',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <FileSpreadsheet size={16} color="#059669" />
            Export CSV
          </button>

          <button
            type="button"
            data-testid="add-stock-item-btn"
            onClick={() => setShowAddModal(true)}
            style={{
              background: '#e52432',
              border: 'none',
              color: '#ffffff',
              borderRadius: '8px',
              padding: '8px 16px',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(229, 36, 50, 0.2)',
            }}
          >
            <Plus size={16} />
            + Add Raw Material
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            background: '#ffffff',
            padding: '16px 18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Raw Ingredients</span>
          <strong style={{ display: 'block', fontSize: '24px', fontWeight: 800, margin: '2px 0', color: '#0f172a' }}>
            {totalItems}
          </strong>
          <small style={{ color: '#16a34a', fontWeight: 600 }}>Tracked pantry assets</small>
        </div>

        <div
          style={{
            background: '#ffffff',
            padding: '16px 18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Low Stock Alert</span>
          <strong style={{ display: 'block', fontSize: '24px', fontWeight: 800, color: '#d97706', margin: '2px 0' }}>
            {lowStockCount}
          </strong>
          <small style={{ color: '#d97706', fontWeight: 600 }}>Needs vendor replenishment</small>
        </div>

        <div
          style={{
            background: '#ffffff',
            padding: '16px 18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Out of Stock</span>
          <strong style={{ display: 'block', fontSize: '24px', fontWeight: 800, color: '#dc2626', margin: '2px 0' }}>
            {outOfStockCount}
          </strong>
          <small style={{ color: '#dc2626', fontWeight: 600 }}>86&apos;d dishes on line</small>
        </div>

        <div
          style={{
            background: '#ffffff',
            padding: '16px 18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Inventory Asset Value</span>
          <strong style={{ display: 'block', fontSize: '24px', fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>
            ₹{totalValuation.toLocaleString('en-IN')}
          </strong>
          <small style={{ color: '#64748b', fontWeight: 600 }}>Holding cost valuation</small>
        </div>
      </section>

      {/* Sub-Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #e2e8f0',
          marginBottom: '20px',
          overflowX: 'auto',
          paddingBottom: '2px',
        }}
      >
        <button
          type="button"
          data-testid="tab-pantry"
          onClick={() => setActiveTab('pantry')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: activeTab === 'pantry' ? '#e52432' : '#64748b',
            borderBottom: activeTab === 'pantry' ? '3px solid #e52432' : '3px solid transparent',
            marginBottom: '-2px',
          }}
        >
          <Package size={16} />
          Raw Ingredients Pantry ({ingredients.length})
        </button>

        <button
          type="button"
          data-testid="tab-bom"
          onClick={() => setActiveTab('bom')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: activeTab === 'bom' ? '#e52432' : '#64748b',
            borderBottom: activeTab === 'bom' ? '3px solid #e52432' : '3px solid transparent',
            marginBottom: '-2px',
          }}
        >
          <ChefHat size={16} />
          Recipe BOM & Food Costing ({menuItems.length} Dishes)
        </button>

        <button
          type="button"
          data-testid="tab-audit"
          onClick={() => setActiveTab('audit')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: activeTab === 'audit' ? '#e52432' : '#64748b',
            borderBottom: activeTab === 'audit' ? '3px solid #e52432' : '3px solid transparent',
            marginBottom: '-2px',
          }}
        >
          <Layers size={16} />
          Movement Audit Ledger ({history.length})
        </button>

        <button
          type="button"
          data-testid="tab-indent"
          onClick={() => setActiveTab('indent')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: activeTab === 'indent' ? '#e52432' : '#64748b',
            borderBottom: activeTab === 'indent' ? '3px solid #e52432' : '3px solid transparent',
            marginBottom: '-2px',
          }}
        >
          <ShoppingCart size={16} />
          Auto-Indent & PO ({autoPO.items.length} Items)
        </button>

        <button
          type="button"
          data-testid="tab-commissary"
          onClick={() => setActiveTab('commissary')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: activeTab === 'commissary' ? '#e52432' : '#64748b',
            borderBottom: activeTab === 'commissary' ? '3px solid #e52432' : '3px solid transparent',
            marginBottom: '-2px',
          }}
        >
          <Truck size={16} />
          Central Commissary ({commissaryReqs.length} Requisitions)
        </button>
      </div>

      {/* ================= TAB 1: PANTRY & RAW INGREDIENTS ================= */}
      {activeTab === 'pantry' && (
        <div
          style={{
            background: '#ffffff',
            padding: '20px',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            marginBottom: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          {/* Controls */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#f8fafc',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  width: '260px',
                }}
              >
                <Search size={15} color="#64748b" />
                <input
                  placeholder="Search ingredient or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px' }}
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  background: '#ffffff',
                  color: '#334155',
                  outline: 'none',
                }}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'All Categories' : c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: filterLowStockOnly ? '1px solid #e52432' : '1px solid #cbd5e1',
                background: filterLowStockOnly ? '#fef2f2' : '#ffffff',
                color: filterLowStockOnly ? '#b91c1c' : '#334155',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <AlertTriangle size={14} color={filterLowStockOnly ? '#b91c1c' : '#64748b'} />
              {filterLowStockOnly ? 'Showing Low / Out Stock Only' : 'Filter Low Stock Only'}
            </button>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '12px' }}>
                  <th style={{ padding: '10px 8px' }}>Ingredient</th>
                  <th style={{ padding: '10px 8px' }}>Category</th>
                  <th style={{ padding: '10px 8px' }}>Current Stock</th>
                  <th style={{ padding: '10px 8px' }}>Min Threshold</th>
                  <th style={{ padding: '10px 8px' }}>Cost/Unit</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions & Quick Stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredIngredients.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                      <Package size={28} style={{ margin: '0 auto 8px', color: '#cbd5e1' }} />
                      <p style={{ margin: 0 }}>No ingredients found matching &quot;{search}&quot;</p>
                    </td>
                  </tr>
                ) : (
                  filteredIngredients.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 8px' }}>
                        <strong style={{ color: '#0f172a' }}>{item.name}</strong>
                      </td>
                      <td style={{ padding: '10px 8px', color: '#64748b' }}>{item.category}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span style={{ fontWeight: 800, color: item.available <= item.minStock ? '#dc2626' : '#0f172a' }}>
                          {item.available} {item.unit}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', color: '#64748b' }}>
                        {item.minStock} {item.unit}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#334155' }}>
                        ₹{item.costPerUnit || 100} / {item.unit}
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 700,
                            background:
                              item.status === 'In Stock'
                                ? '#dcfce7'
                                : item.status === 'Low Stock'
                                ? '#fef3c7'
                                : '#fee2e2',
                            color:
                              item.status === 'In Stock'
                                ? '#15803d'
                                : item.status === 'Low Stock'
                                ? '#b45309'
                                : '#b91c1c',
                          }}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            title="Stock Intake (Restock)"
                            onClick={() => {
                              setAdjustItem(item);
                              setAdjustType('IN');
                              setAdjustAmount('5.0');
                            }}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#059669',
                              fontWeight: 700,
                              fontSize: '11px',
                              cursor: 'pointer',
                            }}
                          >
                            + IN
                          </button>
                          <button
                            type="button"
                            title="Log Usage / Wastage"
                            onClick={() => {
                              setAdjustItem(item);
                              setAdjustType('OUT');
                              setAdjustAmount('1.0');
                            }}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#dc2626',
                              fontWeight: 700,
                              fontSize: '11px',
                              cursor: 'pointer',
                            }}
                          >
                            - OUT
                          </button>
                          <button
                            type="button"
                            title="Edit Ingredient"
                            onClick={() => handleStartEdit(item)}
                            style={{
                              padding: '4px 6px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#64748b',
                              cursor: 'pointer',
                            }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            title="Delete Ingredient"
                            onClick={() => setDeleteConfirmItem(item)}
                            style={{
                              padding: '4px 6px',
                              borderRadius: '6px',
                              border: '1px solid #fee2e2',
                              background: '#ffffff',
                              color: '#dc2626',
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: RECIPE BOM & FOOD COSTING STUDIO ================= */}
      {activeTab === 'bom' && (
        <div>
          {/* Header & Search */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ffffff',
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                width: '300px',
              }}
            >
              <Search size={15} color="#64748b" />
              <input
                placeholder="Search menu dishes..."
                value={bomSearch}
                onChange={(e) => setBomSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px' }}
              />
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              Theoretical food costing calculated using live pantry prices. Golden target: <strong>&lt; 35%</strong>
            </div>
          </div>

          {/* Dishes BOM Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
            {menuItems
              .filter((m) => m.name.toLowerCase().includes(bomSearch.toLowerCase()))
              .map((item) => {
                const recipe = recipes.find(
                  (r) => r.menuItemId === item.id || r.menuItemName.toLowerCase().trim() === item.name.toLowerCase().trim()
                );
                const analysis = recipe
                  ? calculateRecipeFoodCost(recipe, ingredients, item.price)
                  : { foodCost: 0, costPercentage: 0, grossProfit: item.price, grossMarginPercentage: 100 };
                const cookable = recipe
                  ? calculateMaxCookablePortions(recipe, ingredients)
                  : { maxPortions: 0 };

                const costColor =
                  analysis.costPercentage <= 35 ? '#16a34a' : analysis.costPercentage <= 50 ? '#d97706' : '#dc2626';

                return (
                  <div
                    key={item.id}
                    data-testid={`dish-bom-card-${item.id}`}
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div>
                      {/* Top Row: Title, Veg Badge & Station */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                background: item.veg ? '#16a34a' : '#dc2626',
                                display: 'inline-block',
                              }}
                            />
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                              {item.name}
                            </h3>
                          </div>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            {item.category} · {item.station || 'KITCHEN'}
                          </span>
                        </div>

                        <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                          ₹{item.price}
                        </span>
                      </div>

                      {/* Costing & Cookable Row */}
                      <div
                        style={{
                          background: '#f8fafc',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          marginBottom: '12px',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Recipe Food Cost</span>
                          <strong style={{ fontSize: '14px', color: '#0f172a' }}>₹{analysis.foodCost}</strong>
                          <span
                            style={{
                              marginLeft: '6px',
                              fontSize: '11px',
                              fontWeight: 800,
                              color: costColor,
                            }}
                          >
                            ({analysis.costPercentage}%)
                          </span>
                        </div>

                        <div>
                          <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Cookable Portions</span>
                          <strong
                            style={{
                              fontSize: '14px',
                              color: cookable.maxPortions <= 5 ? '#dc2626' : '#16a34a',
                            }}
                          >
                            {recipe ? `${cookable.maxPortions} plates` : 'No BOM'}
                          </strong>
                          {cookable.bottleneckIngredient && cookable.maxPortions <= 10 && (
                            <span style={{ display: 'block', fontSize: '10px', color: '#dc2626', fontWeight: 600 }}>
                              Limited by {cookable.bottleneckIngredient.name}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Ingredient Chips */}
                      <div style={{ marginBottom: '14px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '6px' }}>
                          BOM Recipe Ingredients:
                        </span>
                        {recipe && recipe.ingredients.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {recipe.ingredients.map((ing) => (
                              <span
                                key={ing.ingredientId}
                                style={{
                                  background: '#f1f5f9',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  color: '#334155',
                                  fontWeight: 600,
                                }}
                              >
                                {ing.ingredientName}: {ing.quantity} {ing.unit}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
                            No raw materials mapped to this dish yet.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <button
                      type="button"
                      data-testid={`configure-bom-btn-${item.id}`}
                      onClick={() => handleOpenRecipeModal(item)}
                      style={{
                        width: '100%',
                        padding: '8px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#0f172a',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <ChefHat size={14} color="#e52432" />
                      {recipe && recipe.ingredients.length > 0 ? 'Edit Recipe BOM' : '+ Map Recipe Ingredients'}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: MOVEMENT AUDIT LEDGER ================= */}
      {activeTab === 'audit' && (
        <div
          style={{
            background: '#ffffff',
            padding: '20px',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          {/* Header & Filter */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                Stock Movement & KOT Consumption Ledger
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                Real-time audit log of automated KOT recipe deductions, vendor deliveries, and manual adjustments.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              {(['ALL', 'IN', 'OUT', 'ADJUST'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAuditMovementFilter(mode)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: auditMovementFilter === mode ? '#0f172a' : '#cbd5e1',
                    background: auditMovementFilter === mode ? '#0f172a' : '#ffffff',
                    color: auditMovementFilter === mode ? '#ffffff' : '#475569',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {mode === 'ALL' ? 'All Movements' : mode === 'IN' ? '+ Restock IN' : mode === 'OUT' ? '- Usage OUT' : 'Adjustments'}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '12px' }}>
                  <th style={{ padding: '10px 8px' }}>Timestamp</th>
                  <th style={{ padding: '10px 8px' }}>Ingredient</th>
                  <th style={{ padding: '10px 8px' }}>Type</th>
                  <th style={{ padding: '10px 8px' }}>Qty</th>
                  <th style={{ padding: '10px 8px' }}>Balance (Before → After)</th>
                  <th style={{ padding: '10px 8px' }}>Reason / Ticket Details</th>
                  <th style={{ padding: '10px 8px' }}>Logged By</th>
                </tr>
              </thead>
              <tbody>
                {history
                  .filter((h) => (auditMovementFilter === 'ALL' ? true : h.movement === auditMovementFilter))
                  .slice(0, 100)
                  .map((row) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 8px', color: '#64748b', whiteSpace: 'nowrap' }}>{row.dateTime}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#0f172a' }}>{row.ingredient}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 800,
                            background:
                              row.movement === 'IN' ? '#dcfce7' : row.movement === 'OUT' ? '#fee2e2' : '#fef3c7',
                            color:
                              row.movement === 'IN' ? '#15803d' : row.movement === 'OUT' ? '#b91c1c' : '#b45309',
                          }}
                        >
                          {row.movement === 'IN' ? '+ INTAKE' : row.movement === 'OUT' ? '- USAGE' : 'ADJUST'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', fontWeight: 800 }}>
                        {row.quantity} {row.unit}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#64748b' }}>
                        {row.before} → {row.after} {row.unit}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#334155' }}>{row.notes}</td>
                      <td style={{ padding: '10px 8px', color: '#64748b', fontSize: '12px' }}>{row.performedBy}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: LOW STOCK & AUTO-INDENT PO ================= */}
      {activeTab === 'indent' && (
        <div
          style={{
            background: '#ffffff',
            padding: '20px',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', letterSpacing: '0.5px' }}>
                AUTOMATED PROCUREMENT ENGINE
              </span>
              <h3 style={{ margin: '2px 0', fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                Vendor Purchase Order Indent ({autoPO.poNumber})
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                Supplier: <strong>{autoPO.vendorName}</strong> · Auto-calculated reorder quantities based on min safety thresholds.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Total Estimated Cost</span>
                <strong style={{ display: 'block', fontSize: '18px', color: '#0f172a' }}>
                  ₹{autoPO.totalEstimatedCost.toLocaleString('en-IN')}
                </strong>
              </div>

              <button
                type="button"
                data-testid="receive-po-btn"
                onClick={handleReceiveAutoPO}
                disabled={autoPO.items.length === 0}
                style={{
                  background: autoPO.items.length === 0 ? '#cbd5e1' : '#059669',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: autoPO.items.length === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(5, 150, 105, 0.2)',
                }}
              >
                <CheckCircle size={16} />
                Receive Goods & Restock All
              </button>
            </div>
          </div>

          {/* Table */}
          {autoPO.items.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              <CheckCircle size={36} style={{ margin: '0 auto 10px', color: '#16a34a' }} />
              <h4 style={{ margin: '0 0 4px', fontSize: '16px', color: '#0f172a' }}>All Inventory Stock Healthy!</h4>
              <p style={{ margin: 0, fontSize: '13px' }}>
                Every raw material is currently at or above its minimum safety buffer. No purchase order required right now.
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '12px' }}>
                    <th style={{ padding: '10px 8px' }}>Ingredient</th>
                    <th style={{ padding: '10px 8px' }}>Current Stock</th>
                    <th style={{ padding: '10px 8px' }}>Safety Min</th>
                    <th style={{ padding: '10px 8px' }}>Recommended Reorder</th>
                    <th style={{ padding: '10px 8px' }}>Unit Cost</th>
                    <th style={{ padding: '10px 8px', textAlign: 'right' }}>Line Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {autoPO.items.map((item) => (
                    <tr key={item.ingredientId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 8px' }}>
                        <strong style={{ color: '#0f172a' }}>{item.name}</strong>
                      </td>
                      <td style={{ padding: '10px 8px', color: '#dc2626', fontWeight: 700 }}>
                        {item.currentStock} {item.unit}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#64748b' }}>
                        {item.minStock} {item.unit}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#059669', fontWeight: 800 }}>
                        + {item.reorderQty} {item.unit}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#64748b' }}>
                        ₹{item.unitCost} / {item.unit}
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 800, color: '#0f172a' }}>
                        ₹{item.lineTotal.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 5: CENTRAL COMMISSARY & REQUISITIONS ================= */}
      {activeTab === 'commissary' && (
        <div
          style={{
            background: '#ffffff',
            padding: '20px',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#4338ca', letterSpacing: '0.5px' }}>
                CENTRAL COMMISSARY & INTER-OUTLET INDENTS
              </span>
              <h3 style={{ margin: '2px 0', fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                Franchise Stock Requisitions
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                Central kitchen raw material dispatch ledger, branch outlet replenishment, and receipt tracking.
              </p>
            </div>

            <button
              type="button"
              data-testid="open-new-req-modal-btn"
              onClick={() => setShowNewReqModal(true)}
              style={{
                background: '#4338ca',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '9px 18px',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 4px rgba(67, 56, 202, 0.25)',
              }}
            >
              <Send size={15} />
              + Raise Outlet Stock Indent
            </button>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '12px' }}>
                  <th style={{ padding: '10px 8px' }}>Req Number</th>
                  <th style={{ padding: '10px 8px' }}>Requesting Outlet</th>
                  <th style={{ padding: '10px 8px' }}>Requested Items</th>
                  <th style={{ padding: '10px 8px' }}>Created Date</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {commissaryReqs.map((req) => (
                  <tr key={req.id} data-testid={`commissary-req-row-${req.id}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 8px' }}>
                      <strong style={{ color: '#0f172a' }}>#{req.reqNumber}</strong>
                    </td>
                    <td style={{ padding: '10px 8px', color: '#334155', fontWeight: 600 }}>
                      {req.outletName}
                      <span style={{ display: 'block', fontSize: '11px', color: '#64748b' }}>By {req.requestedBy}</span>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {req.items.map((it, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: '#f1f5f9',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              color: '#334155',
                              fontWeight: 600,
                            }}
                          >
                            {it.requestedQty} {it.unit} {it.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '10px 8px', color: '#64748b', whiteSpace: 'nowrap' }}>
                      {req.createdAt}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 800,
                          background:
                            req.status === 'RECEIVED'
                              ? '#dcfce7'
                              : req.status === 'DISPATCHED'
                              ? '#e0e7ff'
                              : req.status === 'APPROVED'
                              ? '#fef3c7'
                              : '#f1f5f9',
                          color:
                            req.status === 'RECEIVED'
                              ? '#15803d'
                              : req.status === 'DISPATCHED'
                              ? '#4338ca'
                              : req.status === 'APPROVED'
                              ? '#b45309'
                              : '#475569',
                        }}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                      {req.status === 'PENDING' && (
                        <button
                          type="button"
                          data-testid={`approve-req-btn-${req.id}`}
                          onClick={() => handleUpdateReqStatus(req.id, 'APPROVED')}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#d97706',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          Approve Indent
                        </button>
                      )}

                      {req.status === 'APPROVED' && (
                        <button
                          type="button"
                          data-testid={`dispatch-req-btn-${req.id}`}
                          onClick={() => handleUpdateReqStatus(req.id, 'DISPATCHED')}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#4338ca',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          Dispatch from Commissary
                        </button>
                      )}

                      {req.status === 'DISPATCHED' && (
                        <button
                          type="button"
                          data-testid={`receive-req-btn-${req.id}`}
                          onClick={() => handleUpdateReqStatus(req.id, 'RECEIVED')}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#15803d',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          ✓ Confirm Inward Receipt & Restock
                        </button>
                      )}

                      {req.status === 'RECEIVED' && (
                        <span style={{ fontSize: '11px', color: '#15803d', fontWeight: 800 }}>
                          ✓ Inward Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* 1. ADD ITEM MODAL */}
      {showAddModal && (
        <div
          data-testid="add-ingredient-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                Add New Raw Material
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Raw Material Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kasuri Methi"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Category
                  </label>
                  <select
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Dairy">Dairy</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Grains">Grains</option>
                    <option value="Spices">Spices</option>
                    <option value="Meat">Meat</option>
                    <option value="Oils">Oils</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Unit
                  </label>
                  <select
                    value={addUnit}
                    onChange={(e) => setAddUnit(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="kg">kg (Kilograms)</option>
                    <option value="g">g (Grams)</option>
                    <option value="L">L (Liters)</option>
                    <option value="ml">ml (Milliliters)</option>
                    <option value="units">units (Pieces)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="10.0"
                    value={addAvailable}
                    onChange={(e) => setAddAvailable(e.target.value)}
                    required
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Min Alert Threshold
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="3.0"
                    value={addMinStock}
                    onChange={(e) => setAddMinStock(e.target.value)}
                    required
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Unit Cost (₹)
                </label>
                <input
                  type="number"
                  step="1"
                  placeholder="150"
                  value={addCost}
                  onChange={(e) => setAddCost(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#e52432', color: '#ffffff', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
                >
                  Save Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT ITEM MODAL */}
      {editingItem && (
        <div
          data-testid="edit-ingredient-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                Edit Ingredient: {editingItem.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Dairy">Dairy</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Grains">Grains</option>
                    <option value="Spices">Spices</option>
                    <option value="Meat">Meat</option>
                    <option value="Oils">Oils</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Unit
                  </label>
                  <select
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="L">L</option>
                    <option value="ml">ml</option>
                    <option value="units">units</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Current Stock
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editAvailable}
                    onChange={(e) => setEditAvailable(e.target.value)}
                    required
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Min Alert Threshold
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editMinStock}
                    onChange={(e) => setEditMinStock(e.target.value)}
                    required
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Unit Cost (₹)
                </label>
                <input
                  type="number"
                  step="1"
                  value={editCost}
                  onChange={(e) => setEditCost(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
                >
                  Update Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. QUICK ADJUSTMENT MODAL */}
      {adjustItem && (
        <div
          data-testid="adjust-stock-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '440px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: adjustType === 'IN' ? '#059669' : '#dc2626',
                    letterSpacing: '0.5px',
                  }}
                >
                  {adjustType === 'IN' ? '+ STOCK INTAKE / RESTOCK' : '- LOG SPOILAGE / WASTAGE'}
                </span>
                <h3 style={{ margin: '2px 0 0', fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                  {adjustItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdjustItem(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px', fontSize: '13px' }}>
              <span style={{ color: '#64748b' }}>Current Stock: </span>
              <strong style={{ color: '#0f172a' }}>
                {adjustItem.available} {adjustItem.unit}
              </strong>
            </div>

            <form onSubmit={handleQuickAdjustSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  {adjustType === 'IN' ? 'Quantity Received' : 'Quantity Consumed'} ({adjustItem.unit})
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontWeight: 700 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Reason / Notes
                </label>
                <input
                  type="text"
                  placeholder={adjustType === 'IN' ? 'e.g. Vendor delivery' : 'e.g. Spilled in prep'}
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setAdjustItem(null)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: adjustType === 'IN' ? '#059669' : '#dc2626',
                    color: '#ffffff',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  Confirm {adjustType === 'IN' ? 'Intake' : 'Deduction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. DELETE MODAL */}
      {deleteConfirmItem && (
        <div
          data-testid="delete-ingredient-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '420px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <div style={{ background: '#fee2e2', color: '#dc2626', padding: '8px', borderRadius: '8px' }}>
                <Trash2 size={20} />
              </div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                Delete {deleteConfirmItem.name}?
              </h3>
            </div>

            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: '0 0 16px' }}>
              Are you sure you want to delete <strong>{deleteConfirmItem.name}</strong>? This will remove it from the pantry and food cost calculations.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setDeleteConfirmItem(null)}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '13px' }}
              >
                Keep Item
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#dc2626', color: '#ffffff', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. RECIPE BOM CONFIGURATION MODAL */}
      {editingRecipe && (
        <div
          data-testid="recipe-bom-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '620px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#e52432', letterSpacing: '0.5px' }}>
                  PETPOOJA BILL OF MATERIALS (BOM) STUDIO
                </span>
                <h3 style={{ margin: '2px 0 0', fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  {editingRecipe.menuItem.name}
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Selling Price: <strong>₹{editingRecipe.menuItem.price}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecipe(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Live Cost Meter */}
            {(() => {
              const analysis = calculateRecipeFoodCost(
                editingRecipe.recipe,
                ingredients,
                editingRecipe.menuItem.price
              );
              return (
                <div
                  style={{
                    background: '#f8fafc',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Theoretical Food Cost</span>
                    <strong style={{ display: 'block', fontSize: '18px', color: '#0f172a' }}>
                      ₹{analysis.foodCost}
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Food Cost Ratio</span>
                    <strong
                      style={{
                        display: 'block',
                        fontSize: '18px',
                        color: analysis.costPercentage <= 35 ? '#16a34a' : '#d97706',
                      }}
                    >
                      {analysis.costPercentage}%
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Gross Margin</span>
                    <strong style={{ display: 'block', fontSize: '18px', color: '#16a34a' }}>
                      ₹{analysis.grossProfit} ({analysis.grossMarginPercentage}%)
                    </strong>
                  </div>
                </div>
              );
            })()}

            {/* Current Ingredients Table */}
            <div style={{ marginBottom: '18px' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                Recipe Ingredients per Single Portion:
              </h4>

              {editingRecipe.recipe.ingredients.length === 0 ? (
                <p style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>
                  No raw materials added yet. Add raw materials below.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {editingRecipe.recipe.ingredients.map((ing) => {
                    const raw = ingredients.find((i) => i.id === ing.ingredientId);
                    const lineCost = raw ? Math.round(raw.costPerUnit * ing.quantity * 10) / 10 : 0;
                    return (
                      <div
                        key={ing.ingredientId}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 12px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '13px', color: '#0f172a' }}>{ing.ingredientName}</strong>
                          <span style={{ display: 'block', fontSize: '11px', color: '#64748b' }}>
                            {ing.quantity} {ing.unit} · ₹{lineCost} cost
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredientFromRecipe(ing.ingredientId)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#dc2626',
                            cursor: 'pointer',
                            padding: '4px',
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add New Raw Material Line */}
            <div
              style={{
                background: '#f1f5f9',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '18px',
              }}
            >
              <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                + Add Ingredient to Recipe
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '8px' }}>
                <select
                  value={newIngredientId}
                  onChange={(e) => setNewIngredientId(e.target.value)}
                  style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="">Select Raw Ingredient...</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} ({ing.unit}) · ₹{ing.costPerUnit}/{ing.unit}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Portion Qty"
                  value={newIngredientQty}
                  onChange={(e) => setNewIngredientQty(e.target.value)}
                  style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />

                <button
                  type="button"
                  onClick={handleAddIngredientToRecipe}
                  disabled={!newIngredientId}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '6px',
                    border: 'none',
                    background: newIngredientId ? '#0f172a' : '#cbd5e1',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: newIngredientId ? 'pointer' : 'not-allowed',
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            {/* Preparation Notes */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Chef Preparation Notes
              </label>
              <textarea
                rows={2}
                value={editingRecipe.recipe.instructions || ''}
                onChange={(e) =>
                  setEditingRecipe({
                    ...editingRecipe,
                    recipe: { ...editingRecipe.recipe, instructions: e.target.value },
                  })
                }
                placeholder="e.g. Saute spices, fold cream at final 2 minutes..."
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setEditingRecipe(null)}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '13px' }}
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="save-recipe-bom-btn"
                onClick={handleSaveRecipeBOM}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#e52432',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                Save Recipe BOM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. CREATE COMMISSARY REQUISITION MODAL */}
      {showNewReqModal && (
        <div
          data-testid="new-req-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Truck size={20} color="#4338ca" />
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                  Raise Central Kitchen Stock Indent
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewReqModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRequisitionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Destination Branch Outlet
                </label>
                <select
                  value={reqOutletName}
                  onChange={(e) => setReqOutletName(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Pune FC Road Outlet">Pune FC Road Flagship</option>
                  <option value="Swargate Express Outlet">Swargate Express</option>
                  <option value="Viman Nagar Tech Park Outlet">Viman Nagar Tech Park</option>
                  <option value="Mumbai Main Outlet">Mumbai Main Outlet</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Required Raw Material
                </label>
                <select
                  value={reqRawId}
                  onChange={(e) => setReqRawId(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} ({ing.unit}) · Current Outlet Stock: {ing.available} {ing.unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Requested Quantity
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={reqQty}
                  onChange={(e) => setReqQty(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowNewReqModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="submit-new-req-btn"
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#4338ca',
                    color: '#ffffff',
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  Submit Indent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
