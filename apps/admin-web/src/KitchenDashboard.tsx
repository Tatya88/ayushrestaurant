import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  ChefHat,
  Clock3,
  RotateCcw,
  Search,
  Store,
  Ban,
  Tag,
} from 'lucide-react';
import { useToast } from './context/ToastContext';
import './KitchenDashboard.css';

type Branch = 'pune' | 'mumbai' | 'nashik';
type BranchFilter = Branch | 'all';
type Status = 'new' | 'preparing' | 'ready' | 'served';
type StatusFilter = Status | 'all';
type Priority = 'normal' | 'urgent';

interface KotItem {
  name: string;
  quantity: number;
  station: 'Curry' | 'Tandoor' | 'Chinese' | 'Beverage';
  note?: string;
}

interface Kot {
  id: string;
  orderNumber: string;
  branch: Branch;
  table: string;
  type: 'Dine In' | 'Takeaway' | 'Delivery';
  status: Status;
  priority: Priority;
  createdAt: number;
  items: KotItem[];
}

interface StockoutItem {
  name: string;
  category: string;
  inStock: boolean;
  station: string;
}

const branchNames: Record<Branch, string> = {
  pune: 'Pune FC Road',
  mumbai: 'Mumbai Bandra',
  nashik: 'Nashik College Rd',
};

const statusNames: Record<Status, string> = {
  new: 'New Order',
  preparing: 'Preparing',
  ready: 'Ready',
  served: 'Served',
};

const initialStockouts: StockoutItem[] = [
  { name: 'Paneer Butter Masala', category: 'Main Course', inStock: true, station: 'Curry Station' },
  { name: 'Butter Chicken Special', category: 'Main Course', inStock: true, station: 'Curry Station' },
  { name: 'Tandoori Garlic Naan', category: 'Breads', inStock: true, station: 'Tandoor Station' },
  { name: 'Dum Biryani (Chicken)', category: 'Rice', inStock: false, station: 'Biryani Handi' }, // 86'd
  { name: 'Gulab Jamun with Rabri', category: 'Dessert', inStock: false, station: 'Pantry' }, // 86'd
  { name: 'Crispy Veg Spring Roll', category: 'Starters', inStock: true, station: 'Chinese Station' },
];

function initialTickets(): Kot[] {
  const base = Date.now();

  return [
    {
      id: 'KOT-2041',
      orderNumber: '#1041',
      branch: 'pune',
      table: 'T-04',
      type: 'Dine In',
      status: 'new',
      priority: 'urgent',
      createdAt: base - 22 * 60 * 1000, // 22 mins ago -> SLA Breached
      items: [
        { name: 'Paneer Butter Masala', quantity: 2, station: 'Curry', note: 'Medium spicy' },
        { name: 'Butter Naan', quantity: 4, station: 'Tandoor' },
        { name: 'Jeera Rice', quantity: 1, station: 'Curry' },
      ],
    },
    {
      id: 'KOT-2042',
      orderNumber: '#1042',
      branch: 'pune',
      table: 'T-09',
      type: 'Dine In',
      status: 'preparing',
      priority: 'normal',
      createdAt: base - 14 * 60 * 1000, // 14 mins ago -> Delayed
      items: [
        { name: 'Veg Crispy', quantity: 1, station: 'Chinese', note: 'Extra crispy' },
        { name: 'Dal Tadka', quantity: 1, station: 'Curry' },
        { name: 'Tandoori Roti', quantity: 3, station: 'Tandoor' },
      ],
    },
    {
      id: 'KOT-2043',
      orderNumber: '#1043',
      branch: 'mumbai',
      table: 'T-14',
      type: 'Dine In',
      status: 'ready',
      priority: 'normal',
      createdAt: base - 6 * 60 * 1000, // 6 mins ago -> Normal
      items: [
        { name: 'Chicken Biryani Handi', quantity: 1, station: 'Curry' },
        { name: 'Raita', quantity: 1, station: 'Curry' },
      ],
    },
    {
      id: 'KOT-2044',
      orderNumber: '#1044',
      branch: 'nashik',
      table: 'T-02',
      type: 'Takeaway',
      status: 'new',
      priority: 'urgent',
      createdAt: base - 2 * 60 * 1000,
      items: [
        { name: 'Veg Hakka Noodles', quantity: 2, station: 'Chinese' },
        { name: 'Paneer Chilli Dry', quantity: 1, station: 'Chinese', note: 'Less oil' },
      ],
    },
    {
      id: 'KOT-2045',
      orderNumber: '#1045',
      branch: 'mumbai',
      table: 'T-07',
      type: 'Dine In',
      status: 'served',
      priority: 'normal',
      createdAt: base - 35 * 60 * 1000,
      items: [
        { name: 'Special Thali', quantity: 3, station: 'Curry' },
        { name: 'Gulab Jamun', quantity: 3, station: 'Beverage' },
      ],
    },
  ];
}

function playKitchenChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Audio context prevented by browser autoplay policy
  }
}

function formatElapsed(createdAt: number, now: number): string {
  const totalSeconds = Math.max(0, Math.floor((now - createdAt) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function getNextStatus(status: Status): Status | null {
  switch (status) {
    case 'new':
      return 'preparing';
    case 'preparing':
      return 'ready';
    case 'ready':
      return 'served';
    default:
      return null;
  }
}

function getActionLabel(status: Status): string {
  switch (status) {
    case 'new':
      return 'Start Preparing';
    case 'preparing':
      return 'Mark Ready';
    case 'ready':
      return 'Mark Served';
    default:
      return 'Completed';
  }
}

export default function KitchenDashboard() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<Kot[]>(initialTickets);
  const [branch, setBranch] = useState<BranchFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [stationFilter, setStationFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [now, setNow] = useState(Date.now());
  const [stockouts, setStockouts] = useState<StockoutItem[]>(initialStockouts);
  const [showStockoutModal, setShowStockoutModal] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const counts = useMemo(() => {
    const selectedTickets = tickets.filter(
      (ticket) => branch === 'all' || ticket.branch === branch,
    );

    return {
      all: selectedTickets.length,
      new: selectedTickets.filter((t) => t.status === 'new').length,
      preparing: selectedTickets.filter((t) => t.status === 'preparing').length,
      ready: selectedTickets.filter((t) => t.status === 'ready').length,
      served: selectedTickets.filter((t) => t.status === 'served').length,
    };
  }, [tickets, branch]);

  const visibleTickets = useMemo(() => {
    const q = search.trim().toLowerCase();

    return tickets
      .filter((ticket) => {
        const matchingBranch = branch === 'all' || ticket.branch === branch;
        const matchingStatus = statusFilter === 'all' || ticket.status === statusFilter;
        const matchingStation =
          stationFilter === 'all' || ticket.items.some((i) => i.station.toLowerCase() === stationFilter.toLowerCase());
        const matchingSearch =
          !q ||
          ticket.orderNumber.toLowerCase().includes(q) ||
          ticket.table.toLowerCase().includes(q) ||
          branchNames[ticket.branch].toLowerCase().includes(q) ||
          ticket.items.some((item) => item.name.toLowerCase().includes(q));

        return matchingBranch && matchingStatus && matchingStation && matchingSearch;
      })
      .sort((a, b) => {
        if (a.priority !== b.priority) {
          return a.priority === 'urgent' ? -1 : 1;
        }
        return a.createdAt - b.createdAt;
      });
  }, [tickets, branch, statusFilter, stationFilter, search]);

  function advanceTicket(id: string) {
    playKitchenChime();
    setTickets((current) =>
      current.map((ticket) => {
        if (ticket.id !== id) return ticket;
        const nextStatus = getNextStatus(ticket.status);
        if (nextStatus) {
          showToast(
            `KOT ${ticket.orderNumber} (${ticket.table}) moved to ${statusNames[nextStatus]}`,
            nextStatus === 'ready' ? 'success' : 'info',
            '👨‍🍳 Kitchen Update'
          );
          return { ...ticket, status: nextStatus };
        }
        return ticket;
      }),
    );
  }

  function handleToggleStockout(itemName: string) {
    setStockouts((prev) =>
      prev.map((item) => {
        if (item.name === itemName) {
          const newState = !item.inStock;
          showToast(
            `${item.name} is now marked ${newState ? 'IN STOCK' : '86\'d SOLD OUT'} across Captain POS!`,
            newState ? 'success' : 'warning',
            'Kitchen Inventory Status'
          );
          return { ...item, inStock: newState };
        }
        return item;
      })
    );
  }

  function resetTickets() {
    setTickets(initialTickets());
    setStatusFilter('all');
    setStationFilter('all');
    setSearch('');
    setNow(Date.now());
    showToast('Kitchen display tickets reset to demo defaults', 'info');
  }

  const filters: StatusFilter[] = ['all', 'new', 'preparing', 'ready', 'served'];

  return (
    <div className="kds-content" style={{ padding: '24px 28px', maxWidth: '100%' }}>
      <div className="kds-heading">
        <div>
          <span className="kds-eyebrow">HEAD CHEF PRODUCTION DISPATCH</span>
          <h1>Kitchen Display System (KDS)</h1>
          <p>Real-time ticket bump bar with progressive SLA alert escalation and 86'd stockout controls.</p>
        </div>

        <div className="kds-heading-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {/* 86'd Stockout Button */}
          <button
            type="button"
            onClick={() => setShowStockoutModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '10px',
              background: '#fee2e2',
              color: '#dc2626',
              border: '1px solid #fca5a5',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Ban size={15} /> 86'd Item Controls ({stockouts.filter((i) => !i.inStock).length} Sold Out)
          </button>

          <label className="kds-select-field">
            <Store size={17} />
            <select
              aria-label="Filter by branch"
              value={branch}
              onChange={(event) => setBranch(event.target.value as BranchFilter)}
            >
              <option value="all">All Branches</option>
              <option value="pune">Pune FC Road</option>
              <option value="mumbai">Mumbai Bandra</option>
              <option value="nashik">Nashik College Rd</option>
            </select>
          </label>
        </div>
      </div>

      {/* Station Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
        {['All Stations', 'Curry', 'Tandoor', 'Chinese', 'Beverage'].map((stn) => {
          const val = stn === 'All Stations' ? 'all' : stn;
          const isSelected = stationFilter === val;
          return (
            <button
              key={stn}
              type="button"
              onClick={() => setStationFilter(val)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: isSelected ? '1px solid #e52432' : '1px solid #cbd5e1',
                background: isSelected ? '#e52432' : '#ffffff',
                color: isSelected ? '#ffffff' : '#475569',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Tag size={12} style={{ display: 'inline', marginRight: '4px' }} />
              {stn}
            </button>
          );
        })}
      </div>

      <div className="kds-filters-row">
        <div className="kds-status-filter-pills">
          {filters.map((filter) => {
            const count = counts[filter];
            const active = statusFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                className={`kds-pill ${active ? 'active' : ''}`}
                onClick={() => setStatusFilter(filter)}
              >
                <span>{filter === 'all' ? 'All Orders' : statusNames[filter]}</span>
                <strong>{count}</strong>
              </button>
            );
          })}
        </div>

        <div className="kds-controls">
          <label className="kds-search-field">
            <Search size={16} />
            <input
              placeholder="Search table, order #, or dish..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search kitchen tickets"
            />
          </label>

          <button
            type="button"
            className="kds-btn secondary"
            onClick={resetTickets}
            aria-label="Reset tickets"
            title="Reset to demo baseline"
          >
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </div>

      {/* Ticket Grid */}
      <div className="kds-grid">
        {visibleTickets.map((ticket) => {
          const elapsedSeconds = Math.max(0, Math.floor((now - ticket.createdAt) / 1000));
          const elapsedMinutes = Math.floor(elapsedSeconds / 60);

          // SLA threshold status
          const isSlaBreached = elapsedMinutes >= 20 && ticket.status !== 'served';
          const isSlaWarning = elapsedMinutes >= 10 && elapsedMinutes < 20 && ticket.status !== 'served';

          return (
            <div
              key={ticket.id}
              className={`kds-card ${ticket.status}`}
              style={{
                borderTop: isSlaBreached
                  ? '4px solid #ef4444'
                  : isSlaWarning
                  ? '4px solid #f59e0b'
                  : '4px solid #10b981',
                boxShadow: isSlaBreached ? '0 0 14px rgba(239, 68, 68, 0.35)' : undefined,
              }}
            >
              <div className="kds-card-header">
                <div>
                  <div className="kds-card-eyebrow">
                    <span>{branchNames[ticket.branch]}</span>
                    <span>·</span>
                    <span>{ticket.type}</span>
                  </div>
                  <strong className="kds-card-title">{ticket.table}</strong>
                  <div className="kds-card-sub">{ticket.orderNumber}</div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  {/* SLA Badge */}
                  <span
                    className={`kds-timer-badge ${isSlaBreached ? 'sla-badge-urgent' : ''}`}
                    style={{
                      background: isSlaBreached ? '#fee2e2' : isSlaWarning ? '#fef3c7' : '#ecfdf5',
                      color: isSlaBreached ? '#dc2626' : isSlaWarning ? '#d97706' : '#15803d',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Clock3 size={12} />
                    {formatElapsed(ticket.createdAt, now)}
                  </span>

                  {isSlaBreached && (
                    <small style={{ color: '#dc2626', fontWeight: 800, fontSize: '10px' }}>
                      ⚠️ SLA BREACHED
                    </small>
                  )}
                  {isSlaWarning && (
                    <small style={{ color: '#d97706', fontWeight: 700, fontSize: '10px' }}>
                      ⏳ DELAY RISK
                    </small>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="kds-card-items">
                {ticket.items.map((item, index) => (
                  <div key={index} className="kds-card-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong className="qty">{item.quantity}x</strong>
                        <span className="dish">{item.name}</span>
                      </div>
                      {item.note && <span className="item-note" style={{ display: 'block', fontSize: '11px', color: '#b91c1c' }}>* {item.note}</span>}
                    </div>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        background: '#f1f5f9',
                        color: '#475569',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.station}
                    </span>
                  </div>
                ))}
              </div>

              {/* Actions Footer */}
              <div className="kds-card-footer">
                <span className={`kds-status-tag ${ticket.status}`}>
                  {statusNames[ticket.status]}
                </span>

                {ticket.status !== 'served' && (
                  <button
                    type="button"
                    className="kds-action-btn"
                    onClick={() => advanceTicket(ticket.id)}
                    style={{
                      background: ticket.status === 'ready' ? '#10b981' : '#0f172a',
                    }}
                  >
                    {ticket.status === 'ready' ? <CheckCheck size={16} /> : <Check size={16} />}
                    {getActionLabel(ticket.status)}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visibleTickets.length === 0 && (
        <div className="kds-empty-state" style={{ padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', marginTop: '20px' }}>
          <ChefHat size={40} style={{ margin: '0 auto 12px', color: '#94a3b8' }} />
          <h3 style={{ margin: 0, color: '#334155' }}>No tickets matching active filters</h3>
          <p style={{ color: '#64748b', fontSize: '14px' }}>All orders for this station have been prepared or fulfilled.</p>
        </div>
      )}

      {/* Chef 86'd Stockout Modal */}
      {showStockoutModal && (
        <div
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
            className="modal-animate-enter"
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '560px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Kitchen Stockout Controls (86'd Items)
                </h3>
                <small style={{ color: '#64748b' }}>
                  Toggle unavailable items. Instantly blocks Captain tablets from punching new orders.
                </small>
              </div>
              <button
                type="button"
                onClick={() => setShowStockoutModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px', overflowY: 'auto' }}>
              {stockouts.map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: item.inStock ? '#e2e8f0' : '#fca5a5',
                    background: item.inStock ? '#f8fafc' : '#fff5f5',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '14px', color: item.inStock ? '#0f172a' : '#dc2626' }}>
                      {item.name}
                    </strong>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {item.category} · {item.station}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStockout(item.name)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      border: 'none',
                      background: item.inStock ? '#10b981' : '#ef4444',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {item.inStock ? 'In Stock (Active)' : "86'd (Sold Out)"}
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setShowStockoutModal(false)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  background: '#0f172a',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
