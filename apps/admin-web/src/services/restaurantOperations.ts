import { getActiveRestaurant, getManagedRestaurants, saveManagedRestaurants } from '../config/restaurants';

export type TableStatus = 'Available' | 'Occupied' | 'Billing';
export type KOTStation = 'KITCHEN' | 'BAR' | 'TANDOOR' | 'DESSERT';

export interface ItemVariant {
  id: string;
  name: string;
  price: number;
  isAvailable?: boolean;
}

export interface ItemModifierOption {
  id: string;
  name: string;
  additionalPrice: number;
  isAvailable?: boolean;
}

export interface ItemModifierGroup {
  id: string;
  title: string;
  minSelection: number;
  maxSelection: number;
  options: ItemModifierOption[];
}

export interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number;
  qty: number;
  notes?: string;
  station?: KOTStation;
  selectedVariant?: ItemVariant;
  selectedModifiers?: ItemModifierOption[];
}

export interface TableState {
  id: string;
  name: string;
  floor: 'Ground Floor' | 'Family Hall' | 'Terrace Garden' | 'Sea Lounge' | 'Grand Courtyard' | 'Main Hall';
  seats: number;
  status: TableStatus;
  occupiedSinceMinutes?: number;
  currentCovers?: number;
  activeCart?: CartItem[];
  orderNotes?: string;
  orderNumber?: string;
  lastTicketNumber?: string;
  billRequestedAt?: string;
  restaurantName?: string;
  branchName?: string;
  mergedWithTableId?: string;
  mergedChildTableIds?: string[];
}

export type TicketStatus = 'NEW' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

export interface KitchenTicketItem {
  id: string;
  quantity: number;
  name?: string;
  notes?: string | null;
  station?: KOTStation;
  selectedVariant?: ItemVariant;
  selectedModifiers?: ItemModifierOption[];
  menuItem?: {
    id: string;
    name: string;
    station?: KOTStation;
  };
  orderItem?: {
    id: string;
    quantity: number;
    notes?: string | null;
    station?: KOTStation;
    menuItem?: {
      id: string;
      name: string;
    };
  };
}

export interface KitchenTicket {
  id: string;
  ticketNumber: string;
  restaurantId: string;
  restaurantName?: string;
  branchId: string;
  branchName?: string;
  status: TicketStatus;
  createdAt: string;
  startedAt?: string | null;
  readyAt?: string | null;
  servedAt?: string | null;
  cancelledAt?: string | null;
  stations?: KOTStation[];
  order: {
    id: string;
    orderNumber: string;
    type: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
    diningTable?: {
      id: string;
      tableNumber: string;
      section?: string | null;
    } | null;
    table?: {
      id: string;
      tableNumber: string;
      section?: string | null;
    } | null;
  };
  branch?: {
    id: string;
    name: string;
  } | null;
  ticketItems?: KitchenTicketItem[];
  items?: KitchenTicketItem[];
}

export interface BillItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  notes?: string;
  station?: KOTStation;
  selectedVariant?: ItemVariant;
  selectedModifiers?: ItemModifierOption[];
}

export interface ActiveBill {
  id: string;
  orderNumber: string;
  table: string;
  customerName: string;
  waiter: string;
  items: BillItem[];
  paymentStatus: 'UNPAID' | 'PAID';
  paymentMethod?: 'CASH' | 'UPI' | 'CARD' | 'SPLIT';
  time: string;
  covers?: number;
  notes?: string;
  subtotal?: number;
  tax?: number;
  discountPercent?: number;
  discountAmount?: number;
  grandTotal?: number;
  settledAt?: string;
  restaurantName?: string;
  branchName?: string;
  parentBillId?: string;
  splitIndex?: number;
  splitCount?: number;
}

export interface SettledInvoice {
  id: string;
  billId: string;
  orderNumber: string;
  table: string;
  customerName: string;
  waiter: string;
  items: Array<{ id: string; name: string; price: number; qty: number; lineTotal: number }>;
  itemsCount: number;
  covers: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
  paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'SPLIT';
  settledAt: string;
  cashierName: string;
  restaurantName?: string;
  branchName?: string;
}

function cleanRestKey(name?: string): string {
  const rest = name || getActiveRestaurant()?.name || 'Sai Hotel';
  return rest.toLowerCase().replace(/[^a-z0-9]/g, '_');
}

// Generate clean dining tables for a given restaurant brand
function generateInitialTables(restaurantName: string): TableState[] {
  const brand = restaurantName || 'RestaurantOS Demo Kitchen';
  return [
    { id: 'D-01', name: 'Table D-01', floor: 'Ground Floor', seats: 2, status: 'Available', restaurantName: brand },
    { id: 'D-02', name: 'Table D-02', floor: 'Ground Floor', seats: 4, status: 'Available', restaurantName: brand },
    { id: 'D-03', name: 'Table D-03', floor: 'Ground Floor', seats: 4, status: 'Available', restaurantName: brand },
    { id: 'D-04', name: 'Table D-04', floor: 'Ground Floor', seats: 6, status: 'Available', restaurantName: brand },
    { id: 'D-05', name: 'Table D-05', floor: 'Family Hall', seats: 4, status: 'Available', restaurantName: brand },
    { id: 'D-06', name: 'Table D-06', floor: 'Family Hall', seats: 6, status: 'Available', restaurantName: brand },
    { id: 'D-07', name: 'Table D-07', floor: 'Terrace Garden', seats: 4, status: 'Available', restaurantName: brand },
    { id: 'D-08', name: 'Table D-08', floor: 'Terrace Garden', seats: 8, status: 'Available', restaurantName: brand },
    { id: 'T-05', name: 'Table T-05 (Demo Showcase)', floor: 'Family Hall', seats: 4, status: 'Available', restaurantName: brand },
  ];
}

// 100% Real Operational Data: No fake/demo tickets, bills, or invoices
function generateInitialTickets(_restaurantName: string): KitchenTicket[] {
  return [];
}

function generateInitialBills(_restaurantName: string): ActiveBill[] {
  return [];
}

function generateInitialInvoices(_restaurantName: string): SettledInvoice[] {
  return [];
}

function broadcastEvent(eventName: string, detail?: unknown) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName, { detail }));
  }
}

// Global sanitizer: completely wipes lingering mock/paste records and restricts environment to single demo hotel (Sai Hotel)
export function sanitizeOperationalStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    // 1. Purge legacy demo keys and obsolete brand stores
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) {
        const lower = k.toLowerCase();
        // Remove any old brands
        if (lower.includes('spice') || lower.includes('royal') || lower.includes('green') || lower.includes('food_junction')) {
          keysToRemove.push(k);
        }
        if (
          k === 'ebiz_dining_tables_v1' ||
          k === 'ebiz_kitchen_tickets_v1' ||
          k === 'ebiz_active_bills_v1' ||
          k === 'ebiz_settled_invoices_v1'
        ) {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));

    // 2. Enforce single demo hotel: Sai Hotel
    localStorage.setItem(
      'ebiz_managed_restaurants',
      JSON.stringify([
        {
          id: '1',
          name: 'Sai Hotel',
          city: 'Pune',
          branches: 3,
          plan: 'Enterprise',
          status: 'Active',
          revenue: 275000,
          contact: '+91 98220 12345',
          email: 'owner@saihotel.test',
          ownerEmail: 'owner@saihotel.test',
        },
      ])
    );
    localStorage.setItem('ebiz_active_restaurant', 'Sai Hotel');

    // 3. Clean operational stores for Sai Hotel
    const keysToProcess: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) keysToProcess.push(k);
    }

    const demoNames = ['rahul verma', 'sneha deshmukh', 'corporate table'];
    const demoOrders = ['ord-roy-101', 'ord-sai-102', 'ord-sai-099', 'bill-101', 'bill-102', 'bill-099'];

    keysToProcess.forEach((key) => {
      // Clean bills
      if (key.startsWith('ebiz_bills_')) {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const clean = parsed.filter((b: ActiveBill) => {
                const cname = (b.customerName || '').toLowerCase();
                const onum = (b.orderNumber || '').toLowerCase();
                const bid = (b.id || '').toLowerCase();
                const isDemo =
                  demoNames.some((d) => cname.includes(d)) ||
                  demoOrders.some((d) => onum.includes(d) || bid.includes(d));
                return !isDemo;
              });
              localStorage.setItem(key, JSON.stringify(clean));
            }
          } catch {
            localStorage.removeItem(key);
          }
        }
      }

      // Clean tickets
      if (key.startsWith('ebiz_kitchen_tickets_')) {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const clean = parsed.filter((t: KitchenTicket) => {
                const tid = (t.id || '').toLowerCase();
                const tnum = (t.ticketNumber || '').toLowerCase();
                const isDemo =
                  tid.startsWith('kot-seed') ||
                  tnum === 'kot-1041' ||
                  tnum === 'kot-1040' ||
                  tnum === 'kot-1039' ||
                  tnum === 'kot-1038';
                return !isDemo;
              });
              localStorage.setItem(key, JSON.stringify(clean));
            }
          } catch {
            localStorage.removeItem(key);
          }
        }
      }

      // Clean tables
      if (key.startsWith('ebiz_tables_')) {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              // Ensure all 11 Sai Hotel tables exist and are clean Available
              const clean = parsed.map((t: TableState) => {
                if (
                  t.occupiedSinceMinutes === 48 ||
                  t.occupiedSinceMinutes === 24 ||
                  t.occupiedSinceMinutes === 58 ||
                  !t.orderNumber
                ) {
                  return {
                    ...t,
                    status: 'Available' as TableStatus,
                    occupiedSinceMinutes: 0,
                    currentCovers: 0,
                    activeCart: [],
                    orderNotes: undefined,
                    orderNumber: undefined,
                    lastTicketNumber: undefined,
                    billRequestedAt: undefined,
                  };
                }
                return t;
              });
              localStorage.setItem(key, JSON.stringify(clean));
            }
          } catch {
            localStorage.removeItem(key);
          }
        }
      }
    });
  } catch (err) {
    console.warn('Storage sanitization completed with minor notice:', err);
  }
}

// Auto-run sanitization on module import so all pages are instantly cleaned
if (typeof window !== 'undefined') {
  sanitizeOperationalStorage();
}

// ======================== DINING TABLES ========================

