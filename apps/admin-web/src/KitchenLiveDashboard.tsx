import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';

import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock3,
  Flame,
  LayoutGrid,
  RefreshCw,
  UtensilsCrossed,
  Wifi,
  WifiOff,
} from 'lucide-react';

import './KitchenLiveDashboard.css';

type TicketStatus =
  | 'NEW'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED';

interface KitchenTicketItem {
  id: string;
  quantity: number;
  orderItem: {
    id: string;
    quantity: number;
    notes?: string | null;
    menuItem: {
      id: string;
      name: string;
    };
  };
}

interface KitchenTicket {
  id: string;
  ticketNumber: string;
  restaurantId: string;
  branchId: string;
  status: TicketStatus;
  createdAt: string;
  startedAt?: string | null;
  readyAt?: string | null;
  servedAt?: string | null;

  branch?: {
    id: string;
    name: string;
  };

  order: {
    id: string;
    orderNumber: string;
    orderType: string;
    status: string;
    notes?: string | null;
    table?: {
      id: string;
      name: string;
    } | null;
  };

  items: KitchenTicketItem[];
}

const API_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000';

const RESTAURANT_ID =
  import.meta.env.VITE_RESTAURANT_ID ||
  '51ace8a5-8db7-4bae-a605-7474faf1484b';

const STATUS_LABELS: Record<TicketStatus, string> = {
  NEW: 'New Order',
  PREPARING: 'Preparing',
  READY: 'Ready',
  SERVED: 'Served',
  CANCELLED: 'Cancelled',
};

const NEXT_STATUS: Partial<Record<TicketStatus, TicketStatus>> = {
  NEW: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
};

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function elapsedMinutes(value: string, now: number): number {
  const created = new Date(value).getTime();

  if (!Number.isFinite(created)) {
    return 0;
  }

  return Math.max(0, Math.floor((now - created) / 60000));
}

function shortTicketNumber(value: string): string {
  if (!value) return 'KOT';

  return `KOT-${value.slice(-8).toUpperCase()}`;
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

      if (Array.isArray(message)) {
        return message.join(', ');
      }
    }
  } catch {
    // The backend might return an empty or non-JSON body.
  }

  return `Request failed (${response.status})`;
}

