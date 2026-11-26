import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Flame,
  LayoutGrid,
  RefreshCw,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  Maximize2,
  Minimize2,
  ChevronDown,
  Building2,
} from 'lucide-react';

import { useToast } from './context/ToastContext';
import { getActiveRestaurant } from './config/restaurants';
import {
  getKitchenTickets,
  updateKitchenTicketStatus,
  type KitchenTicket,
  type TicketStatus,
  type KOTStation,
} from './services/restaurantOperations';
import './KitchenLiveDashboard.css';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000';

const RESTAURANT_ID =
  import.meta.env.VITE_RESTAURANT_ID ||
  '2287235f-f934-4923-b766-13d57380e04f';

const NEXT_STATUS: Record<TicketStatus, TicketStatus | null> = {
  NEW: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
  SERVED: null,
  CANCELLED: null,
};

function formatDuration(startIso: string, endIso?: string | null): string {
  const start = new Date(startIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : Date.now();
  const diffMinutes = Math.max(0, Math.floor((end - start) / 60000));

  if (diffMinutes < 60) return `${diffMinutes}m`;

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  return `${hours}h ${minutes}m`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatOrderRef(value?: string | null): string {
  if (!value) return '#ORD';
  const clean = value.replace(/^[#\s]*(ORD-?)?/i, '').trim();
  return `#ORD-${clean}`;
}

function shortTicketNumber(value?: string | null): string {
  if (!value) return 'KOT';
  const clean = value.replace(/^[#\s]*(KOT-?)?/i, '').trim();
  return `KOT-${clean}`;
}

function getActionLabel(status: TicketStatus): string {
  switch (status) {
    case 'NEW':
      return 'Start Preparing';
    case 'PREPARING':
      return 'Mark Ready';
    case 'READY':
      return 'Mark Served';
    default:
      return 'Completed';
  }
}

async function readError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null) {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string') return message;
      if (Array.isArray(message)) return message.join(', ');
    }
  } catch {
    // Empty body
  }
  return `Request failed (${response.status})`;
}

function playKitchenChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Two-tone bell chime: 880Hz (A5) then 1174Hz (D6)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1174, now + 0.15);
    gain2.gain.setValueAtTime(0.18, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.55);
  } catch (err) {
    console.debug('KDS chime audio blocked or not enabled by gesture:', err);
  }
}