export function getDiningTables(restaurantName?: string): TableState[] {
  if (typeof window === 'undefined') return generateInitialTables(restaurantName || 'Sai Hotel');
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_tables_${cleanRestKey(targetRest)}`;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = generateInitialTables(targetRest);
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return generateInitialTables(targetRest);
  }
}

export function saveDiningTables(tables: TableState[], restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_tables_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(tables));
    broadcastEvent('ebiz_tables_updated', { restaurantName: targetRest, tables });
  } catch (e) {
    console.error('Failed to save dining tables', e);
  }
}

export function updateTableStatus(
  tableId: string,
  status: TableStatus,
  extra: Partial<TableState> = {},
  restaurantName?: string
): TableState[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const tables = getDiningTables(targetRest);
  const updated = tables.map((t) => {
    if (t.id === tableId || t.name === tableId) {
      return {
        ...t,
        status,
        restaurantName: targetRest,
        ...extra,
      };
    }
    return t;
  });
  saveDiningTables(updated, targetRest);
  return updated;
}

export function vacateAndClearTable(tableIdentifier: string, restaurantName?: string): TableState[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const tables = getDiningTables(targetRest);
  const normalize = (s: string) => s.toLowerCase().replace(/^(table|tbl)\s*/i, '').replace(/[^a-z0-9-]/g, '').trim();
  const cleanId = normalize(tableIdentifier);

  const targetTable = tables.find(
    (t) =>
      cleanId === normalize(t.id) ||
      cleanId === normalize(t.name) ||
      t.id.toLowerCase() === tableIdentifier.toLowerCase() ||
      t.name.toLowerCase() === tableIdentifier.toLowerCase()
  );
  const childTableIds = targetTable?.mergedChildTableIds || [];

  const updated = tables.map((t) => {
    const isTarget =
      cleanId === normalize(t.id) ||
      cleanId === normalize(t.name) ||
      t.id.toLowerCase() === tableIdentifier.toLowerCase() ||
      t.name.toLowerCase() === tableIdentifier.toLowerCase() ||
      childTableIds.some((cid) => normalize(cid) === normalize(t.id));

    if (isTarget) {
      return {
        ...t,
        status: 'Available' as TableStatus,
        occupiedSinceMinutes: 0,
        currentCovers: 0,
        activeCart: [],
        orderNotes: undefined,
        orderNumber: undefined,
        lastTicketNumber: undefined,
        billRequestedAt: undefined,
        restaurantName: targetRest,
        mergedWithTableId: undefined,
        mergedChildTableIds: undefined,
      };
    }
    return t;
  });
  saveDiningTables(updated, targetRest);
  return updated;
}

export function mergeDiningTables(params: {
  restaurantName: string;
  primaryTableId: string;
  secondaryTableIds: string[];
}): TableState[] {
  const { restaurantName, primaryTableId, secondaryTableIds } = params;
  const tables = getDiningTables(restaurantName);
  const normalize = (s: string) => s.toLowerCase().replace(/^(table|tbl)\s*/i, '').replace(/[^a-z0-9-]/g, '').trim();
  const cleanPrimary = normalize(primaryTableId);
  const cleanSecondaries = secondaryTableIds.map((s) => normalize(s));

  const primaryTable = tables.find((t) => normalize(t.id) === cleanPrimary || normalize(t.name) === cleanPrimary);
  if (!primaryTable) return tables;

  let combinedCart: CartItem[] = [...(primaryTable.activeCart || [])];
  let combinedCovers = primaryTable.currentCovers || 2;

  secondaryTableIds.forEach((secId) => {
    const secTable = tables.find((t) => normalize(t.id) === normalize(secId) || normalize(t.name) === normalize(secId));
    if (secTable) {
      if (secTable.activeCart && secTable.activeCart.length > 0) {
        combinedCart = [...combinedCart, ...secTable.activeCart];
      }
      if (secTable.currentCovers) {
        combinedCovers += secTable.currentCovers;
      }
    }
  });

  const updated = tables.map((t) => {
    const normId = normalize(t.id);
    if (normId === cleanPrimary) {
      return {
        ...t,
        status: 'Occupied' as TableStatus,
        activeCart: combinedCart,
        currentCovers: combinedCovers,
        mergedChildTableIds: secondaryTableIds,
        mergedWithTableId: undefined,
      };
    }
    if (cleanSecondaries.includes(normId)) {
      return {
        ...t,
        status: 'Occupied' as TableStatus,
        activeCart: [],
        currentCovers: 0,
        mergedWithTableId: primaryTable.id,
        mergedChildTableIds: undefined,
      };
    }
    return t;
  });

  saveDiningTables(updated, restaurantName);
  return updated;
}

export function unmergeDiningTable(params: {
  restaurantName: string;
  primaryTableId: string;
}): TableState[] {
  const { restaurantName, primaryTableId } = params;
  const tables = getDiningTables(restaurantName);
  const normalize = (s: string) => s.toLowerCase().replace(/^(table|tbl)\s*/i, '').replace(/[^a-z0-9-]/g, '').trim();
  const cleanPrimary = normalize(primaryTableId);
  const primary = tables.find((t) => normalize(t.id) === cleanPrimary);
  const childIds = (primary?.mergedChildTableIds || []).map(normalize);

  const updated = tables.map((t) => {
    const normId = normalize(t.id);
    if (normId === cleanPrimary) {
      return {
        ...t,
        mergedChildTableIds: undefined,
      };
    }
    if (childIds.includes(normId) || (primary && t.mergedWithTableId === primary.id)) {
      return {
        ...t,
        status: 'Available' as TableStatus,
        activeCart: [],
        currentCovers: 0,
        mergedWithTableId: undefined,
      };
    }
    return t;
  });

  saveDiningTables(updated, restaurantName);
  return updated;
}

export function transferDiningTable(params: {
  restaurantName: string;
  sourceTableId: string;
  targetTableId: string;
}): TableState[] {
  const { restaurantName, sourceTableId, targetTableId } = params;
  const tables = getDiningTables(restaurantName);
  const normalize = (s: string) => s.toLowerCase().replace(/^(table|tbl)\s*/i, '').replace(/[^a-z0-9-]/g, '').trim();
  const cleanSource = normalize(sourceTableId);
  const cleanTarget = normalize(targetTableId);

  const sourceTable = tables.find((t) => normalize(t.id) === cleanSource);
  if (!sourceTable) return tables;

  const updated = tables.map((t) => {
    const normId = normalize(t.id);
    if (normId === cleanTarget) {
      return {
        ...t,
        status: sourceTable.status,
        occupiedSinceMinutes: sourceTable.occupiedSinceMinutes || 1,
        currentCovers: sourceTable.currentCovers || 2,
        activeCart: sourceTable.activeCart || [],
        orderNotes: sourceTable.orderNotes,
        orderNumber: sourceTable.orderNumber,
        lastTicketNumber: sourceTable.lastTicketNumber,
        billRequestedAt: sourceTable.billRequestedAt,
      };
    }
    if (normId === cleanSource) {
      return {
        ...t,
        status: 'Available' as TableStatus,
        occupiedSinceMinutes: 0,
        currentCovers: 0,
        activeCart: [],
        orderNotes: undefined,
        orderNumber: undefined,
        lastTicketNumber: undefined,
        billRequestedAt: undefined,
      };
    }
    return t;
  });

  saveDiningTables(updated, restaurantName);
  return updated;
}

export function setTableStatusOverride(
  tableId: string,
  status: TableStatus,
  restaurantName?: string
): TableState[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const tables = getDiningTables(targetRest);
  const normalize = (s: string) => s.toLowerCase().replace(/^(table|tbl)\s*/i, '').replace(/[^a-z0-9-]/g, '').trim();
  const cleanId = normalize(tableId);

  const updated = tables.map((t) => {
    if (cleanId === normalize(t.id) || cleanId === normalize(t.name)) {
      return {
        ...t,
        status,
        restaurantName: targetRest,
        ...(status === 'Available'
          ? {
            occupiedSinceMinutes: 0,
            currentCovers: 0,
            activeCart: [],
            orderNotes: undefined,
            orderNumber: undefined,
            lastTicketNumber: undefined,
            billRequestedAt: undefined,
          }
          : status === 'Occupied'
            ? {
              occupiedSinceMinutes: t.occupiedSinceMinutes || 5,
              currentCovers: t.currentCovers || 2,
            }
            : {}),
      };
    }
    return t;
  });
  saveDiningTables(updated, targetRest);
  return updated;
}

export function resetAllTablesToAvailable(restaurantName?: string): TableState[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const tables = getDiningTables(targetRest);
  const updated = tables.map((t) => ({
    ...t,
    status: 'Available' as TableStatus,
    occupiedSinceMinutes: 0,
    currentCovers: 0,
    activeCart: [],
    orderNotes: undefined,
    orderNumber: undefined,
    lastTicketNumber: undefined,
    billRequestedAt: undefined,
    restaurantName: targetRest,
  }));
  saveDiningTables(updated, targetRest);
  return updated;
}

// ======================== KITCHEN TICKETS ========================

export function getKitchenTickets(restaurantName?: string): KitchenTicket[] {
  if (typeof window === 'undefined') return generateInitialTickets(restaurantName || 'Sai Hotel');
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_kitchen_tickets_${cleanRestKey(targetRest)}`;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = generateInitialTickets(targetRest);
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return generateInitialTickets(targetRest);
  }
}

export function saveKitchenTickets(tickets: KitchenTicket[], restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_kitchen_tickets_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(tickets));
    broadcastEvent('ebiz_kitchen_tickets_updated', { restaurantName: targetRest, tickets });
  } catch (e) {
    console.error('Failed to save kitchen tickets', e);
  }
}

export function fireKitchenKOT(params: {
  tableId: string;
  tableName?: string;
  items: CartItem[];
  notes?: string;
  covers?: number;
  waiterName?: string;
  restaurantName?: string;
}): { ticket: KitchenTicket; tables: TableState[] } {
  const targetRest = params.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const currentTickets = getKitchenTickets(targetRest);
  const ticketNumber = `KOT-${Math.floor(1040 + Math.random() * 8960)}`;
  const orderNumber = `ORD-${Math.floor(1040 + Math.random() * 8960)}`;
  const cleanTableId = params.tableId.replace(/^Table\s+/i, '').trim();
  const fullTableName = params.tableName || `Table ${cleanTableId}`;

  const stationsSet = new Set<KOTStation>();
  const formattedItems: KitchenTicketItem[] = params.items.map((item, idx) => {
    const itemStation: KOTStation = item.station || 'KITCHEN';
    stationsSet.add(itemStation);
    return {
      id: `ki-${Date.now()}-${idx}`,
      quantity: item.qty,
      name: item.name,
      notes: item.notes || params.notes || null,
      station: itemStation,
      selectedVariant: item.selectedVariant,
      selectedModifiers: item.selectedModifiers,
      menuItem: { id: item.id, name: item.name, station: itemStation },
      orderItem: {
        id: `oi-${Date.now()}-${idx}`,
        quantity: item.qty,
        notes: item.notes || null,
        station: itemStation,
        menuItem: { id: item.id, name: item.name },
      },
    };
  });

  const newTicket: KitchenTicket = {
    id: `kot-${Date.now()}`,
    ticketNumber,
    restaurantId: cleanRestKey(targetRest),
    restaurantName: targetRest,
    branchId: `b-${cleanRestKey(targetRest)}-1`,
    branchName: `${targetRest} Main`,
    status: 'NEW',
    createdAt: new Date().toISOString(),
    stations: Array.from(stationsSet),
    order: {
      id: `ord-${Date.now()}`,
      orderNumber,
      type: 'DINE_IN',
      diningTable: { id: cleanTableId, tableNumber: fullTableName, section: 'Dining Hall' },
      table: { id: cleanTableId, tableNumber: fullTableName, section: 'Dining Hall' },
    },
    branch: { id: `b-${cleanRestKey(targetRest)}-1`, name: `${targetRest} Main` },
    ticketItems: formattedItems,
    items: formattedItems,
  };

  const updatedTickets = [newTicket, ...currentTickets];
  saveKitchenTickets(updatedTickets, targetRest);

  const updatedTables = updateTableStatus(
    cleanTableId,
    'Occupied',
    {
      occupiedSinceMinutes: 1,
      currentCovers: params.covers || 2,
      activeCart: params.items,
      orderNotes: params.notes,
      orderNumber,
      lastTicketNumber: ticketNumber,
      restaurantName: targetRest,
    },
    targetRest
  );

  // Automatically decrement kitchen inventory stock on KOT dispatch
  decrementInventoryStock(params.items, targetRest);
  deductRecipeStockOnKOT({
    items: params.items,
    restaurantName: targetRest,
    ticketNumber,
    tableId: cleanTableId,
  });

  return { ticket: newTicket, tables: updatedTables };
}

export function updateKitchenTicketStatus(
  ticketId: string,
  newStatus: TicketStatus,
  restaurantName?: string
): KitchenTicket[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const tickets = getKitchenTickets(targetRest);
  const updated = tickets.map((t) => {
    if (t.id === ticketId || t.ticketNumber === ticketId) {
      const timestamp = new Date().toISOString();
      return {
        ...t,
        status: newStatus,
        startedAt: newStatus === 'PREPARING' && !t.startedAt ? timestamp : t.startedAt,
        readyAt: newStatus === 'READY' && !t.readyAt ? timestamp : t.readyAt,
        servedAt: newStatus === 'SERVED' && !t.servedAt ? timestamp : t.servedAt,
        cancelledAt: newStatus === 'CANCELLED' ? timestamp : t.cancelledAt,
      };
    }
    return t;
  });
  saveKitchenTickets(updated, targetRest);

  // Broadcast real-time food ready alert to floor waiters & captain station
  if (newStatus === 'READY' && typeof window !== 'undefined') {
    const readyTicket = updated.find((t) => t.id === ticketId || t.ticketNumber === ticketId);
    if (readyTicket) {
      const targetTable =
        readyTicket.order?.diningTable?.tableNumber ||
        readyTicket.order?.table?.tableNumber ||
        readyTicket.ticketNumber ||
        'Floor Table';
      window.dispatchEvent(
        new CustomEvent('ebiz_food_ready_event', {
          detail: {
            ticketNumber: readyTicket.ticketNumber || readyTicket.id,
            table: targetTable,
            restaurantName: targetRest,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        })
      );
    }
  }

  return updated;
}

// ======================== BILLING COUNTER ========================

export function getActiveBills(restaurantName?: string): ActiveBill[] {
  if (typeof window === 'undefined') return generateInitialBills(restaurantName || 'Sai Hotel');
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_bills_${cleanRestKey(targetRest)}`;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = generateInitialBills(targetRest);
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((b: ActiveBill) => b.paymentStatus !== 'PAID');
    }
    return [];
  } catch {
    return generateInitialBills(targetRest);
  }
}

export function saveActiveBills(bills: ActiveBill[], restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_bills_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(bills));
    broadcastEvent('ebiz_billing_updated', { restaurantName: targetRest, bills });
  } catch (e) {
    console.error('Failed to save active bills', e);
  }
}

export function requestBillFromWaiter(params: {
  tableId: string;
  tableName?: string;
  items: CartItem[];
  covers?: number;
  notes?: string;
  customerName?: string;
  waiterName?: string;
  restaurantName?: string;
}): { bill: ActiveBill; tables: TableState[] } {
  const targetRest = params.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const currentBills = getActiveBills(targetRest);
  const cleanTableId = params.tableId.replace(/^Table\s+/i, '').trim();
  const fullTableName = params.tableName || `Table ${cleanTableId}`;

  const billItems: BillItem[] = params.items.map((i, idx) => ({
    id: `bi-${Date.now()}-${idx}`,
    name: i.name,
    price: i.price,
    qty: i.qty,
    notes: i.notes,
    station: i.station,
    selectedVariant: i.selectedVariant,
    selectedModifiers: i.selectedModifiers,
  }));

  const subtotal = billItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + tax;

  const existingIndex = currentBills.findIndex(
    (b) => b.table.toLowerCase().includes(cleanTableId.toLowerCase()) && b.paymentStatus === 'UNPAID'
  );

  let targetBill: ActiveBill;

  if (existingIndex >= 0) {
    targetBill = {
      ...currentBills[existingIndex],
      items: billItems,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      covers: params.covers || currentBills[existingIndex].covers,
      subtotal,
      tax,
      grandTotal,
      restaurantName: targetRest,
    };
    currentBills[existingIndex] = targetBill;
  } else {
    targetBill = {
      id: `BILL-${Math.floor(100 + Math.random() * 900)}`,
      orderNumber: `#ORD-${Math.floor(1020 + Math.random() * 8980)}`,
      table: fullTableName,
      customerName: params.customerName || 'Dining Room Guest',
      waiter: params.waiterName || 'Floor Captain',
      items: billItems,
      paymentStatus: 'UNPAID',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      covers: params.covers || 2,
      subtotal,
      tax,
      grandTotal,
      notes: params.notes,
      restaurantName: targetRest,
    };
    currentBills.unshift(targetBill);
  }

  saveActiveBills(currentBills, targetRest);

  const updatedTables = updateTableStatus(
    cleanTableId,
    'Billing',
    {
      billRequestedAt: new Date().toISOString(),
      activeCart: params.items,
      restaurantName: targetRest,
    },
    targetRest
  );

  return { bill: targetBill, tables: updatedTables };
}