export default function KitchenLiveDashboard() {
  const [tickets, setTickets] = useState<KitchenTicket[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('ACTIVE');
  const [selectedBranch, setSelectedBranch] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchTickets = useCallback(async (silent = false) => {
    if (!silent) {
      setRefreshing(true);
    }

    try {
      const response = await fetch(
        `${API_URL}/api/v1/kitchen/tickets`,
        {
          headers: {
            'x-restaurant-id': RESTAURANT_ID,
          },
          cache: 'no-store',
        },
      );

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const data: unknown = await response.json();

      if (!Array.isArray(data)) {
        throw new Error('Unexpected Kitchen API response.');
      }

      setTickets(data as KitchenTicket[]);
      setLastUpdated(new Date());
      setError('');
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : 'Unable to connect to the Kitchen API.';

      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTickets();

    const refreshTimer = window.setInterval(() => {
      void fetchTickets(true);
    }, 5000);

    const clockTimer = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => {
      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);
    };
  }, [fetchTickets]);

  const branches = useMemo(() => {
    const map = new Map<string, string>();

    tickets.forEach((ticket) => {
      map.set(
        ticket.branchId,
        ticket.branch?.name || ticket.branchId,
      );
    });

    return Array.from(map.entries());
  }, [tickets]);

  const counts = useMemo(() => {
    return {
      all: tickets.length,
      new: tickets.filter((ticket) => ticket.status === 'NEW').length,
      preparing: tickets.filter(
        (ticket) => ticket.status === 'PREPARING',
      ).length,
      ready: tickets.filter(
        (ticket) => ticket.status === 'READY',
      ).length,
      served: tickets.filter(
        (ticket) => ticket.status === 'SERVED',
      ).length,
    };
  }, [tickets]);

  const visibleTickets = useMemo(() => {
    return tickets
      .filter((ticket) => {
        if (selectedBranch !== 'ALL') {
          if (ticket.branchId !== selectedBranch) {
            return false;
          }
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
        const priorities: Record<TicketStatus, number> = {
          NEW: 0,
          PREPARING: 1,
          READY: 2,
          SERVED: 3,
          CANCELLED: 4,
        };

        const difference =
          priorities[a.status] - priorities[b.status];

        if (difference !== 0) return difference;

        return (
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
        );
      });
  }, [tickets, selectedBranch, selectedStatus]);

  const updateStatus = async (ticket: KitchenTicket) => {
    const nextStatus = NEXT_STATUS[ticket.status];

    if (!nextStatus || updatingId !== null) {
      return;
    }

    setUpdatingId(ticket.id);
    setError('');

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

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      await fetchTickets(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to update the kitchen ticket.',
      );

      await fetchTickets(true);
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
    <div className="kds-live">
      <header className="kds-live-header">
        <div className="kds-live-brand">
          <div className="kds-live-brand-icon">
            <ChefHat size={26} />
          </div>

          <div>
            <div className="kds-live-brand-title">
              EBIZ RestaurantOS
            </div>

            <div className="kds-live-brand-subtitle">
              Kitchen Operations
            </div>
          </div>
        </div>

        <div className="kds-live-header-right">
          <span
            className={
              error
                ? 'kds-live-connection is-offline'
                : 'kds-live-connection is-online'
            }
          >
            {error ? <WifiOff size={15} /> : <Wifi size={15} />}

            {error ? 'Connection Issue' : 'Live Connected'}
          </span>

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
      </header>

      <main className="kds-live-main">
        <section className="kds-live-heading">
          <div>
            <span className="kds-live-eyebrow">
              LIVE RESTAURANT OPERATIONS
            </span>

            <h1>Kitchen Display System</h1>

            <p>
              View incoming orders, manage food preparation,
              and keep the kitchen synchronized.
            </p>
          </div>

          <div className="kds-live-sync">
            <Activity size={17} />

            {lastUpdated
              ? `Updated ${formatTime(lastUpdated.toISOString())}`
              : 'Connecting to kitchen...'}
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
              <span>New Orders</span>
              <strong>{counts.new}</strong>
            </div>
          </div>

          <div className="kds-live-stat">
            <div className="kds-live-stat-icon stat-preparing">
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
              <span>Ready</span>
              <strong>{counts.ready}</strong>
            </div>
          </div>
        </section>

        {error && (
          <div role="alert" className="kds-live-error">
            <WifiOff size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void fetchTickets()}
            >
              Retry
            </button>
          </div>
        )}

        <section className="kds-live-toolbar">
          <div className="kds-live-tabs">
            {statusOptions.map((option) => (
              <button
                type="button"
                key={option.value}
                className={
                  selectedStatus === option.value
                    ? 'kds-live-tab is-active'
                    : 'kds-live-tab'
                }
                onClick={() => setSelectedStatus(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Select kitchen branch"
            className="kds-live-select"
            value={selectedBranch}
            onChange={(event) =>
              setSelectedBranch(event.target.value)
            }
          >
            <option value="ALL">All Branches</option>

            {branches.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </section>

        {loading ? (
          <div className="kds-live-empty">
            <RefreshCw size={34} className="is-spinning" />
            <h3>Loading kitchen orders...</h3>
          </div>
        ) : visibleTickets.length === 0 ? (
          <div className="kds-live-empty">
            <UtensilsCrossed size={38} />

            <h3>No kitchen tickets found</h3>

            <p>
              Orders created from the POS will appear here
              automatically.
            </p>
          </div>
        ) : (
          <section className="kds-live-grid">
            {visibleTickets.map((ticket) => {
              const nextStatus = NEXT_STATUS[ticket.status];

              const minutes = elapsedMinutes(
                ticket.createdAt,
                now,
              );

              const itemCount = ticket.items.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );

              const style = {
                '--ticket-accent':
                  ticket.status === 'NEW'
                    ? '#dc2626'
                    : ticket.status === 'PREPARING'
                      ? '#ea580c'
                      : ticket.status === 'READY'
                        ? '#16a34a'
                        : '#64748b',
              } as CSSProperties;

              return (
                <article
                  key={ticket.id}
                  className="kds-live-ticket"
                  style={style}
                >
                  <div className="kds-live-ticket-top">
                    <div>
                      <div className="kds-live-ticket-label">
                        KITCHEN ORDER TICKET
                      </div>

                      <h2>
                        {shortTicketNumber(ticket.ticketNumber)}
                      </h2>
                    </div>

                    <span
                      className={`kds-live-badge status-${ticket.status.toLowerCase()}`}
                    >
                      {STATUS_LABELS[ticket.status]}
                    </span>
                  </div>

                  <div className="kds-live-ticket-info">
                    <span>
                      <UtensilsCrossed size={15} />

                      {ticket.order.table?.name ||
                        ticket.order.orderType}
                    </span>

                    <span>
                      <Clock3 size={15} />

                      {minutes} min ago
                    </span>
                  </div>

                  <div className="kds-live-ticket-branch">
                    {ticket.branch?.name || 'Restaurant Branch'}
                  </div>

                  <div className="kds-live-food">
                    {ticket.items.map((item) => (
                      <div
                        className="kds-live-food-row"
                        key={item.id}
                      >
                        <span className="kds-live-quantity">
                          {item.quantity}×
                        </span>

                        <div>
                          <strong>
                            {item.orderItem.menuItem.name}
                          </strong>

                          {item.orderItem.notes && (
                            <small>
                              {item.orderItem.notes}
                            </small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {ticket.order.notes && (
                    <div className="kds-live-note">
                      <strong>Kitchen Note</strong>
                      <span>{ticket.order.notes}</span>
                    </div>
                  )}

                  <div className="kds-live-ticket-bottom">
                    <div>
                      <strong>{itemCount} items</strong>

                      <span>
                        Received {formatTime(ticket.createdAt)}
                      </span>
                    </div>

                    {nextStatus ? (
                      <button
                        type="button"
                        className="kds-live-action"
                        disabled={updatingId !== null}
                        onClick={() => void updateStatus(ticket)}
                      >
                        {updatingId === ticket.id
                          ? 'Updating...'
                          : getActionLabel(ticket.status)}

                        {updatingId !== ticket.id && (
                          <ArrowRight size={17} />
                        )}
                      </button>
                    ) : (
                      <span className="kds-live-completed">
                        <CheckCircle2 size={17} />
                        {STATUS_LABELS[ticket.status]}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}