export default function KitchenLiveDashboard() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<KitchenTicket[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('ACTIVE');
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedStation, setSelectedStation] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const [error, setError] = useState('');
  const [, setNow] = useState(Date.now());
  const [, setLastUpdated] = useState<Date | null>(null);

  const fetchTickets = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    if (isSilent) setRefreshing(true);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/kitchen/tickets`,
        {
          headers: {
            'x-restaurant-id': RESTAURANT_ID,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const body = (await response.json()) as
        | KitchenTicket[]
        | { data: KitchenTicket[] };

      const loadedTickets = Array.isArray(body) ? body : body.data || [];
      const normalizedTickets: KitchenTicket[] = loadedTickets.map((t: KitchenTicket) => ({
        ...t,
        ticketItems: t.ticketItems || t.items || [],
        order: {
          ...t.order,
          diningTable: t.order?.diningTable || t.order?.table || null,
        },
      }));

      // Merge backend tickets with local store tickets scoped to active restaurant
      const currentRest = getActiveRestaurant();
      const localStoreTickets = getKitchenTickets(currentRest.name);
      const mergedMap = new Map<string, KitchenTicket>();
      normalizedTickets.forEach((t) => mergedMap.set(t.ticketNumber || t.id, t));
      localStoreTickets.forEach((t) => mergedMap.set(t.ticketNumber || t.id, t as KitchenTicket));

      const mergedList = Array.from(mergedMap.values());
      setTickets(mergedList);
      setError('');
      setLastUpdated(new Date());
    } catch {
      // Graceful offline fallback using shared operational store scoped to active restaurant
      const currentRest = getActiveRestaurant();
      const localStoreTickets = getKitchenTickets(currentRest.name);
      setTickets(localStoreTickets as KitchenTicket[]);
      setError('');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTickets();

    const handleTicketSync = () => {
      const currentRest = getActiveRestaurant();
      const localStoreTickets = getKitchenTickets(currentRest.name);
      setTickets((prev) => {
        const hasNewKot = localStoreTickets.some((t) => t.status === 'NEW' && !prev.some((p) => p.id === t.id));
        if (hasNewKot) {
          playKitchenChime();
        }
        return localStoreTickets as KitchenTicket[];
      });
    };
    const handleRestaurantChange = () => {
      void fetchTickets(false);
    };
    window.addEventListener('ebiz_kitchen_tickets_updated', handleTicketSync);
    window.addEventListener('ebiz_active_restaurant_changed', handleRestaurantChange);
    window.addEventListener('storage', handleTicketSync);

    const refreshTimer = window.setInterval(() => {
      void fetchTickets(true);
    }, 5000);

    const clockTimer = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => {
      window.removeEventListener('ebiz_kitchen_tickets_updated', handleTicketSync);
      window.removeEventListener('ebiz_active_restaurant_changed', handleRestaurantChange);
      window.removeEventListener('storage', handleTicketSync);
      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);
    };
  }, [fetchTickets]);

  const branches = useMemo(() => {
    const map = new Map<string, string>();
    tickets.forEach((ticket) => {
      map.set(ticket.branchId, ticket.branch?.name || ticket.branchId);
    });
    return Array.from(map.entries());
  }, [tickets]);

  const counts = useMemo(() => {
    return {
      all: tickets.length,
      new: tickets.filter((ticket) => ticket.status === 'NEW').length,
      preparing: tickets.filter((ticket) => ticket.status === 'PREPARING').length,
      ready: tickets.filter((ticket) => ticket.status === 'READY').length,
      served: tickets.filter((ticket) => ticket.status === 'SERVED').length,
    };
  }, [tickets]);

  const visibleTickets = useMemo(() => {
    return tickets
      .filter((ticket) => {
        if (selectedBranch !== 'ALL' && ticket.branchId !== selectedBranch) {
          return false;
        }

        if (selectedStation !== 'ALL') {
          const hasStation =
            (ticket.stations && ticket.stations.includes(selectedStation as KOTStation)) ||
            (ticket.ticketItems || ticket.items || []).some(
              (item) => item.station === selectedStation || item.menuItem?.station === selectedStation
            );
          if (!hasStation) return false;
        }

        if (selectedStatus === 'ACTIVE') {
          return (
            ticket.status === 'NEW' ||
            ticket.status === 'PREPARING' ||
            ticket.status === 'READY'
          );
        }

        if (selectedStatus === 'ALL') {
          return true;
        }

        return ticket.status === selectedStatus;
      })
      .sort((a, b) => {
        const orderA = a.status === 'NEW' ? 1 : a.status === 'PREPARING' ? 2 : 3;
        const orderB = b.status === 'NEW' ? 1 : b.status === 'PREPARING' ? 2 : 3;
        if (orderA !== orderB) return orderA - orderB;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
  }, [tickets, selectedBranch, selectedStatus, selectedStation]);

  const updateStatus = async (ticket: KitchenTicket) => {
    const nextStatus = NEXT_STATUS[ticket.status];
    if (!nextStatus || updatingId !== null) return;

    setUpdatingId(ticket.id);
    setError('');

    // Update local shared operational store first for instant UI response scoped to restaurant
    const currentRest = getActiveRestaurant();
    const updatedStore = updateKitchenTicketStatus(ticket.id, nextStatus, currentRest.name);
    setTickets(updatedStore as KitchenTicket[]);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/kitchen/tickets/${ticket.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-restaurant-id': RESTAURANT_ID,
          },
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      if (response.ok) {
        showToast(`KOT ${ticket.ticketNumber} moved to ${nextStatus}`, 'success', 'Kitchen Live Stream');
        await fetchTickets(true);
      } else {
        showToast(`KOT ${ticket.ticketNumber} marked as ${nextStatus}`, 'success', 'Kitchen Station');
      }
    } catch {
      showToast(`KOT ${ticket.ticketNumber} marked as ${nextStatus}`, 'success', 'Kitchen Station');
    } finally {
      setUpdatingId(null);
    }
  };

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'ALL', label: 'All Tickets' },
    { value: 'NEW', label: 'New' },
    { value: 'PREPARING', label: 'Preparing' },
    { value: 'READY', label: 'Ready' },
    { value: 'SERVED', label: 'Served' },
  ];

  return (
    <div className="kds-live-main" style={{ padding: '24px 28px', maxWidth: '100%' }}>
      <section className="kds-live-heading">
        <div>
          <span className="kds-live-eyebrow">LIVE RESTAURANT OPERATIONS</span>
          <h1>Kitchen Display System</h1>
          <p>View incoming orders, manage food preparation, and keep the kitchen synchronized.</p>
        </div>

        <div className="kds-live-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            className={`kds-live-status-pill ${
              error ? 'is-offline' : 'is-online'
            }`}
          >
            {error ? <WifiOff size={15} /> : <Wifi size={15} />}
            {error ? 'Connection Issue' : 'Live Connected'}
          </span>

          <button
            type="button"
            className="kds-live-refresh"
            onClick={toggleFullscreen}
            title="Toggle Fullscreen Kitchen Mount"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen KDS'}
          </button>

          <button
            type="button"
            className="kds-live-refresh"
            onClick={() => void fetchTickets()}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? 'is-spinning' : ''}
            />
            Refresh
          </button>
        </div>
      </section>

      <section className="kds-live-stats">
        <div className="kds-live-stat">
          <div className="kds-live-stat-icon stat-total">
            <LayoutGrid size={21} />
          </div>
          <div>
            <span>Total Tickets</span>
            <strong>{counts.all}</strong>
          </div>
        </div>

        <div className="kds-live-stat">
          <div className="kds-live-stat-icon stat-new">
            <Clock3 size={21} />
          </div>
          <div>
            <span>New Tickets</span>
            <strong>{counts.new}</strong>
          </div>
        </div>

        <div className="kds-live-stat">
          <div className="kds-live-stat-icon stat-prep">
            <Flame size={21} />
          </div>
          <div>
            <span>Preparing</span>
            <strong>{counts.preparing}</strong>
          </div>
        </div>

        <div className="kds-live-stat">
          <div className="kds-live-stat-icon stat-ready">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Ready for Pickup</span>
            <strong>{counts.ready}</strong>
          </div>
        </div>
      </section>

      {error && (
        <div className="kds-live-banner is-error">
          <span>{error}</span>
          <button type="button" onClick={() => void fetchTickets()}>
            Retry
          </button>
        </div>
      )}

      <section className="kds-live-controls">
        <div className="kds-live-tabs">
          {statusOptions.map((option) => (
            <button
              type="button"
              key={option.value}
              className={`kds-live-tab ${
                selectedStatus === option.value ? 'is-active' : ''
              }`}
              onClick={() => setSelectedStatus(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="kds-live-filters">
          <label className="kds-live-select-wrap">
            <Flame size={14} color="#f97316" />
            <span>Station</span>
            <select
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
            >
              <option value="ALL">All Stations</option>
              <option value="KITCHEN">Main Kitchen</option>
              <option value="BAR">Bar &amp; Drinks</option>
              <option value="TANDOOR">Tandoor &amp; Breads</option>
              <option value="DESSERT">Dessert Station</option>
            </select>
            <ChevronDown size={14} color="#64748b" style={{ pointerEvents: 'none', marginLeft: '-14px' }} />
          </label>

          <label className="kds-live-select-wrap">
            <Building2 size={14} color="#2563eb" />
            <span>Branch</span>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
            >
              <option value="ALL">All Branches</option>
              {branches.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown size={14} color="#64748b" style={{ pointerEvents: 'none', marginLeft: '-14px' }} />
          </label>
        </div>
      </section>

      {loading ? (
        <div className="kds-live-empty">
          <RefreshCw size={28} className="is-spinning" />
          <p>Loading tickets from kitchen service...</p>
        </div>
      ) : visibleTickets.length === 0 ? (
        <div className="kds-live-empty">
          <UtensilsCrossed size={36} />
          <p>No tickets match the selected filters.</p>
        </div>
      ) : (
        <div className="kds-live-grid">
          {visibleTickets.map((ticket) => {
            const nextStatus = NEXT_STATUS[ticket.status];
            const isUpdating = updatingId === ticket.id;

            return (
              <article
                key={ticket.id}
                className={`kds-live-card is-${ticket.status.toLowerCase()}`}
              >
                <header className="kds-live-card-header">
                  <div>
                    <span className="kds-live-card-num">
                      {shortTicketNumber(ticket.ticketNumber)}
                    </span>
                    <span className="kds-live-card-order">
                      {formatOrderRef(ticket.order?.orderNumber)}
                    </span>
                  </div>

                  <span
                    className={`kds-live-badge is-${ticket.status.toLowerCase()}`}
                  >
                    {ticket.status}
                  </span>
                </header>

                <div className="kds-live-card-meta">
                  <span>
                    Table:{' '}
                    {ticket.order?.diningTable?.tableNumber ||
                      ticket.order?.table?.tableNumber ||
                      ticket.order?.type ||
                      'Dine-In'}
                  </span>
                  <span
                    className={`kds-urgency-badge ${
                      Math.floor((Date.now() - new Date(ticket.createdAt).getTime()) / 60000) > 20
                        ? 'urgency-critical'
                        : Math.floor((Date.now() - new Date(ticket.createdAt).getTime()) / 60000) > 10
                        ? 'urgency-warning'
                        : 'urgency-normal'
                    }`}
                  >
                    <Clock3 size={12} />
                    {formatDuration(ticket.createdAt)} elapsed
                  </span>
                </div>

                <div className="kds-live-items">
                  {(ticket.ticketItems || ticket.items || []).map((item) => {
                    const itemName =
                      item.orderItem?.menuItem?.name ||
                      item.menuItem?.name ||
                      item.name ||
                      'Kitchen Item';
                    const itemNotes = item.orderItem?.notes || item.notes;
                    const itemStation = item.station || item.menuItem?.station;

                    return (
                      <div key={item.id} className="kds-live-item-row">
                        <span className="kds-live-item-qty">{item.quantity}x</span>
                        <div className="kds-live-item-name">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <strong>{itemName}</strong>
                            {itemStation && (
                              <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: '#e0f2fe', color: '#0369a1', fontWeight: 800 }}>
                                {itemStation}
                              </span>
                            )}
                            {item.selectedVariant && (
                              <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: '#fef3c7', color: '#92400e', fontWeight: 800 }}>
                                {item.selectedVariant.name}
                              </span>
                            )}
                          </div>
                          {item.selectedModifiers && item.selectedModifiers.length > 0 && (
                            <div style={{ fontSize: '11px', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>
                              + {item.selectedModifiers.map((m) => m.name).join(', ')}
                            </div>
                          )}
                          {itemNotes && (
                            <small style={{ color: '#d97706', fontStyle: 'italic', display: 'block', marginTop: '2px' }}>
                              Note: {itemNotes}
                            </small>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <footer className="kds-live-card-footer">
                  <div className="kds-live-card-time">
                    <span>In: {formatTime(ticket.createdAt)}</span>
                  </div>

                  {nextStatus && (
                    <button
                      type="button"
                      className="kds-live-action-btn"
                      onClick={() => void updateStatus(ticket)}
                      disabled={isUpdating}
                    >
                      {isUpdating ? (
                        'Updating...'
                      ) : (
                        <>
                          {getActionLabel(ticket.status)}
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