// ======================== SETTLED INVOICES & LEDGER ========================

export function getSettledInvoices(restaurantName?: string): SettledInvoice[] {
  if (typeof window === 'undefined') return generateInitialInvoices(restaurantName || 'Sai Hotel');
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_settled_invoices_${cleanRestKey(targetRest)}`;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = generateInitialInvoices(targetRest);
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return generateInitialInvoices(targetRest);
  }
}

export function saveSettledInvoices(invoices: SettledInvoice[], restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_settled_invoices_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(invoices));
    broadcastEvent('ebiz_settled_invoices_updated', { restaurantName: targetRest, invoices });
  } catch (e) {
    console.error('Failed to save settled invoices', e);
  }
}

export function settleBillAtCashier(params: {
  billId: string;
  paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'SPLIT';
  discountPercent?: number;
  cashierName?: string;
  restaurantName?: string;
}): { settledInvoice: SettledInvoice; activeBills: ActiveBill[]; tables: TableState[] } {
  const targetRest = params.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const currentBills = getActiveBills(targetRest);
  const bill = currentBills.find((b) => b.id === params.billId);

  if (!bill) {
    throw new Error(`Bill ${params.billId} not found in active bills for ${targetRest}`);
  }

  const subtotal = bill.items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountPercent = params.discountPercent || 0;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const taxableAmount = subtotal - discountAmount;
  const cgst = Math.round(taxableAmount * 0.025);
  const sgst = Math.round(taxableAmount * 0.025);
  const grandTotal = taxableAmount + cgst + sgst;

  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const invoiceId = `INV-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;

  const settledInvoice: SettledInvoice = {
    id: invoiceId,
    billId: bill.id,
    orderNumber: bill.orderNumber,
    table: bill.table,
    customerName: bill.customerName,
    waiter: bill.waiter,
    items: bill.items.map((i) => ({
      id: i.id,
      name: i.name,
      price: i.price,
      qty: i.qty,
      lineTotal: i.price * i.qty,
    })),
    itemsCount: bill.items.reduce((sum, i) => sum + i.qty, 0),
    covers: bill.covers || 2,
    subtotal,
    discountPercent,
    discountAmount,
    taxableAmount,
    cgst,
    sgst,
    grandTotal,
    paymentMethod: params.paymentMethod,
    settledAt: now.toISOString(),
    cashierName: params.cashierName || 'Cashier Counter Till',
    restaurantName: targetRest,
  };

  // Remove settled bill from active dining bills (transferred to permanent history ledger)
  const remainingActiveBills = currentBills.filter((b) => b.id !== params.billId);
  saveActiveBills(remainingActiveBills, targetRest);

  const currentInvoices = getSettledInvoices(targetRest);
  const updatedInvoices = [settledInvoice, ...currentInvoices.filter((inv) => inv.billId !== params.billId)];
  saveSettledInvoices(updatedInvoices, targetRest);

  const updatedTables = vacateAndClearTable(bill.table, targetRest);

  const tickets = getKitchenTickets(targetRest);
  const cleanTable = bill.table.replace(/^Table\s+/i, '').trim().toLowerCase();
  const updatedTickets = tickets.map((t) => {
    const ticketTable = t.order?.diningTable?.tableNumber || t.order?.table?.tableNumber || '';
    if (ticketTable.toLowerCase().includes(cleanTable) && t.status !== 'CANCELLED') {
      return {
        ...t,
        status: 'SERVED' as TicketStatus,
        servedAt: now.toISOString(),
      };
    }
    return t;
  });
  saveKitchenTickets(updatedTickets, targetRest);

  return { settledInvoice, activeBills: remainingActiveBills, tables: updatedTables };
}

export function splitBillEqually(params: {
  billId: string;
  splitCount: number;
  restaurantName?: string;
}): { originalBill: ActiveBill; splitBills: ActiveBill[] } {
  const targetRest = params.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const currentBills = getActiveBills(targetRest);
  const billIndex = currentBills.findIndex((b) => b.id === params.billId);
  if (billIndex === -1) {
    throw new Error(`Bill ${params.billId} not found`);
  }
  const originalBill = currentBills[billIndex];
  const count = Math.max(2, params.splitCount);
  const perShareSubtotal = Math.round((originalBill.subtotal || 0) / count);
  const perShareTax = Math.round((originalBill.tax || 0) / count);
  const perShareGrandTotal = perShareSubtotal + perShareTax;

  const splitBills: ActiveBill[] = Array.from({ length: count }, (_, i) => ({
    id: `${originalBill.id}-S${i + 1}`,
    orderNumber: `${originalBill.orderNumber} (Split ${i + 1}/${count})`,
    table: originalBill.table,
    customerName: `${originalBill.customerName} (Guest ${i + 1})`,
    waiter: originalBill.waiter,
    items: originalBill.items.map((item) => ({
      ...item,
      qty: Number((item.qty / count).toFixed(2)),
    })),
    paymentStatus: 'UNPAID',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    covers: 1,
    subtotal: perShareSubtotal,
    tax: perShareTax,
    grandTotal: perShareGrandTotal,
    restaurantName: targetRest,
    parentBillId: originalBill.id,
    splitIndex: i + 1,
    splitCount: count,
  }));

  const updatedBills = [
    ...currentBills.slice(0, billIndex),
    ...splitBills,
    ...currentBills.slice(billIndex + 1),
  ];
  saveActiveBills(updatedBills, targetRest);

  return { originalBill, splitBills };
}

export function splitBillByItems(params: {
  billId: string;
  splits: { label: string; itemIds: string[] }[];
  restaurantName?: string;
}): { originalBill: ActiveBill; splitBills: ActiveBill[] } {
  const targetRest = params.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const currentBills = getActiveBills(targetRest);
  const billIndex = currentBills.findIndex((b) => b.id === params.billId);
  if (billIndex === -1) {
    throw new Error(`Bill ${params.billId} not found`);
  }
  const originalBill = currentBills[billIndex];

  const splitBills: ActiveBill[] = params.splits.map((splitGroup, idx) => {
    const selectedItems = originalBill.items.filter((item) => splitGroup.itemIds.includes(item.id));
    const subtotal = selectedItems.reduce((acc, it) => acc + it.price * it.qty, 0);
    const tax = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + tax;

    return {
      id: `${originalBill.id}-ITM-${idx + 1}`,
      orderNumber: `${originalBill.orderNumber} (${splitGroup.label})`,
      table: originalBill.table,
      customerName: `${originalBill.customerName} (${splitGroup.label})`,
      waiter: originalBill.waiter,
      items: selectedItems,
      paymentStatus: 'UNPAID',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      covers: 1,
      subtotal,
      tax,
      grandTotal,
      restaurantName: targetRest,
      parentBillId: originalBill.id,
      splitIndex: idx + 1,
      splitCount: params.splits.length,
    };
  });

  const updatedBills = [
    ...currentBills.slice(0, billIndex),
    ...splitBills,
    ...currentBills.slice(billIndex + 1),
  ];
  saveActiveBills(updatedBills, targetRest);

  return { originalBill, splitBills };
}

// ======================== DOWNLOAD / EXPORT UTILITIES ========================

