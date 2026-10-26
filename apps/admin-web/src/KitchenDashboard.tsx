
import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  ChefHat,
  Clock3,
  Flame,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Search,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import './KitchenDashboard.css';

type Branch = 'pune' | 'mumbai' | 'nashik';
type BranchFilter = Branch | 'all';
type Status = 'new' | 'preparing' | 'ready' | 'served';
type StatusFilter = Status | 'all';
type Priority = 'normal' | 'urgent';

interface KotItem {
  name: string;
  quantity: number;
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

const branchNames: Record<Branch, string> = {
  pune: 'Pune',
  mumbai: 'Mumbai',
  nashik: 'Nashik',
};

const statusNames: Record<Status, string> = {
  new: 'New',
  preparing: 'Preparing',
  ready: 'Ready',
  served: 'Served',
};

const initialTickets = (): Kot[] => {
  const now = Date.now();

  return [
    {
      id: 'kot-101',
      orderNumber: 'KOT-0101',
      branch: 'pune',
      table: 'Table 05',
      type: 'Dine In',
      status: 'new',
      priority: 'urgent',
      createdAt: now - 17 * 60000,
      items: [
        { name: 'Paneer Butter Masala', quantity: 2, note: 'Less spicy' },
        { name: 'Butter Naan', quantity: 4 },
        { name: 'Jeera Rice', quantity: 1 },
      ],
    },
    {
      id: 'kot-102',
      orderNumber: 'KOT-0102',
      branch: 'mumbai',
      table: 'Table 12',
      type: 'Dine In',
      status: 'preparing',
      priority: 'normal',
      createdAt: now - 12 * 60000,
      items: [
        { name: 'Veg Biryani', quantity: 2 },
        { name: 'Masala Papad', quantity: 2 },
        { name: 'Sweet Lassi', quantity: 2 },
      ],
    },
    {
      id: 'kot-103',
      orderNumber: 'KOT-0103',
      branch: 'nashik',
      table: 'Takeaway 03',
      type: 'Takeaway',
      status: 'new',
      priority: 'normal',
      createdAt: now - 4 * 60000,
      items: [
        { name: 'Veg Kolhapuri', quantity: 1 },
        { name: 'Tandoori Roti', quantity: 3 },
      ],
    },
    {
      id: 'kot-104',
      orderNumber: 'KOT-0104',
      branch: 'pune',
      table: 'Table 08',
      type: 'Dine In',
      status: 'ready',
      priority: 'normal',
      createdAt: now - 21 * 60000,
      items: [
        { name: 'Masala Dosa', quantity: 2 },
        { name: 'Filter Coffee', quantity: 2 },
      ],
    },
    {
      id: 'kot-105',
      orderNumber: 'KOT-0105',
      branch: 'mumbai',
      table: 'Delivery',
      type: 'Delivery',
      status: 'preparing',
      priority: 'urgent',
      createdAt: now - 25 * 60000,
      items: [
        { name: 'Dal Tadka', quantity: 2 },
        { name: 'Steamed Rice', quantity: 2 },
        { name: 'Garlic Naan', quantity: 5, note: 'Pack separately' },
      ],
    },
    {
      id: 'kot-106',
      orderNumber: 'KOT-0106',
      branch: 'nashik',
      table: 'Table 04',
      type: 'Dine In',
      status: 'new',
      priority: 'normal',
      createdAt: now - 2 * 60000,
      items: [
        { name: 'Pav Bhaji', quantity: 3 },
        { name: 'Fresh Lime Soda', quantity: 3 },
      ],
    },
    {
      id: 'kot-107',
      orderNumber: 'KOT-0107',
      branch: 'pune',
      table: 'Table 02',
      type: 'Dine In',
      status: 'served',
      priority: 'normal',
      createdAt: now - 36 * 60000,
      items: [
        { name: 'Veg Thali', quantity: 2 },
      ],
    },
  ];
};

function formatElapsed(createdAt: number, now: number): string {
  const totalSeconds = Math.max(
    0,
    Math.floor((now - createdAt) / 1000),
  );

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
  const [tickets, setTickets] = useState<Kot[]>(initialTickets);
  const [branch, setBranch] = useState<BranchFilter>('all');
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [now, setNow] = useState(Date.now());
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      preparing: selectedTickets.filter(
        (t) => t.status === 'preparing',
      ).length,
      ready: selectedTickets.filter(
        (t) => t.status === 'ready',
      ).length,
      served: selectedTickets.filter(
        (t) => t.status === 'served',
      ).length,
    };
  }, [tickets, branch]);

  const visibleTickets = useMemo(() => {
    const q = search.trim().toLowerCase();

    return tickets
      .filter((ticket) => {
        const matchingBranch =
          branch === 'all' || ticket.branch === branch;

        const matchingStatus =
          statusFilter === 'all' || ticket.status === statusFilter;

        const matchingSearch =
          !q ||
          ticket.orderNumber.toLowerCase().includes(q) ||
          ticket.table.toLowerCase().includes(q) ||
          branchNames[ticket.branch].toLowerCase().includes(q) ||
          ticket.items.some((item) =>
            item.name.toLowerCase().includes(q),
          );

        return matchingBranch && matchingStatus && matchingSearch;
      })
      .sort((a, b) => {
        if (a.priority !== b.priority) {
          return a.priority === 'urgent' ? -1 : 1;
        }

        return a.createdAt - b.createdAt;
      });
  }, [tickets, branch, statusFilter, search]);

  function advanceTicket(id: string) {
    setTickets((current) =>
      current.map((ticket) => {
        if (ticket.id !== id) return ticket;

        const nextStatus = getNextStatus(ticket.status);

        return nextStatus
          ? { ...ticket, status: nextStatus }
          : ticket;
      }),
    );
  }

  function resetTickets() {
    setTickets(initialTickets());
    setStatusFilter('all');
    setSearch('');
    setNow(Date.now());
  }

  const filters: StatusFilter[] = [
    'all',
    'new',
    'preparing',
    'ready',
    'served',
  ];

  return (
    <div className="kds-app">
      {sidebarOpen && (
        <button
          type="button"
          className="kds-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`kds-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="kds-brand">
          <span className="kds-brand-icon">
            <ChefHat size={25} />
          </span>

          <div>
            <strong>EBIZ</strong>
            <small>RestaurantOS</small>
          </div>

          <button
            type="button"
            className="kds-close"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="kds-workspace-label">
          KITCHEN WORKSPACE
        </div>

        <div className="kds-sidebar-restaurant">
          <Store size={20} />
          <span>
            <strong>Sai Hotel Group</strong>
            <small>Kitchen Operations</small>
          </span>
        </div>

        <nav className="kds-sidebar-nav" aria-label="Kitchen menu">
          <button type="button" className="active">
            <LayoutDashboard size={19} />
            Kitchen Board
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter('new');
              setSidebarOpen(false);
            }}
          >
            <Bell size={19} />
            New Orders
            {counts.new > 0 && <span>{counts.new}</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter('preparing');
              setSidebarOpen(false);
            }}
          >
            <Flame size={19} />
            Preparing
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter('ready');
              setSidebarOpen(false);
            }}
          >
            <CheckCheck size={19} />
            Ready Orders
          </button>
        </nav>

        <div className="kds-sidebar-bottom">
          <div className="kds-demo-notice">
            <strong>Demo Kitchen</strong>
            <p>
              This board uses sample orders. Changes are not
              sent to the POS or database.
            </p>
          </div>

          <div className="kds-user">
            <span>KC</span>
            <div>
              <strong>Kitchen Staff</strong>
              <small>Kitchen Operator</small>
            </div>
          </div>
        </div>
      </aside>

      <div className="kds-main">
        <header className="kds-topbar">
          <div className="kds-topbar-left">
            <button
              type="button"
              className="kds-mobile-menu"
              aria-label="Open kitchen navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <span>Kitchen / Order Board</span>
          </div>

          <div className="kds-topbar-right">
            <span className="kds-demo-pill">
              <span /> Demo Mode
            </span>

            <div className="kds-topbar-user">KC</div>
          </div>
        </header>

        <main className="kds-content">
          <div className="kds-heading">
            <div>
              <span className="kds-eyebrow">
                LIVE-STYLE KITCHEN BOARD
              </span>
              <h1>Kitchen Display</h1>
              <p>
                Organize incoming orders, preparation and food pickup.
              </p>
            </div>

            <div className="kds-heading-actions">
              <label className="kds-select-field">
                <Store size={17} />
                <select
                  aria-label="Filter by branch"
                  value={branch}
                  onChange={(event) =>
                    setBranch(event.target.value as BranchFilter)
                  }
                >
                  <option value="all">All Branches</option>
                  <option value="pune">Pune Branch</option>
                  <option value="mumbai">Mumbai Branch</option>
                  <option value="nashik">Nashik Branch</option>
                </select>
              </label>

              <button
                className="kds-reset-button"
                type="button"
                onClick={resetTickets}
              >
                <RotateCcw size={16} />
                Reset Demo
              </button>
            </div>
          </div>

          <section className="kds-intro">
            <div className="kds-intro-icon">
              <UtensilsCrossed size={28} />
            </div>

            <div>
              <h2>Kitchen Order Management</h2>
              <p>
                Review each ticket, begin preparation and mark
                food ready for service.
              </p>
            </div>

            <span className="kds-intro-tag">
              {counts.new + counts.preparing} active tickets
            </span>
          </section>

          <section className="kds-stats" aria-label="Kitchen statistics">
            <div className="kds-stat">
              <span className="kds-stat-icon new">
                <Bell size={21} />
              </span>
              <div>
                <span>New Orders</span>
                <strong>{counts.new}</strong>
                <small>Waiting to start</small>
              </div>
            </div>

            <div className="kds-stat">
              <span className="kds-stat-icon preparing">
                <Flame size={21} />
              </span>
              <div>
                <span>Preparing</span>
                <strong>{counts.preparing}</strong>
                <small>In the kitchen</small>
              </div>
            </div>

            <div className="kds-stat">
              <span className="kds-stat-icon ready">
                <Check size={21} />
              </span>
              <div>
                <span>Ready</span>
                <strong>{counts.ready}</strong>
                <small>Waiting for pickup</small>
              </div>
            </div>

            <div className="kds-stat">
              <span className="kds-stat-icon served">
                <CheckCheck size={21} />
              </span>
              <div>
                <span>Served</span>
                <strong>{counts.served}</strong>
                <small>Completed tickets</small>
              </div>
            </div>
          </section>

          <section className="kds-board">
            <div className="kds-board-heading">
              <div>
                <h2>Kitchen Tickets</h2>
                <p>
                  Select a status or search by order, table or dish.
                </p>
              </div>

              <label className="kds-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search KOT..."
                  aria-label="Search kitchen tickets"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
            </div>

            <div className="kds-filters" aria-label="Order status filters">
              {filters.map((filter) => (
                <button
                  type="button"
                  key={filter}
                  className={statusFilter === filter ? 'active' : ''}
                  aria-pressed={statusFilter === filter}
                  onClick={() => setStatusFilter(filter)}
                >
                  {filter === 'all'
                    ? 'All Orders'
                    : statusNames[filter]}

                  <span>{counts[filter]}</span>
                </button>
              ))}
            </div>

            <div className="kds-ticket-grid">
              {visibleTickets.map((ticket) => {
                const nextStatus = getNextStatus(ticket.status);
                const minutesElapsed = Math.floor(
                  Math.max(0, now - ticket.createdAt) / 60000,
                );

                return (
                  <article
                    key={ticket.id}
                    className={`kds-ticket ${ticket.status} ${
                      ticket.priority === 'urgent' ? 'urgent' : ''
                    }`}
                  >
                    <div className="kds-ticket-head">
                      <div>
                        <span className="kds-kot-number">
                          {ticket.orderNumber}
                        </span>
                        <h3>{ticket.table}</h3>
                        <small>
                          {branchNames[ticket.branch]} · {ticket.type}
                        </small>
                      </div>

                      <div className="kds-ticket-labels">
                        {ticket.priority === 'urgent' && (
                          <span className="kds-urgent-label">
                            <Flame size={13} /> URGENT
                          </span>
                        )}

                        <span
                          className={`kds-status-label ${ticket.status}`}
                        >
                          {statusNames[ticket.status]}
                        </span>
                      </div>
                    </div>

                    <div className="kds-ticket-time">
                      <Clock3 size={16} />
                      <span>Elapsed time</span>
                      <strong
                        className={
                          minutesElapsed >= 15 &&
                          ticket.status !== 'served'
                            ? 'late'
                            : ''
                        }
                      >
                        {formatElapsed(ticket.createdAt, now)}
                      </strong>
                    </div>

                    <div className="kds-items">
                      {ticket.items.map((item, index) => (
                        <div
                          className="kds-item"
                          key={`${ticket.id}-${index}`}
                        >
                          <span className="kds-item-qty">
                            {item.quantity}×
                          </span>

                          <div>
                            <strong>{item.name}</strong>
                            {item.note && (
                              <small>Note: {item.note}</small>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="kds-ticket-footer">
                      <span>
                        {ticket.items.reduce(
                          (total, item) => total + item.quantity,
                          0,
                        )}{' '}
                        items
                      </span>

                      {nextStatus ? (
                        <button
                          type="button"
                          className={`kds-action-button ${ticket.status}`}
                          onClick={() => advanceTicket(ticket.id)}
                        >
                          <Check size={17} />
                          {getActionLabel(ticket.status)}
                        </button>
                      ) : (
                        <span className="kds-completed">
                          <CheckCheck size={17} />
                          Completed
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {visibleTickets.length === 0 && (
              <div className="kds-empty">
                <ChefHat size={42} />
                <h3>No matching kitchen tickets</h3>
                <p>
                  Change the branch, status filter or search to view orders.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSearch('');
                    setBranch('all');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </section>

          <footer className="kds-footer">
            <span>EBIZ RestaurantOS · Kitchen Display System</span>
            <span>Demo data · Changes reset on page refresh</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