export function exportSettledInvoicesToCSV(restaurantName?: string): void {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const invoices = getSettledInvoices(targetRest);
  if (invoices.length === 0) {
    alert(`No settled bills available to download for ${targetRest}.`);
    return;
  }

  const headers = [
    'Restaurant Brand',
    'Invoice Number',
    'Order Number',
    'Table',
    'Customer Name',
    'Waiter',
    'Cashier',
    'Settled Date Time',
    'Payment Method',
    'Items Count',
    'Subtotal (INR)',
    'Discount (%)',
    'Discount (INR)',
    'Taxable Value (INR)',
    'CGST 2.5% (INR)',
    'SGST 2.5% (INR)',
    'Grand Total (INR)',
  ];

  const escapeCSV = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = invoices.map((inv) => [
    escapeCSV(inv.restaurantName || targetRest),
    escapeCSV(inv.id),
    escapeCSV(inv.orderNumber),
    escapeCSV(inv.table),
    escapeCSV(inv.customerName),
    escapeCSV(inv.waiter),
    escapeCSV(inv.cashierName),
    escapeCSV(new Date(inv.settledAt).toLocaleString('en-IN')),
    escapeCSV(inv.paymentMethod),
    escapeCSV(inv.itemsCount),
    escapeCSV(inv.subtotal),
    escapeCSV(inv.discountPercent),
    escapeCSV(inv.discountAmount),
    escapeCSV(inv.taxableAmount),
    escapeCSV(inv.cgst),
    escapeCSV(inv.sgst),
    escapeCSV(inv.grandTotal),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ebiz-${cleanRestKey(targetRest)}-ledger-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSettledInvoicesToJSON(restaurantName?: string): void {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const invoices = getSettledInvoices(targetRest);
  const blob = new Blob([JSON.stringify(invoices, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ebiz-${cleanRestKey(targetRest)}-invoices-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ======================== REAL-TIME INVENTORY & STOCK ========================

const DEFAULT_STOCK: Record<string, number> = {
  'm-1': 40,
  'm-2': 30,
  'm-3': 35,
  'm-4': 25,
  'm-5': 20,
  'm-6': 60,
  'm-7': 80,
  'm-8': 0, // 86'd sold out
  'm-9': 25,
  'm-10': 50,
  'm-11': 30,
  'm-12': 0, // 86'd sold out
};

export function getInventoryStock(restaurantName?: string): Record<string, number> {
  if (typeof window === 'undefined') return { ...DEFAULT_STOCK };
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_inventory_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(DEFAULT_STOCK));
      return { ...DEFAULT_STOCK };
    }
    return JSON.parse(raw);
  } catch {
    return { ...DEFAULT_STOCK };
  }
}

export function saveInventoryStock(stock: Record<string, number>, restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_inventory_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(stock));
    broadcastEvent('ebiz_inventory_updated', { restaurantName: targetRest, stock });
  } catch (e) {
    console.error('Failed to save inventory stock', e);
  }
}

export function decrementInventoryStock(
  items: { id?: string; name?: string; qty: number }[],
  restaurantName?: string
): Record<string, number> {
  const currentStock = getInventoryStock(restaurantName);
  const updatedStock = { ...currentStock };

  const nameToId: Record<string, string> = {
    'paneer butter masala': 'm-1',
    'butter chicken special': 'm-2',
    'butter chicken': 'm-2',
    'dal makhani bukhara': 'm-3',
    'dal makhani': 'm-3',
    'crispy veg spring roll': 'm-4',
    'chicken tikka angara': 'm-5',
    'tandoori garlic naan': 'm-6',
    'garlic naan': 'm-6',
    'butter naan': 'm-6',
    'butter roti (tandoor)': 'm-7',
    'butter roti': 'm-7',
    'dum biryani (chicken)': 'm-8',
    'chicken biryani': 'm-8',
    'subz dum biryani': 'm-9',
    'veg biryani': 'm-9',
    'fresh lime soda (sweet)': 'm-10',
    'fresh lime soda': 'm-10',
    'mango kesar lassi': 'm-11',
    'mango lassi': 'm-11',
    'gulab jamun with rabri': 'm-12',
    'gulab jamun': 'm-12',
  };

  items.forEach((item) => {
    let targetId = item.id;
    if (!targetId && item.name) {
      targetId = nameToId[item.name.toLowerCase().trim()];
    }
    if (targetId && targetId in updatedStock) {
      updatedStock[targetId] = Math.max(0, updatedStock[targetId] - (item.qty || 1));
    }
  });

  saveInventoryStock(updatedStock, restaurantName);
  return updatedStock;
}

// ======================== RECIPE BOM & RAW MATERIAL INVENTORY ========================

export interface RawIngredient {
  id: string;
  name: string;
  category: string;
  available: number;
  unit: string;
  minStock: number;
  costPerUnit: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface StockHistoryRecord {
  id: string;
  dateTime: string;
  ingredient: string;
  movement: 'IN' | 'OUT' | 'ADJUST';
  quantity: number;
  unit: string;
  before: number;
  after: number;
  notes: string;
  performedBy: string;
}

export interface RecipeIngredient {
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
}

export interface DishRecipe {
  menuItemId: string;
  menuItemName: string;
  variantId?: string;
  yieldPortions: number;
  ingredients: RecipeIngredient[];
  preparationTimeMins?: number;
  instructions?: string;
}

export interface FoodCostAnalysis {
  foodCost: number;
  sellingPrice: number;
  costPercentage: number;
  grossProfit: number;
  grossMarginPercentage: number;
}

export interface CookablePortionsResult {
  maxPortions: number;
  bottleneckIngredient?: {
    name: string;
    available: number;
    requiredPerPortion: number;
    unit: string;
  };
}

export interface PurchaseOrderItem {
  ingredientId: string;
  name: string;
  currentStock: number;
  minStock: number;
  reorderQty: number;
  unit: string;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseOrder {
  poNumber: string;
  createdAt: string;
  restaurantName: string;
  vendorName: string;
  items: PurchaseOrderItem[];
  totalEstimatedCost: number;
  status: 'DRAFT' | 'ORDERED' | 'RECEIVED';
}

export const DEFAULT_RAW_INGREDIENTS: RawIngredient[] = [
  { id: 'ing-1', name: 'Paneer (Cottage Cheese)', category: 'Dairy', available: 14.5, unit: 'kg', minStock: 5.0, costPerUnit: 320, status: 'In Stock' },
  { id: 'ing-2', name: 'Basmati Rice (Royal)', category: 'Grains', available: 45.0, unit: 'kg', minStock: 20.0, costPerUnit: 110, status: 'In Stock' },
  { id: 'ing-3', name: 'Red Onions (Nashik)', category: 'Vegetables', available: 18.0, unit: 'kg', minStock: 10.0, costPerUnit: 35, status: 'In Stock' },
  { id: 'ing-4', name: 'Hybrid Tomatoes', category: 'Vegetables', available: 16.0, unit: 'kg', minStock: 8.0, costPerUnit: 40, status: 'In Stock' },
  { id: 'ing-5', name: 'Sunflower Cooking Oil', category: 'Oils', available: 25.0, unit: 'L', minStock: 10.0, costPerUnit: 145, status: 'In Stock' },
  { id: 'ing-6', name: 'Fresh Chicken Breast', category: 'Meat', available: 18.0, unit: 'kg', minStock: 8.0, costPerUnit: 260, status: 'In Stock' },
  { id: 'ing-7', name: 'Garam Masala Blend', category: 'Spices', available: 4.5, unit: 'kg', minStock: 1.0, costPerUnit: 680, status: 'In Stock' },
  { id: 'ing-8', name: 'Fresh Amul Cream', category: 'Dairy', available: 8.0, unit: 'kg', minStock: 4.0, costPerUnit: 220, status: 'In Stock' },
  { id: 'ing-9', name: 'Butter (Pasteurized)', category: 'Dairy', available: 10.0, unit: 'kg', minStock: 4.0, costPerUnit: 480, status: 'In Stock' },
  { id: 'ing-10', name: 'All Purpose Flour (Maida)', category: 'Grains', available: 35.0, unit: 'kg', minStock: 10.0, costPerUnit: 45, status: 'In Stock' },
];

export const DEFAULT_DISH_RECIPES: DishRecipe[] = [
  {
    menuItemId: 'm-1',
    menuItemName: 'Paneer Butter Masala',
    yieldPortions: 1,
    preparationTimeMins: 15,
    instructions: 'Saute spices, simmer tomato gravy with butter & cream, fold in diced paneer cubes',
    ingredients: [
      { ingredientId: 'ing-1', ingredientName: 'Paneer (Cottage Cheese)', quantity: 0.2, unit: 'kg' },
      { ingredientId: 'ing-9', ingredientName: 'Butter (Pasteurized)', quantity: 0.05, unit: 'kg' },
      { ingredientId: 'ing-8', ingredientName: 'Fresh Amul Cream', quantity: 0.04, unit: 'kg' },
      { ingredientId: 'ing-4', ingredientName: 'Hybrid Tomatoes', quantity: 0.1, unit: 'kg' },
      { ingredientId: 'ing-7', ingredientName: 'Garam Masala Blend', quantity: 0.01, unit: 'kg' },
    ],
  },
  {
    menuItemId: 'm-2',
    menuItemName: 'Butter Chicken Special',
    yieldPortions: 1,
    preparationTimeMins: 18,
    instructions: 'Char grilled chicken pieces finished in makhani tomato butter velvet gravy',
    ingredients: [
      { ingredientId: 'ing-6', ingredientName: 'Fresh Chicken Breast', quantity: 0.25, unit: 'kg' },
      { ingredientId: 'ing-9', ingredientName: 'Butter (Pasteurized)', quantity: 0.06, unit: 'kg' },
      { ingredientId: 'ing-8', ingredientName: 'Fresh Amul Cream', quantity: 0.05, unit: 'kg' },
      { ingredientId: 'ing-4', ingredientName: 'Hybrid Tomatoes', quantity: 0.1, unit: 'kg' },
      { ingredientId: 'ing-7', ingredientName: 'Garam Masala Blend', quantity: 0.015, unit: 'kg' },
    ],
  },
  {
    menuItemId: 'm-3',
    menuItemName: 'Dal Makhani Bukhara',
    yieldPortions: 1,
    preparationTimeMins: 12,
    instructions: 'Slow cooked black lentils with churned butter and cream',
    ingredients: [
      { ingredientId: 'ing-9', ingredientName: 'Butter (Pasteurized)', quantity: 0.05, unit: 'kg' },
      { ingredientId: 'ing-8', ingredientName: 'Fresh Amul Cream', quantity: 0.04, unit: 'kg' },
      { ingredientId: 'ing-4', ingredientName: 'Hybrid Tomatoes', quantity: 0.08, unit: 'kg' },
      { ingredientId: 'ing-7', ingredientName: 'Garam Masala Blend', quantity: 0.01, unit: 'kg' },
    ],
  },
  {
    menuItemId: 'm-4',
    menuItemName: 'Crispy Veg Spring Roll',
    yieldPortions: 1,
    preparationTimeMins: 10,
    instructions: 'Crispy rolled pastry sheets stuffed with shredded spiced veggies',
    ingredients: [
      { ingredientId: 'ing-10', ingredientName: 'All Purpose Flour (Maida)', quantity: 0.1, unit: 'kg' },
      { ingredientId: 'ing-3', ingredientName: 'Red Onions (Nashik)', quantity: 0.05, unit: 'kg' },
      { ingredientId: 'ing-5', ingredientName: 'Sunflower Cooking Oil', quantity: 0.05, unit: 'L' },
    ],
  },
  {
    menuItemId: 'm-5',
    menuItemName: 'Chicken Tikka Angara',
    yieldPortions: 1,
    preparationTimeMins: 14,
    instructions: 'Smoked spicy chicken skewers charred over clay tandoor coals',
    ingredients: [
      { ingredientId: 'ing-6', ingredientName: 'Fresh Chicken Breast', quantity: 0.25, unit: 'kg' },
      { ingredientId: 'ing-7', ingredientName: 'Garam Masala Blend', quantity: 0.02, unit: 'kg' },
      { ingredientId: 'ing-5', ingredientName: 'Sunflower Cooking Oil', quantity: 0.03, unit: 'L' },
    ],
  },
  {
    menuItemId: 'm-6',
    menuItemName: 'Tandoori Garlic Naan',
    yieldPortions: 1,
    preparationTimeMins: 6,
    instructions: 'Leavened flatbread topped with minced garlic and butter baked in tandoor',
    ingredients: [
      { ingredientId: 'ing-10', ingredientName: 'All Purpose Flour (Maida)', quantity: 0.15, unit: 'kg' },
      { ingredientId: 'ing-9', ingredientName: 'Butter (Pasteurized)', quantity: 0.02, unit: 'kg' },
    ],
  },
  {
    menuItemId: 'm-7',
    menuItemName: 'Butter Roti (Tandoor)',
    yieldPortions: 1,
    preparationTimeMins: 5,
    instructions: 'Whole wheat flatbread blistered in clay oven brushed with butter',
    ingredients: [
      { ingredientId: 'ing-10', ingredientName: 'All Purpose Flour (Maida)', quantity: 0.08, unit: 'kg' },
      { ingredientId: 'ing-9', ingredientName: 'Butter (Pasteurized)', quantity: 0.015, unit: 'kg' },
    ],
  },
  {
    menuItemId: 'm-8',
    menuItemName: 'Dum Biryani (Chicken)',
    yieldPortions: 1,
    preparationTimeMins: 20,
    instructions: 'Layered aromatic basmati rice and marinated chicken slow cooked under seal',
    ingredients: [
      { ingredientId: 'ing-6', ingredientName: 'Fresh Chicken Breast', quantity: 0.25, unit: 'kg' },
      { ingredientId: 'ing-2', ingredientName: 'Basmati Rice (Royal)', quantity: 0.2, unit: 'kg' },
      { ingredientId: 'ing-3', ingredientName: 'Red Onions (Nashik)', quantity: 0.05, unit: 'kg' },
      { ingredientId: 'ing-5', ingredientName: 'Sunflower Cooking Oil', quantity: 0.03, unit: 'L' },
    ],
  },
  {
    menuItemId: 'm-9',
    menuItemName: 'Subz Dum Biryani',
    yieldPortions: 1,
    preparationTimeMins: 18,
    instructions: 'Seasonal vegetables layered with aged basmati rice and saffron herbs',
    ingredients: [
      { ingredientId: 'ing-2', ingredientName: 'Basmati Rice (Royal)', quantity: 0.2, unit: 'kg' },
      { ingredientId: 'ing-3', ingredientName: 'Red Onions (Nashik)', quantity: 0.08, unit: 'kg' },
      { ingredientId: 'ing-4', ingredientName: 'Hybrid Tomatoes', quantity: 0.05, unit: 'kg' },
      { ingredientId: 'ing-5', ingredientName: 'Sunflower Cooking Oil', quantity: 0.02, unit: 'L' },
    ],
  },
];

export function getRawMaterialInventory(restaurantName?: string): RawIngredient[] {
  if (typeof window === 'undefined') return [...DEFAULT_RAW_INGREDIENTS];
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_raw_ingredients_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(DEFAULT_RAW_INGREDIENTS));
      return [...DEFAULT_RAW_INGREDIENTS];
    }
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_RAW_INGREDIENTS];
  }
}

export function saveRawMaterialInventory(items: RawIngredient[], restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_raw_ingredients_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(items));
    broadcastEvent('ebiz_inventory_updated', { restaurantName: targetRest, items });
  } catch (e) {
    console.error('Failed to save raw ingredients', e);
  }
}

export function getStockHistory(restaurantName?: string): StockHistoryRecord[] {
  if (typeof window === 'undefined') return [];
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_inventory_history_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStockHistory(history: StockHistoryRecord[], restaurantName?: string): void {
  if (typeof window === 'undefined') return;
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_inventory_history_${cleanRestKey(targetRest)}`;
  try {
    // Keep up to 250 most recent records for high performance
    const trimmed = history.slice(0, 250);
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch (e) {
    console.error('Failed to save stock history', e);
  }
}

export function getDishRecipes(restaurantName?: string): DishRecipe[] {
  if (typeof window === 'undefined') return [...DEFAULT_DISH_RECIPES];
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_recipes_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(DEFAULT_DISH_RECIPES));
      return [...DEFAULT_DISH_RECIPES];
    }
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_DISH_RECIPES];
  }
}

export function saveDishRecipe(recipe: DishRecipe, restaurantName?: string): DishRecipe[] {
  const current = getDishRecipes(restaurantName);
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_recipes_${cleanRestKey(targetRest)}`;

  const filtered = current.filter(
    (r) => !(r.menuItemId === recipe.menuItemId && (r.variantId || '') === (recipe.variantId || ''))
  );
  const updated = [recipe, ...filtered];

  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(updated));
    broadcastEvent('ebiz_recipes_updated', { restaurantName: targetRest, recipes: updated });
  }
  return updated;
}

export function deleteDishRecipe(menuItemId: string, variantId?: string, restaurantName?: string): DishRecipe[] {
  const current = getDishRecipes(restaurantName);
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_recipes_${cleanRestKey(targetRest)}`;

  const updated = current.filter(
    (r) => !(r.menuItemId === menuItemId && (r.variantId || '') === (variantId || ''))
  );

  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(updated));
    broadcastEvent('ebiz_recipes_updated', { restaurantName: targetRest, recipes: updated });
  }
  return updated;
}

export function calculateRecipeFoodCost(
  recipe: DishRecipe,
  ingredients: RawIngredient[],
  sellingPrice: number
): FoodCostAnalysis {
  let foodCost = 0;

  recipe.ingredients.forEach((ing) => {
    const raw = ingredients.find(
      (r) => r.id === ing.ingredientId || r.name.toLowerCase() === ing.ingredientName.toLowerCase()
    );
    if (raw) {
      foodCost += (raw.costPerUnit || 0) * (ing.quantity || 0);
    }
  });

  const yieldCount = recipe.yieldPortions > 0 ? recipe.yieldPortions : 1;
  const costPerPortion = Math.round((foodCost / yieldCount) * 100) / 100;
  const price = sellingPrice > 0 ? sellingPrice : 1;
  const costPercentage = Math.round((costPerPortion / price) * 1000) / 10;
  const grossProfit = Math.round((price - costPerPortion) * 100) / 100;
  const grossMarginPercentage = Math.max(0, Math.round((100 - costPercentage) * 10) / 10);

  return {
    foodCost: costPerPortion,
    sellingPrice: price,
    costPercentage,
    grossProfit,
    grossMarginPercentage,
  };
}

export function calculateMaxCookablePortions(
  recipe: DishRecipe,
  ingredients: RawIngredient[]
): CookablePortionsResult {
  if (!recipe.ingredients || recipe.ingredients.length === 0) {
    return { maxPortions: 999 };
  }

  let minPortions = Infinity;
  let bottleneck: CookablePortionsResult['bottleneckIngredient'] = undefined;

  recipe.ingredients.forEach((ing) => {
    const raw = ingredients.find(
      (r) => r.id === ing.ingredientId || r.name.toLowerCase() === ing.ingredientName.toLowerCase()
    );
    if (!raw) {
      minPortions = 0;
      bottleneck = {
        name: ing.ingredientName,
        available: 0,
        requiredPerPortion: ing.quantity,
        unit: ing.unit,
      };
      return;
    }

    const available = Math.max(0, raw.available);
    const required = ing.quantity > 0 ? ing.quantity : 0.001;
    const possible = Math.floor(available / required);

    if (possible < minPortions) {
      minPortions = possible;
      bottleneck = {
        name: raw.name,
        available: raw.available,
        requiredPerPortion: ing.quantity,
        unit: raw.unit,
      };
    }
  });

  return {
    maxPortions: minPortions === Infinity ? 0 : minPortions,
    bottleneckIngredient: bottleneck,
  };
}

export function deductRecipeStockOnKOT(params: {
  items: CartItem[];
  restaurantName?: string;
  ticketNumber?: string;
  tableId?: string;
}): {
  deducted: { name: string; quantity: number; unit: string; remaining: number }[];
  lowStockWarnings: string[];
} {
  const targetRest = params.restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const rawIngredients = getRawMaterialInventory(targetRest);
  const recipes = getDishRecipes(targetRest);
  const history = getStockHistory(targetRest);

  const updatedRaw = [...rawIngredients];
  const newHistoryEntries: StockHistoryRecord[] = [];
  const deductedSummary: { name: string; quantity: number; unit: string; remaining: number }[] = [];
  const lowStockWarnings: string[] = [];

  params.items.forEach((item) => {
    // Match recipe by menu item id or fuzzy name
    const cleanItemName = item.name.toLowerCase().trim();
    const recipe = recipes.find(
      (r) =>
        r.menuItemId === item.id ||
        cleanItemName.includes(r.menuItemName.toLowerCase().trim()) ||
        r.menuItemName.toLowerCase().trim().includes(cleanItemName)
    );

    if (!recipe || !recipe.ingredients) return;

    // Portion factor: Half portion consumes 50%
    const isHalf = item.selectedVariant?.name.toLowerCase().includes('half') || false;
    const portionFactor = isHalf ? 0.5 : 1.0;
    const itemQty = item.qty > 0 ? item.qty : 1;

    recipe.ingredients.forEach((ing) => {
      const idx = updatedRaw.findIndex(
        (r) => r.id === ing.ingredientId || r.name.toLowerCase() === ing.ingredientName.toLowerCase()
      );
      if (idx === -1) return;

      const currentRaw = updatedRaw[idx];
      const amountToDeduct = Math.round(ing.quantity * itemQty * portionFactor * 1000) / 1000;
      const previousBalance = currentRaw.available;
      const newBalance = Math.max(0, Math.round((previousBalance - amountToDeduct) * 100) / 100);

      // Re-evaluate stock status
      let newStatus: RawIngredient['status'] = 'In Stock';
      if (newBalance <= 0) {
        newStatus = 'Out of Stock';
      } else if (newBalance <= currentRaw.minStock) {
        newStatus = 'Low Stock';
        lowStockWarnings.push(`${currentRaw.name} is running low (${newBalance} ${currentRaw.unit} left)`);
      }

      updatedRaw[idx] = {
        ...currentRaw,
        available: newBalance,
        status: newStatus,
      };

      deductedSummary.push({
        name: currentRaw.name,
        quantity: amountToDeduct,
        unit: currentRaw.unit,
        remaining: newBalance,
      });

      // Log movement to stock audit trail
      newHistoryEntries.push({
        id: `H-KOT-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        dateTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        ingredient: currentRaw.name,
        movement: 'OUT',
        quantity: amountToDeduct,
        unit: currentRaw.unit,
        before: previousBalance,
        after: newBalance,
        notes: `KOT ${params.ticketNumber || 'Ticket'} · Table ${params.tableId || 'Dine-In'} · ${itemQty}x ${item.name}`,
        performedBy: 'Kitchen KOT Engine',
      });
    });
  });

  if (newHistoryEntries.length > 0) {
    saveRawMaterialInventory(updatedRaw, targetRest);
    saveStockHistory([...newHistoryEntries, ...history], targetRest);
    broadcastEvent('ebiz_inventory_updated', {
      restaurantName: targetRest,
      rawIngredients: updatedRaw,
      deductions: deductedSummary,
    });
  }

  return { deducted: deductedSummary, lowStockWarnings };
}

export function generateAutoReorderPurchaseOrder(
  restaurantName?: string,
  vendorName = 'Apex Hospitality Wholesale'
): PurchaseOrder {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const rawIngredients = getRawMaterialInventory(targetRest);

  const poItems: PurchaseOrderItem[] = [];
  let totalCost = 0;

  rawIngredients.forEach((item) => {
    if (item.available <= item.minStock) {
      // Reorder up to 2.5x the safety threshold
      const targetStock = item.minStock * 2.5;
      const reorderQty = Math.max(1, Math.ceil(targetStock - item.available));
      const unitCost = item.costPerUnit || 100;
      const lineTotal = Math.round(reorderQty * unitCost);

      poItems.push({
        ingredientId: item.id,
        name: item.name,
        currentStock: item.available,
        minStock: item.minStock,
        reorderQty,
        unit: item.unit,
        unitCost,
        lineTotal,
      });

      totalCost += lineTotal;
    }
  });

  return {
    poNumber: `PO-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    restaurantName: targetRest,
    vendorName,
    items: poItems,
    totalEstimatedCost: totalCost,
    status: 'DRAFT',
  };
}

export function receivePurchaseOrder(
  po: PurchaseOrder,
  restaurantName?: string,
  performedBy = 'Inventory Manager'
): RawIngredient[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const rawIngredients = getRawMaterialInventory(targetRest);
  const history = getStockHistory(targetRest);

  const updatedRaw = [...rawIngredients];
  const newHistoryEntries: StockHistoryRecord[] = [];

  po.items.forEach((poItem) => {
    const idx = updatedRaw.findIndex((r) => r.id === poItem.ingredientId || r.name === poItem.name);
    if (idx !== -1) {
      const current = updatedRaw[idx];
      const prevBal = current.available;
      const newBal = Math.round((prevBal + poItem.reorderQty) * 100) / 100;

      let newStatus: RawIngredient['status'] = 'In Stock';
      if (newBal <= 0) newStatus = 'Out of Stock';
      else if (newBal <= current.minStock) newStatus = 'Low Stock';

      updatedRaw[idx] = {
        ...current,
        available: newBal,
        status: newStatus,
      };

      newHistoryEntries.push({
        id: `H-PO-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        dateTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        ingredient: current.name,
        movement: 'IN',
        quantity: poItem.reorderQty,
        unit: current.unit,
        before: prevBal,
        after: newBal,
        notes: `PO Received: ${po.poNumber} from ${po.vendorName}`,
        performedBy,
      });
    }
  });

  saveRawMaterialInventory(updatedRaw, targetRest);
  if (newHistoryEntries.length > 0) {
    saveStockHistory([...newHistoryEntries, ...history], targetRest);
  }
  broadcastEvent('ebiz_inventory_updated', { restaurantName: targetRest, rawIngredients: updatedRaw });

  return updatedRaw;
}

// ======================== DYNAMIC UPI PAYMENT QR URI ========================

export function generateUPIQRCodeURI(params: {
  upiId?: string;
  payeeName?: string;
  amount: number;
  transactionRef?: string;
  note?: string;
}): string {
  const pa = encodeURIComponent(params.upiId || 'ebizpos@icici');
  const pn = encodeURIComponent(params.payeeName || 'Restaurant POS');
  const am = encodeURIComponent(params.amount.toFixed(2));
  const tr = encodeURIComponent(params.transactionRef || `TXN${Date.now()}`);
  const tn = encodeURIComponent(params.note || 'Restaurant Table Bill');
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&tr=${tr}&tn=${tn}&cu=INR`;
}

// ======================== DINING TABLE MANAGEMENT ========================

export function addDiningTable(restaurantName: string, table: TableState): TableState[] {
  const current = getDiningTables(restaurantName);
  const exists = current.some((t) => t.id.toLowerCase() === table.id.toLowerCase());
  if (exists) {
    throw new Error(`Table ${table.id} already exists`);
  }
  const updated = [...current, { ...table, restaurantName }];
  saveDiningTables(updated, restaurantName);
  return updated;
}

export function updateDiningTable(restaurantName: string, tableId: string, updates: Partial<TableState>): TableState[] {
  const current = getDiningTables(restaurantName);
  const updated = current.map((t) => (t.id.toLowerCase() === tableId.toLowerCase() ? { ...t, ...updates } : t));
  saveDiningTables(updated, restaurantName);
  return updated;
}

export function deleteDiningTable(restaurantName: string, tableId: string): TableState[] {
  const current = getDiningTables(restaurantName);
  const updated = current.filter((t) => t.id.toLowerCase() !== tableId.toLowerCase());
  saveDiningTables(updated, restaurantName);
  return updated;
}

// ======================== WAITER FLOOR SERVICE CALLS ========================

export interface WaiterCallAlert {
  id: string;
  tableId: string;
  customerName?: string;
  phone?: string;
  notes?: string;
  time: string;
  createdAt: number;
  status: 'PENDING' | 'ACKNOWLEDGED';
  type: 'ASSISTANCE' | 'BILL_REQUEST';
  restaurantName: string;
}

export function getWaiterCalls(restaurantName?: string): WaiterCallAlert[] {
  const key = `ebiz_waiter_calls_${cleanRestKey(restaurantName)}`;
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return [];
}

export function saveWaiterCalls(calls: WaiterCallAlert[], restaurantName?: string): void {
  const key = `ebiz_waiter_calls_${cleanRestKey(restaurantName)}`;
  localStorage.setItem(key, JSON.stringify(calls));
  broadcastEvent('ebiz_waiter_calls_updated', { restaurantName, count: calls.length });
}

export function createWaiterCall(
  restaurantName: string,
  data: { tableId: string; customerName?: string; phone?: string; notes?: string; type?: 'ASSISTANCE' | 'BILL_REQUEST' }
): WaiterCallAlert {
  const calls = getWaiterCalls(restaurantName);
  const newCall: WaiterCallAlert = {
    id: `CALL-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    tableId: data.tableId,
    customerName: data.customerName || 'Table Guest',
    phone: data.phone,
    notes: data.notes,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    createdAt: Date.now(),
    status: 'PENDING',
    type: data.type || 'ASSISTANCE',
    restaurantName,
  };
  const filtered = calls.filter((c) => !(c.tableId === data.tableId && c.status === 'PENDING'));
  const updated = [newCall, ...filtered];
  saveWaiterCalls(updated, restaurantName);
  broadcastEvent('ebiz_waiter_call_event', newCall);
  playChimeSound();
  return newCall;
}

export function acknowledgeWaiterCall(restaurantName: string, callId: string): void {
  const calls = getWaiterCalls(restaurantName);
  const updated = calls.map((c) => (c.id === callId ? { ...c, status: 'ACKNOWLEDGED' as const } : c));
  saveWaiterCalls(updated, restaurantName);
}

export function clearWaiterCall(restaurantName: string, callId: string): void {
  const calls = getWaiterCalls(restaurantName);
  const updated = calls.filter((c) => c.id !== callId);
  saveWaiterCalls(updated, restaurantName);
}

// ======================== PURE WEB AUDIO CHIME ========================

export function playChimeSound(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // First tone: 587.33 Hz (D5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.28, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Second tone: 880 Hz (A5)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.12);
    gain2.gain.setValueAtTime(0.35, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.55);
  } catch {
    // Autoplay or audio permission restriction safe
  }
}

// ======================== CENTRALIZED MENU CATALOG & 86'd STOCK ========================

export interface MenuItemRecord {
  id: string;
  name: string;
  category: 'Starters' | 'Main Course' | 'Breads' | 'Rice' | 'Beverages' | 'Desserts';
  price: number;
  veg: boolean;
  prepTimeMinutes: number;
  description?: string;
  isAvailable: boolean; // true = in stock, false = sold out (86'd)
  restaurantName: string;
  station?: KOTStation;
  variants?: ItemVariant[];
  modifierGroups?: ItemModifierGroup[];
}

const DEFAULT_MENU_BY_BRAND: Record<string, MenuItemRecord[]> = {
  default: [
    {
      id: 'm-1',
      name: 'Paneer Butter Masala',
      category: 'Main Course',
      price: 290,
      veg: true,
      prepTimeMinutes: 15,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'KITCHEN',
      description: 'Cottage cheese simmered in velvety tomato cashew gravy',
      variants: [
        { id: 'v-pbm-1', name: 'Half (250ml)', price: 180, isAvailable: true },
        { id: 'v-pbm-2', name: 'Full (500ml)', price: 290, isAvailable: true },
      ],
      modifierGroups: [
        {
          id: 'mg-pbm-prep',
          title: 'Special Preparation',
          minSelection: 0,
          maxSelection: 2,
          options: [
            { id: 'opt-pbm-1', name: 'Extra Butter Cube', additionalPrice: 30, isAvailable: true },
            { id: 'opt-pbm-2', name: 'Jain (No Onion / Garlic)', additionalPrice: 0, isAvailable: true },
            { id: 'opt-pbm-3', name: 'Low Spice Level', additionalPrice: 0, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-2',
      name: 'Butter Chicken Special',
      category: 'Main Course',
      price: 380,
      veg: false,
      prepTimeMinutes: 20,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'KITCHEN',
      description: 'Tandoori roasted chicken in rich makhani gravy',
      variants: [
        { id: 'v-bc-1', name: 'Half Portion', price: 240, isAvailable: true },
        { id: 'v-bc-2', name: 'Full Portion', price: 380, isAvailable: true },
      ],
      modifierGroups: [
        {
          id: 'mg-bc-meat',
          title: 'Meat & Add-ons',
          minSelection: 0,
          maxSelection: 2,
          options: [
            { id: 'opt-bc-1', name: 'Boneless Meat', additionalPrice: 40, isAvailable: true },
            { id: 'opt-bc-2', name: 'Extra Makhani Cream', additionalPrice: 35, isAvailable: true },
            { id: 'opt-bc-3', name: 'Spicy Angara Style', additionalPrice: 0, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-3',
      name: 'Dal Makhani Bukhara',
      category: 'Main Course',
      price: 240,
      veg: true,
      prepTimeMinutes: 12,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'KITCHEN',
      description: 'Slow-cooked black lentils overnight with churned butter',
      variants: [
        { id: 'v-dm-1', name: 'Half', price: 150, isAvailable: true },
        { id: 'v-dm-2', name: 'Full', price: 240, isAvailable: true },
      ],
    },
    {
      id: 'm-4',
      name: 'Crispy Veg Spring Roll',
      category: 'Starters',
      price: 210,
      veg: true,
      prepTimeMinutes: 10,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'KITCHEN',
      description: 'Golden crunchy rolls stuffed with seasoned julienned veggies',
      modifierGroups: [
        {
          id: 'mg-sr-sauce',
          title: 'Dip Selection',
          minSelection: 0,
          maxSelection: 1,
          options: [
            { id: 'opt-sr-1', name: 'Extra Schezwan Sauce', additionalPrice: 20, isAvailable: true },
            { id: 'opt-sr-2', name: 'Sweet Chilli Dip', additionalPrice: 20, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-5',
      name: 'Chicken Tikka Angara',
      category: 'Starters',
      price: 320,
      veg: false,
      prepTimeMinutes: 18,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'TANDOOR',
      description: 'Spiced charcoal skewered chicken thighs with mint chutney',
      variants: [
        { id: 'v-cta-1', name: 'Half (4 Pcs)', price: 190, isAvailable: true },
        { id: 'v-cta-2', name: 'Full (8 Pcs)', price: 320, isAvailable: true },
      ],
    },
    {
      id: 'm-6',
      name: 'Tandoori Garlic Naan',
      category: 'Breads',
      price: 65,
      veg: true,
      prepTimeMinutes: 8,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'TANDOOR',
      description: 'Clay oven leavened bread brushed with garlic butter',
      modifierGroups: [
        {
          id: 'mg-naan-add',
          title: 'Naan Customization',
          minSelection: 0,
          maxSelection: 2,
          options: [
            { id: 'opt-naan-1', name: 'Extra Garlic Butter', additionalPrice: 15, isAvailable: true },
            { id: 'opt-naan-2', name: 'Cheese Stuffed Layer', additionalPrice: 40, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-7',
      name: 'Butter Roti (Tandoor)',
      category: 'Breads',
      price: 35,
      veg: true,
      prepTimeMinutes: 6,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'TANDOOR',
      description: 'Whole wheat flatbread finished with pure butter',
    },
    {
      id: 'm-8',
      name: 'Dum Biryani (Chicken)',
      category: 'Rice',
      price: 360,
      veg: false,
      prepTimeMinutes: 25,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'KITCHEN',
      description: 'Aromatic basmati rice layered with saffron and marinated chicken',
      variants: [
        { id: 'v-dbc-1', name: 'Half Handi', price: 220, isAvailable: true },
        { id: 'v-dbc-2', name: 'Full Handi', price: 360, isAvailable: true },
      ],
      modifierGroups: [
        {
          id: 'mg-dbc-side',
          title: 'Accompaniments',
          minSelection: 0,
          maxSelection: 2,
          options: [
            { id: 'opt-dbc-1', name: 'Extra Boondi Raita', additionalPrice: 35, isAvailable: true },
            { id: 'opt-dbc-2', name: 'Mirchi Ka Salan Bowl', additionalPrice: 30, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-9',
      name: 'Subz Dum Biryani',
      category: 'Rice',
      price: 280,
      veg: true,
      prepTimeMinutes: 18,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'KITCHEN',
      description: 'Seasonal farm veggies cooked in fragrant dum spices',
      variants: [
        { id: 'v-sdb-1', name: 'Half Handi', price: 170, isAvailable: true },
        { id: 'v-sdb-2', name: 'Full Handi', price: 280, isAvailable: true },
      ],
    },
    {
      id: 'm-10',
      name: 'Fresh Lime Soda (Sweet)',
      category: 'Beverages',
      price: 80,
      veg: true,
      prepTimeMinutes: 5,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'BAR',
      description: 'Chilled bubbly soda with hand-squeezed key lime',
      modifierGroups: [
        {
          id: 'mg-soda-flavor',
          title: 'Flavor & Style',
          minSelection: 0,
          maxSelection: 1,
          options: [
            { id: 'opt-soda-1', name: 'Sweet & Salted Mix', additionalPrice: 0, isAvailable: true },
            { id: 'opt-soda-2', name: 'Fresh Mint Leaves', additionalPrice: 15, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-11',
      name: 'Mango Kesar Lassi',
      category: 'Beverages',
      price: 120,
      veg: true,
      prepTimeMinutes: 6,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'BAR',
      description: 'Thick churned sweet yogurt blended with Alphonso pulp',
      variants: [
        { id: 'v-lassi-1', name: 'Glass (300ml)', price: 120, isAvailable: true },
        { id: 'v-lassi-2', name: 'Pitcher (750ml)', price: 260, isAvailable: true },
      ],
      modifierGroups: [
        {
          id: 'mg-lassi-top',
          title: 'Toppings',
          minSelection: 0,
          maxSelection: 1,
          options: [
            { id: 'opt-lassi-1', name: 'Dry Fruits & Pistachio', additionalPrice: 30, isAvailable: true },
          ],
        },
      ],
    },
    {
      id: 'm-12',
      name: 'Gulab Jamun with Rabri',
      category: 'Desserts',
      price: 140,
      veg: true,
      prepTimeMinutes: 5,
      isAvailable: true,
      restaurantName: 'Sai Hotel',
      station: 'DESSERT',
      description: 'Hot khoya dumplings served over chilled thickened milk',
      variants: [
        { id: 'v-gj-1', name: 'Standard (2 Pcs)', price: 140, isAvailable: true },
        { id: 'v-gj-2', name: 'Family (4 Pcs)', price: 240, isAvailable: true },
      ],
    },
  ],
};

export function getMenuItems(restaurantName?: string): MenuItemRecord[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_menu_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    const initial = DEFAULT_MENU_BY_BRAND.default.map((item, idx) => ({
      ...item,
      id: `${cleanRestKey(targetRest)}-m-${idx + 1}`,
      restaurantName: targetRest,
    }));
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  } catch {
    return DEFAULT_MENU_BY_BRAND.default.map((item) => ({ ...item, restaurantName: targetRest }));
  }
}

export function saveMenuItems(items: MenuItemRecord[], restaurantName?: string): void {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_menu_${cleanRestKey(targetRest)}`;
  localStorage.setItem(key, JSON.stringify(items));
  broadcastEvent('ebiz_menu_updated', { restaurantName: targetRest, items });
}

export function addMenuItem(
  restaurantName: string,
  item: Omit<MenuItemRecord, 'id' | 'restaurantName'>
): MenuItemRecord[] {
  const current = getMenuItems(restaurantName);
  const newItem: MenuItemRecord = {
    ...item,
    id: `${cleanRestKey(restaurantName)}-m-${Date.now()}`,
    restaurantName,
  };
  const updated = [newItem, ...current];
  saveMenuItems(updated, restaurantName);
  return updated;
}

export function updateMenuItem(
  restaurantName: string,
  id: string,
  updates: Partial<MenuItemRecord>
): MenuItemRecord[] {
  const current = getMenuItems(restaurantName);
  const updated = current.map((i) => (i.id === id ? { ...i, ...updates } : i));
  saveMenuItems(updated, restaurantName);
  return updated;
}

export function deleteMenuItem(restaurantName: string, id: string): MenuItemRecord[] {
  const current = getMenuItems(restaurantName);
  const updated = current.filter((i) => i.id !== id);
  saveMenuItems(updated, restaurantName);
  return updated;
}

export function toggleMenuItemAvailability(
  restaurantName: string,
  id: string,
  isAvailable: boolean
): MenuItemRecord[] {
  return updateMenuItem(restaurantName, id, { isAvailable });
}

// ======================== RESTAURANT BRANCHES / OUTLETS CRUD ========================

export interface RestaurantBranchRecord {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  managerName: string;
  managerEmail: string;
  activeTablesCount: number;
  status: 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
  restaurantName: string;
  createdAt: string;
}

export function getRestaurantBranches(restaurantName: string): RestaurantBranchRecord[] {
  const key = `ebiz_branches_${cleanRestKey(restaurantName)}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }

  const allManaged = getManagedRestaurants();
  const rest = allManaged.find((r) => r.name.toLowerCase() === restaurantName.toLowerCase()) || getActiveRestaurant();
  const city = rest.city || 'Pune';
  const count = Math.max(1, rest.branches || 1);

  const names = [
    `${city} Flagship Outlet`,
    `${city} Central Express`,
    `${city} Highway Dining`,
    `${city} Mall Food Court`,
    `${city} Tech Park Diner`,
    `${city} Riverside Pavilion`,
  ];

  const initial: RestaurantBranchRecord[] = Array.from({ length: count }, (_, i) => ({
    id: `${cleanRestKey(restaurantName)}-b-${i + 1}`,
    name: names[i] || `${city} Outlet ${i + 1}`,
    city,
    address: `${100 + i * 12}, High Street, ${city}`,
    phone: `+91 98220 ${10000 + i * 111}`,
    managerName: i === 0 ? 'Vikram Patil' : `Branch Manager ${i + 1}`,
    managerEmail: i === 0 ? `manager@${cleanRestKey(restaurantName)}.test` : `branch${i + 1}@${cleanRestKey(restaurantName)}.test`,
    activeTablesCount: 8 + i * 2,
    status: 'ACTIVE',
    restaurantName,
    createdAt: new Date(Date.now() - i * 86400000 * 30).toISOString(),
  }));

  try {
    localStorage.setItem(key, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

export function saveRestaurantBranches(branches: RestaurantBranchRecord[], restaurantName: string): void {
  const key = `ebiz_branches_${cleanRestKey(restaurantName)}`;
  localStorage.setItem(key, JSON.stringify(branches));

  const allManaged = getManagedRestaurants();
  const updatedManaged = allManaged.map((r) =>
    r.name.toLowerCase() === restaurantName.toLowerCase() ? { ...r, branches: branches.length } : r
  );
  saveManagedRestaurants(updatedManaged);

  broadcastEvent('ebiz_branches_updated', { restaurantName, branches });
}

export function addRestaurantBranch(
  restaurantName: string,
  branch: Omit<RestaurantBranchRecord, 'id' | 'createdAt' | 'restaurantName'>
): RestaurantBranchRecord[] {
  const current = getRestaurantBranches(restaurantName);
  const newBranch: RestaurantBranchRecord = {
    ...branch,
    id: `${cleanRestKey(restaurantName)}-b-${Date.now()}`,
    restaurantName,
    createdAt: new Date().toISOString(),
  };
  const updated = [...current, newBranch];
  saveRestaurantBranches(updated, restaurantName);
  return updated;
}

export function updateRestaurantBranch(
  restaurantName: string,
  id: string,
  updates: Partial<RestaurantBranchRecord>
): RestaurantBranchRecord[] {
  const current = getRestaurantBranches(restaurantName);
  const updated = current.map((b) => (b.id === id ? { ...b, ...updates } : b));
  saveRestaurantBranches(updated, restaurantName);
  return updated;
}

export function deleteRestaurantBranch(restaurantName: string, id: string): RestaurantBranchRecord[] {
  const current = getRestaurantBranches(restaurantName);
  const updated = current.filter((b) => b.id !== id);
  saveRestaurantBranches(updated, restaurantName);
  return updated;
}

// ============================================================================
// PHASE 3: AGGREGATOR & ONLINE DELIVERY HUB (ZOMATO / SWIGGY)
// ============================================================================

export type AggregatorChannel = 'ZOMATO' | 'SWIGGY' | 'DIRECT_QR' | 'TAKEAWAY';

export type AggregatorOrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'FOOD_PREPARING'
  | 'FOOD_READY'
  | 'RIDER_ASSIGNED'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface AggregatorRider {
  name: string;
  phone: string;
  photoUrl?: string;
  vehicleNumber?: string;
  assignedAt: string;
  otp: string; // 4-digit verification OTP
}

export interface AggregatorOrderRecord {
  id: string;
  orderNumber: string; // e.g. "ZOM-8192" or "SWG-3941"
  channel: AggregatorChannel;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMode: 'PAID_ONLINE' | 'CASH_ON_DELIVERY';
  status: AggregatorOrderStatus;
  placedAt: string;
  acceptedAt?: string;
  preparedAt?: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  rider?: AggregatorRider;
  instructions?: string;
  restaurantName: string;
}

export interface AggregatorChannelConfig {
  channel: AggregatorChannel;
  isEnabled: boolean;
  autoAcceptOrders: boolean;
  surgeMarkupPercent: number;
  channelCommissionPercent: number;
}

export const DEFAULT_AGGREGATOR_CHANNELS: AggregatorChannelConfig[] = [
  {
    channel: 'ZOMATO',
    isEnabled: true,
    autoAcceptOrders: false,
    surgeMarkupPercent: 10,
    channelCommissionPercent: 18,
  },
  {
    channel: 'SWIGGY',
    isEnabled: true,
    autoAcceptOrders: false,
    surgeMarkupPercent: 10,
    channelCommissionPercent: 22,
  },
  {
    channel: 'DIRECT_QR',
    isEnabled: true,
    autoAcceptOrders: true,
    surgeMarkupPercent: 0,
    channelCommissionPercent: 0,
  },
  {
    channel: 'TAKEAWAY',
    isEnabled: true,
    autoAcceptOrders: true,
    surgeMarkupPercent: 0,
    channelCommissionPercent: 0,
  },
];

export const DEFAULT_AGGREGATOR_ORDERS: AggregatorOrderRecord[] = [
  {
    id: 'agg-1',
    orderNumber: 'ZOM-4821',
    channel: 'ZOMATO',
    customerName: 'Aarav Mehta',
    customerPhone: '+91 98224 88123',
    deliveryAddress: 'Flat 402, Green View Apts, Senapati Bapat Rd, Pune',
    items: [
      {
        id: 'm-1',
        name: 'Paneer Butter Masala',
        category: 'Main Course',
        price: 290,
        qty: 1,
        station: 'KITCHEN',
        selectedVariant: { id: 'v-pbm-2', name: 'Full (500ml)', price: 290, isAvailable: true },
        selectedModifiers: [{ id: 'opt-pbm-1', name: 'Extra Butter Cube', additionalPrice: 30, isAvailable: true }],
      },
      {
        id: 'm-6',
        name: 'Tandoori Garlic Naan',
        category: 'Breads',
        price: 60,
        qty: 2,
        station: 'TANDOOR',
      },
    ],
    subtotal: 440,
    tax: 22,
    deliveryFee: 40,
    totalAmount: 502,
    paymentMode: 'PAID_ONLINE',
    status: 'PLACED',
    placedAt: new Date(Date.now() - 5 * 60000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    instructions: 'Please ring bell twice and leave at doorstep.',
    restaurantName: 'Sai Hotel',
  },
  {
    id: 'agg-2',
    orderNumber: 'SWG-7392',
    channel: 'SWIGGY',
    customerName: 'Priya Joshi',
    customerPhone: '+91 97650 14920',
    deliveryAddress: 'B-12 Nilgiri Heights, Shivaji Nagar, Pune',
    items: [
      {
        id: 'm-8',
        name: 'Dum Biryani (Chicken)',
        category: 'Biryani & Rice',
        price: 360,
        qty: 2,
        station: 'KITCHEN',
      },
      {
        id: 'm-10',
        name: 'Fresh Lime Soda (Sweet)',
        category: 'Beverages',
        price: 90,
        qty: 2,
        station: 'BAR',
      },
    ],
    subtotal: 900,
    tax: 45,
    deliveryFee: 35,
    totalAmount: 980,
    paymentMode: 'PAID_ONLINE',
    status: 'ACCEPTED',
    placedAt: new Date(Date.now() - 12 * 60000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    acceptedAt: new Date(Date.now() - 10 * 60000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    rider: {
      name: 'Ramesh Pawar (Swiggy Fleet)',
      phone: '+91 98901 23456',
      vehicleNumber: 'MH 12 AB 4589',
      assignedAt: '5 mins ago',
      otp: '7829',
    },
    instructions: 'Send extra green chutney and napkins.',
    restaurantName: 'Sai Hotel',
  },
];

export function getAggregatorOrders(restaurantName?: string): AggregatorOrderRecord[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_aggregator_orders_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = DEFAULT_AGGREGATOR_ORDERS.map((o) => ({ ...o, restaurantName: targetRest }));
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_AGGREGATOR_ORDERS.map((o) => ({ ...o, restaurantName: targetRest }));
  }
}

export function saveAggregatorOrders(orders: AggregatorOrderRecord[], restaurantName?: string): void {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_aggregator_orders_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(orders));
    broadcastEvent('ebiz_aggregator_orders_updated', { restaurantName: targetRest, orders });
  } catch (e) {
    console.error('Failed to save aggregator orders', e);
  }
}

export function updateAggregatorOrderStatus(
  orderId: string,
  newStatus: AggregatorOrderStatus,
  restaurantName?: string
): AggregatorOrderRecord[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const current = getAggregatorOrders(targetRest);
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const updated = current.map((order) => {
    if (order.id !== orderId && order.orderNumber !== orderId) return order;

    const modified: AggregatorOrderRecord = {
      ...order,
      status: newStatus,
    };

    if (newStatus === 'ACCEPTED' && !order.acceptedAt) {
      modified.acceptedAt = now;
      if (!modified.rider) {
        modified.rider = {
          name: `${order.channel === 'ZOMATO' ? 'Suresh Kumar' : 'Sachin Shinde'} (${order.channel} Express)`,
          phone: `+91 98${Math.floor(10000000 + Math.random() * 89999999)}`,
          vehicleNumber: `MH 12 ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))} ${Math.floor(1000 + Math.random() * 8999)}`,
          assignedAt: 'Just now',
          otp: String(Math.floor(1000 + Math.random() * 9000)),
        };
      }
      try {
        fireKitchenKOT({
          tableId: `DELIVERY-${order.channel}`,
          tableName: `${order.channel} Delivery (#${order.orderNumber})`,
          items: order.items,
          notes: `Online Delivery: ${order.customerName} (${order.customerPhone})`,
          restaurantName: targetRest,
        });
      } catch (err) {
        console.warn('Failed to auto-fire KOT for delivery order', err);
      }
    } else if (newStatus === 'FOOD_READY' && !order.preparedAt) {
      modified.preparedAt = now;
    } else if (newStatus === 'DISPATCHED' && !order.dispatchedAt) {
      modified.dispatchedAt = now;
    } else if (newStatus === 'DELIVERED' && !order.deliveredAt) {
      modified.deliveredAt = now;
    }

    return modified;
  });

  saveAggregatorOrders(updated, targetRest);
  return updated;
}

export function ingestAggregatorOrder(
  partialOrder: Partial<AggregatorOrderRecord>,
  restaurantName?: string
): AggregatorOrderRecord {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const current = getAggregatorOrders(targetRest);
  const channel = partialOrder.channel || 'ZOMATO';
  const orderNumber = `${channel.substring(0, 3)}-${Math.floor(1000 + Math.random() * 8999)}`;

  const newOrder: AggregatorOrderRecord = {
    id: `agg-${Date.now()}`,
    orderNumber,
    channel,
    customerName: partialOrder.customerName || 'Online Guest',
    customerPhone: partialOrder.customerPhone || '+91 98220 99999',
    deliveryAddress: partialOrder.deliveryAddress || 'Kothrud, Pune',
    items: partialOrder.items || [
      {
        id: 'm-1',
        name: 'Paneer Butter Masala',
        category: 'Main Course',
        price: 290,
        qty: 1,
        station: 'KITCHEN',
      },
    ],
    subtotal: partialOrder.subtotal || 290,
    tax: partialOrder.tax || 14.5,
    deliveryFee: partialOrder.deliveryFee || 35,
    totalAmount: partialOrder.totalAmount || 339.5,
    paymentMode: partialOrder.paymentMode || 'PAID_ONLINE',
    status: 'PLACED',
    placedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    instructions: partialOrder.instructions || 'Direct delivery',
    restaurantName: targetRest,
  };

  const updated = [newOrder, ...current];
  saveAggregatorOrders(updated, targetRest);
  return newOrder;
}

export function getAggregatorChannelsConfig(restaurantName?: string): AggregatorChannelConfig[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_aggregator_channels_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(DEFAULT_AGGREGATOR_CHANNELS));
      return DEFAULT_AGGREGATOR_CHANNELS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_AGGREGATOR_CHANNELS;
  }
}

export function saveAggregatorChannelsConfig(
  configs: AggregatorChannelConfig[],
  restaurantName?: string
): void {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_aggregator_channels_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(configs));
    broadcastEvent('ebiz_aggregator_channels_updated', { restaurantName: targetRest, configs });
  } catch (e) {
    console.error('Failed to save aggregator channels config', e);
  }
}

export function sync86dDishToAggregators(
  dishName: string,
  isAvailable: boolean,
  restaurantName?: string
): { syncedChannels: string[]; timestamp: string; dishName: string; isAvailable: boolean } {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const timestamp = new Date().toISOString();
  const syncedChannels = ['Zomato Partner Fleet API', 'Swiggy Merchant Gateway v2'];

  broadcastEvent('ebiz_86d_synced_to_aggregators', {
    restaurantName: targetRest,
    dishName,
    isAvailable,
    syncedChannels,
    timestamp,
  });

  return { syncedChannels, timestamp, dishName, isAvailable };
}

// ============================================================================
// PHASE 4: ENTERPRISE COMMISSARY REQUISITIONS & FINANCIALS (GSTR-1 & TALLY)
// ============================================================================

export interface CommissaryRequisitionItem {
  rawMaterialId: string;
  name: string;
  requestedQty: number;
  unit: string;
  dispatchedQty?: number;
}

export interface CommissaryRequisition {
  id: string;
  reqNumber: string; // e.g. "REQ-1049"
  outletName: string; // e.g. "Pune FC Road Outlet"
  restaurantName: string;
  items: CommissaryRequisitionItem[];
  status: 'PENDING' | 'APPROVED' | 'DISPATCHED' | 'RECEIVED' | 'REJECTED';
  createdAt: string;
  approvedAt?: string;
  dispatchedAt?: string;
  receivedAt?: string;
  notes?: string;
  requestedBy: string;
}

export const DEFAULT_COMMISSARY_REQUISITIONS: CommissaryRequisition[] = [
  {
    id: 'req-1',
    reqNumber: 'REQ-1082',
    outletName: 'Pune FC Road Outlet',
    restaurantName: 'Sai Hotel',
    items: [
      { rawMaterialId: 'ing-1', name: 'Paneer (Cottage Cheese)', requestedQty: 25, unit: 'kg' },
      { rawMaterialId: 'ing-6', name: 'Fresh Chicken Breast', requestedQty: 30, unit: 'kg' },
      { rawMaterialId: 'ing-8', name: 'Fresh Amul Cream', requestedQty: 10, unit: 'kg' },
    ],
    status: 'APPROVED',
    createdAt: new Date(Date.now() - 3600000 * 4).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    approvedAt: '2 hours ago',
    requestedBy: 'Vikram Patil (Branch Manager)',
    notes: 'Weekend dinner rush prep batch',
  },
  {
    id: 'req-2',
    reqNumber: 'REQ-1081',
    outletName: 'Swargate Express Outlet',
    restaurantName: 'Sai Hotel',
    items: [
      { rawMaterialId: 'ing-2', name: 'Basmati Rice (Royal)', requestedQty: 50, unit: 'kg' },
      { rawMaterialId: 'ing-5', name: 'Sunflower Cooking Oil', requestedQty: 30, unit: 'L' },
    ],
    status: 'RECEIVED',
    createdAt: 'Yesterday, 04:30 PM',
    receivedAt: 'Today, 09:15 AM',
    requestedBy: 'Amit Deshmukh (Floor Lead)',
    notes: 'Weekly pantry restock batch #88',
  },
];

export function getCommissaryRequisitions(restaurantName?: string): CommissaryRequisition[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_commissary_reqs_${cleanRestKey(targetRest)}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = DEFAULT_COMMISSARY_REQUISITIONS.map((r) => ({ ...r, restaurantName: targetRest }));
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_COMMISSARY_REQUISITIONS.map((r) => ({ ...r, restaurantName: targetRest }));
  }
}

export function saveCommissaryRequisitions(
  reqs: CommissaryRequisition[],
  restaurantName?: string
): void {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const key = `ebiz_commissary_reqs_${cleanRestKey(targetRest)}`;
  try {
    localStorage.setItem(key, JSON.stringify(reqs));
    broadcastEvent('ebiz_commissary_updated', { restaurantName: targetRest, requisitions: reqs });
  } catch (e) {
    console.error('Failed to save commissary requisitions', e);
  }
}

export function createCommissaryRequisition(
  req: Omit<CommissaryRequisition, 'id' | 'reqNumber' | 'createdAt' | 'status'>,
  restaurantName?: string
): CommissaryRequisition {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const current = getCommissaryRequisitions(targetRest);
  const newReq: CommissaryRequisition = {
    ...req,
    id: `req-${Date.now()}`,
    reqNumber: `REQ-${Math.floor(1000 + Math.random() * 8999)}`,
    status: 'PENDING',
    createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    restaurantName: targetRest,
  };
  const updated = [newReq, ...current];
  saveCommissaryRequisitions(updated, targetRest);
  return newReq;
}

export function updateCommissaryRequisitionStatus(
  reqId: string,
  newStatus: CommissaryRequisition['status'],
  restaurantName?: string
): CommissaryRequisition[] {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const current = getCommissaryRequisitions(targetRest);
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const updated = current.map((req) => {
    if (req.id !== reqId && req.reqNumber !== reqId) return req;

    const modified = { ...req, status: newStatus };
    if (newStatus === 'APPROVED') modified.approvedAt = now;
    if (newStatus === 'DISPATCHED') modified.dispatchedAt = now;
    if (newStatus === 'RECEIVED') {
      modified.receivedAt = now;
      try {
        const rawPantry = getRawMaterialInventory(targetRest);
        const history = getStockHistory(targetRest);
        const updatedRaw = [...rawPantry];
        const newHistoryEntries: StockHistoryRecord[] = [];

        req.items.forEach((item) => {
          const idx = updatedRaw.findIndex((r) => r.id === item.rawMaterialId || r.name.toLowerCase() === item.name.toLowerCase());
          if (idx !== -1) {
            const before = updatedRaw[idx].available;
            const after = Math.round((before + item.requestedQty) * 100) / 100;
            updatedRaw[idx] = {
              ...updatedRaw[idx],
              available: after,
              status: after <= updatedRaw[idx].minStock ? 'Low Stock' : 'In Stock',
            };
            newHistoryEntries.push({
              id: `H-COMM-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              dateTime: now,
              ingredient: item.name,
              movement: 'IN',
              quantity: item.requestedQty,
              unit: item.unit,
              before,
              after,
              notes: `Commissary Inward Delivery: ${req.reqNumber} for ${req.outletName}`,
              performedBy: 'Central Commissary Hub',
            });
          }
        });

        saveRawMaterialInventory(updatedRaw, targetRest);
        saveStockHistory([...newHistoryEntries, ...history], targetRest);
      } catch (err) {
        console.warn('Failed to replenish inventory on commissary receipt', err);
      }
    }
    return modified;
  });

  saveCommissaryRequisitions(updated, targetRest);
  return updated;
}

// ------------------- TALLY PRIME & ERP 9 XML EXPORT -------------------

export function exportTallyVouchersXML(restaurantName?: string): string {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const rawInvoices = getSettledInvoices(targetRest);
  const invoices = rawInvoices.length > 0 ? rawInvoices : [
    {
      id: 'inv-base-1',
      orderNumber: 'ORD-1082',
      table: 'T-01',
      covers: 4,
      subtotal: 1250,
      cgst: 31.25,
      sgst: 31.25,
      serviceCharge: 0,
      discount: 0,
      roundOff: 0.5,
      grandTotal: 1313,
      paymentMethod: 'UPI' as const,
      settledAt: new Date().toISOString(),
      restaurantName: targetRest,
      items: [
        { id: 'm-1', name: 'Paneer Butter Masala', price: 290, qty: 2, station: 'KITCHEN' as const, category: 'Main Course' },
        { id: 'm-6', name: 'Tandoori Garlic Naan', price: 60, qty: 4, station: 'TANDOOR' as const, category: 'Breads' },
      ],
    },
    {
      id: 'inv-base-2',
      orderNumber: 'ORD-1085',
      table: 'T-04',
      covers: 2,
      subtotal: 680,
      cgst: 17,
      sgst: 17,
      serviceCharge: 0,
      discount: 0,
      roundOff: 0,
      grandTotal: 714,
      paymentMethod: 'CARD' as const,
      settledAt: new Date().toISOString(),
      restaurantName: targetRest,
      items: [
        { id: 'm-8', name: 'Dum Biryani (Chicken)', price: 360, qty: 1, station: 'KITCHEN' as const, category: 'Main Course' },
        { id: 'm-10', name: 'Fresh Lime Soda (Sweet)', price: 90, qty: 2, station: 'BAR' as const, category: 'Beverages' },
      ],
    },
  ];

  let xml = `<?xml version="1.0" encoding="utf-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${targetRest} (ebiZ RestaurantOS)</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
`;

  invoices.forEach((inv) => {
    const voucherDate = (inv.settledAt || new Date().toISOString()).slice(0, 10).replace(/-/g, '');
    const taxable = inv.subtotal || Math.round(inv.grandTotal / 1.05);
    const cgst = inv.cgst || Math.round((taxable * 0.025) * 100) / 100;
    const sgst = inv.sgst || Math.round((taxable * 0.025) * 100) / 100;
    const total = inv.grandTotal;

    xml += `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Accounting Voucher View">
            <DATE>${voucherDate}</DATE>
            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${inv.orderNumber || inv.id}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${inv.paymentMethod === 'CASH' ? 'Cash in Hand' : 'ICICI Bank POS Collection'}</PARTYLEDGERNAME>
            <NARRATION>Table ${inv.table || 'Dine-In'} settlement via ${inv.paymentMethod} - ebiZ RestaurantOS</NARRATION>
            <EFFECTIVEDATE>${voucherDate}</EFFECTIVEDATE>
            
            <!-- Debit: Cash or Bank Ledger -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${inv.paymentMethod === 'CASH' ? 'Cash in Hand' : 'ICICI Bank POS Collection'}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-${total.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            
            <!-- Credit: Restaurant Food Sales -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Restaurant Food Sales (SAC 996331)</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${taxable.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            
            <!-- Credit: Output CGST 2.5% -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Output CGST @ 2.5%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${cgst.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            
            <!-- Credit: Output SGST 2.5% -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Output SGST @ 2.5%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${sgst.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>
`;
  });

  xml += `      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

  return xml;
}

// ------------------- GSTR-1 TAX RECONCILIATION EXPORT -------------------

export function exportGSTR1Report(restaurantName?: string): {
  b2b: { gstin: string; invoiceNo: string; date: string; taxable: number; cgst: number; sgst: number; total: number }[];
  b2cs: { pos: string; rate: number; taxable: number; cess: number }[];
  hsn: { hsnSac: string; desc: string; uqc: string; totalQty: number; totalValue: number; taxableValue: number; cgst: number; sgst: number }[];
  json: string;
  csv: string;
} {
  const targetRest = restaurantName || getActiveRestaurant()?.name || 'Sai Hotel';
  const rawInvoices = getSettledInvoices(targetRest);
  const invoices = rawInvoices.length > 0 ? rawInvoices : [
    {
      id: 'inv-base-1',
      orderNumber: 'ORD-1082',
      table: 'T-01',
      covers: 4,
      subtotal: 1250,
      cgst: 31.25,
      sgst: 31.25,
      serviceCharge: 0,
      discount: 0,
      roundOff: 0.5,
      grandTotal: 1313,
      paymentMethod: 'UPI' as const,
      settledAt: new Date().toISOString(),
      restaurantName: targetRest,
      items: [
        { id: 'm-1', name: 'Paneer Butter Masala', price: 290, qty: 2, station: 'KITCHEN' as const, category: 'Main Course' },
        { id: 'm-6', name: 'Tandoori Garlic Naan', price: 60, qty: 4, station: 'TANDOOR' as const, category: 'Breads' },
      ],
    },
    {
      id: 'inv-base-2',
      orderNumber: 'ORD-1085',
      table: 'T-04',
      covers: 2,
      subtotal: 680,
      cgst: 17,
      sgst: 17,
      serviceCharge: 0,
      discount: 0,
      roundOff: 0,
      grandTotal: 714,
      paymentMethod: 'CARD' as const,
      settledAt: new Date().toISOString(),
      restaurantName: targetRest,
      items: [
        { id: 'm-8', name: 'Dum Biryani (Chicken)', price: 360, qty: 1, station: 'KITCHEN' as const, category: 'Main Course' },
        { id: 'm-10', name: 'Fresh Lime Soda (Sweet)', price: 90, qty: 2, station: 'BAR' as const, category: 'Beverages' },
      ],
    },
  ];

  let totalTaxable = 0;
  let totalCGST = 0;
  let totalSGST = 0;
  let totalItemsCount = 0;

  const b2bList: { gstin: string; invoiceNo: string; date: string; taxable: number; cgst: number; sgst: number; total: number }[] = [];

  invoices.forEach((inv, idx) => {
    const taxable = inv.subtotal || Math.round(inv.grandTotal / 1.05);
    const cgst = inv.cgst || Math.round((taxable * 0.025) * 100) / 100;
    const sgst = inv.sgst || Math.round((taxable * 0.025) * 100) / 100;

    totalTaxable += taxable;
    totalCGST += cgst;
    totalSGST += sgst;
    totalItemsCount += (inv.items?.length || 2);

    if (idx % 4 === 0) {
      b2bList.push({
        gstin: `27AABC${1000 + idx}D1Z${idx}`,
        invoiceNo: inv.orderNumber || `INV-${1000 + idx}`,
        date: (inv.settledAt || new Date().toISOString()).slice(0, 10),
        taxable,
        cgst,
        sgst,
        total: inv.grandTotal,
      });
    }
  });

  const b2csList = [
    {
      pos: '27-Maharashtra',
      rate: 5,
      taxable: Math.round(totalTaxable * 100) / 100,
      cess: 0,
    },
  ];

  const hsnList = [
    {
      hsnSac: '996331',
      desc: 'Services provided by restaurants, cafes, and other eating establishments',
      uqc: 'NA',
      totalQty: totalItemsCount,
      totalValue: Math.round((totalTaxable + totalCGST + totalSGST) * 100) / 100,
      taxableValue: Math.round(totalTaxable * 100) / 100,
      cgst: Math.round(totalCGST * 100) / 100,
      sgst: Math.round(totalSGST * 100) / 100,
    },
  ];

  const reportJson = JSON.stringify(
    {
      gstin: '27AABCS1429E1Z8',
      fp: '112026',
      restaurantName: targetRest,
      generatedAt: new Date().toISOString(),
      b2b: b2bList,
      b2cs: b2csList,
      hsn: { data: hsnList },
    },
    null,
    2
  );

  const csvRows = [
    'Section,Invoice Number,Date,Customer GSTIN,Taxable Value,CGST (2.5%),SGST (2.5%),Total Invoice Value',
    ...b2bList.map((b) => `B2B,${b.invoiceNo},${b.date},${b.gstin},${b.taxable},${b.cgst},${b.sgst},${b.total}`),
    `B2C Small,Summary,Current Month,Unregistered,${totalTaxable.toFixed(2)},${totalCGST.toFixed(2)},${totalSGST.toFixed(2)},${(totalTaxable + totalCGST + totalSGST).toFixed(2)}`,
  ];

  return {
    b2b: b2bList,
    b2cs: b2csList,
    hsn: hsnList,
    json: reportJson,
    csv: csvRows.join('\n'),
  };
}

// ------------------- UPI SOUNDBOX WEBHOOK & VOICE SIMULATOR -------------------

export function simulateUPISoundboxChime(
  amount: number,
  bankName = 'Paytm Soundbox'
): { success: boolean; message: string; audioTriggered: boolean } {
  const formatted = amount.toLocaleString('en-IN');
  const message = `${bankName}: Received ₹${formatted} on UPI Payment`;

  let audioTriggered = false;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`${bankName}. Payment of ${amount} rupees received.`);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      audioTriggered = true;
    } catch {
      // Speech synthesis blocked or unavailable
    }
  }

  broadcastEvent('ebiz_upi_soundbox_alert', {
    amount,
    bankName,
    message,
    timestamp: new Date().toISOString(),
  });

  return { success: true, message, audioTriggered };
}
