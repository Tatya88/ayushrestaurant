
import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  ShoppingBag,
  Users,
  CreditCard,
  Package,
  FileBarChart,
  Settings,
  Bell,
  Menu,
  X,
  Search,
  ChevronDown,
  TrendingUp,
  Utensils,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Wallet,
  Smartphone,
  Store,
  CalendarDays,
  RefreshCcw,
} from 'lucide-react';
import './OwnerDashboard.css';

type BranchId = 'all' | 'pune' | 'mumbai' | 'nashik';
type Period = 'today' | 'week' | 'month';

type Order = {
  id: string;
  branch: Exclude<BranchId, 'all'>;
  table: string;
  amount: number;
  status: 'Preparing' | 'Ready' | 'Paid' | 'Pending';
  time: string;
};

const branches = [
  { id: 'pune', name: 'Pune', sales: 85420, orders: 172, customers: 146, activeTables: 12, kot: 5 },
  { id: 'mumbai', name: 'Mumbai', sales: 125680, orders: 254, customers: 218, activeTables: 18, kot: 9 },
  { id: 'nashik', name: 'Nashik', sales: 64350, orders: 128, customers: 105, activeTables: 8, kot: 3 },
] as const;

const orders: Order[] = [
  { id: 'ORD-1028', branch: 'pune', table: 'T-05', amount: 1450, status: 'Preparing', time: '12:42 PM' },
  { id: 'ORD-1027', branch: 'mumbai', table: 'T-12', amount: 2380, status: 'Paid', time: '12:36 PM' },
  { id: 'ORD-1026', branch: 'nashik', table: 'T-03', amount: 890, status: 'Ready', time: '12:28 PM' },
  { id: 'ORD-1025', branch: 'pune', table: 'T-08', amount: 1240, status: 'Pending', time: '12:19 PM' },
  { id: 'ORD-1024', branch: 'mumbai', table: 'T-21', amount: 3250, status: 'Paid', time: '12:06 PM' },
];

const menu = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Branches', icon: Building2 },
  { label: 'Orders', icon: ShoppingBag },
  { label: 'Customers', icon: Users },
  { label: 'Payments', icon: CreditCard },
  { label: 'Inventory', icon: Package },
  { label: 'Reports', icon: FileBarChart },
  { label: 'Settings', icon: Settings },
];

const formatMoney = (n: number) => `â‚¹${n.toLocaleString('en-IN')}`;

const periodMultipliers: Record<Period, number> = {
  today: 1,
  week: 7,
  month: 30,
};

export default function OwnerDashboard() {
  const [branch, setBranch] = useState<BranchId>('all');
  const [period, setPeriod] = useState<Period>('today');
  const [mobileNav, setMobileNav] = useState(false);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [query, setQuery] = useState('');

  const selected = useMemo(
    () => branch === 'all'
      ? [...branches]
      : branches.filter((item) => item.id === branch),
    [branch],
  );

  const summary = useMemo(() => {
    const sum = (field: 'sales' | 'orders' | 'customers' | 'activeTables' | 'kot') =>
      selected.reduce((value, item) => value + item[field], 0);

    return {
      sales: sum('sales') * periodMultipliers[period],
      orders: sum('orders') * periodMultipliers[period],
      customers: sum('customers') * periodMultipliers[period],
      activeTables: sum('activeTables'),
      kot: sum('kot'),
    };
  }, [selected, period]);

  const visibleOrders = useMemo(() => {
    const text = query.toLowerCase().trim();
    return orders.filter((order) => {
      const selectedBranch = branch === 'all' || order.branch === branch;
      const searchMatch =
        order.id.toLowerCase().includes(text) ||
        order.table.toLowerCase().includes(text) ||
        order.branch.toLowerCase().includes(text) ||
        order.status.toLowerCase().includes(text);

      return selectedBranch && searchMatch;
    });
  }, [branch, query]);

  const maxSales = Math.max(...branches.map((item) => item.sales));
  const chartValues = [38, 47, 43, 60, 54, 71, 66, 85, 72, 90, 81, 96];

  return (
    <div className="owner-app">
      {mobileNav && (
        <button
          className="owner-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}

      <aside className={`owner-sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="owner-brand">
          <div className="owner-brand-icon"><Utensils size={25} /></div>
          <div className="owner-brand-title">
            <strong>EBIZ</strong>
            <span>RestaurantOS</span>
          </div>
          <button
            className="owner-close"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
          >
            <X size={21} />
          </button>
        </div>

        <div className="owner-restaurant-box">
          <div className="owner-restaurant-icon"><Store size={20} /></div>
          <div>
            <strong>Sai Hotel Group</strong>
            <span>Owner Workspace</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <div className="owner-sidebar-caption">MANAGEMENT</div>

        <nav className="owner-nav" aria-label="Owner navigation">
          {menu.map(({ label, icon: Icon }) => (
            <button
              type="button"
              key={label}
              className={activeMenu === label ? 'active' : ''}
              onClick={() => {
                setActiveMenu(label);
                setMobileNav(false);
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="owner-sidebar-footer">
          <div className="owner-help">
            <strong>Need support?</strong>
            <span>Restaurant assistance and account help.</span>
            <button onClick={() => setActiveMenu('Support')}>Contact Support</button>
          </div>
          <div className="owner-account">
            <div className="owner-avatar">SH</div>
            <div>
              <strong>Sai Hotel Owner</strong>
              <span>Group Administrator</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="owner-workspace">
        <header className="owner-topbar">
          <div className="owner-topbar-start">
            <button
              className="owner-menu-toggle"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={23} />
            </button>
            <div className="owner-breadcrumb">Workspace <span>/</span> {activeMenu}</div>
          </div>
          <div className="owner-topbar-end">
            <span className="owner-live"><i /> Demo workspace</span>
            <button className="owner-icon-button" aria-label="Notifications">
              <Bell size={20} />
            </button>
            <div className="owner-avatar">SH</div>
          </div>
        </header>

        <main className="owner-content">
          <div className="owner-heading">
            <div>
              <span className="owner-eyebrow">SAI HOTEL GROUP</span>
              <h1>{activeMenu === 'Dashboard' ? 'Business Overview' : activeMenu}</h1>
              <p>Monitor your restaurants and stay on top of daily operations.</p>
            </div>
            <div className="owner-heading-controls">
              <label className="owner-select-wrap">
                <Building2 size={17} />
                <select
                  aria-label="Select branch"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value as BranchId)}
                >
                  <option value="all">All Branches</option>
                  <option value="pune">Pune Branch</option>
                  <option value="mumbai">Mumbai Branch</option>
                  <option value="nashik">Nashik Branch</option>
                </select>
              </label>

              <label className="owner-select-wrap">
                <CalendarDays size={17} />
                <select
                  aria-label="Report period"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as Period)}
                >
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                </select>
              </label>
            </div>
          </div>

          {activeMenu !== 'Dashboard' && (
            <div className="owner-module-message">
              <strong>{activeMenu} module</strong>
              <span>Dedicated page development is scheduled. Dashboard preview remains available below.</span>
              <button onClick={() => setActiveMenu('Dashboard')}>Back to Dashboard</button>
            </div>
          )}

          <section className="owner-welcome">
            <div>
              <span>YOUR RESTAURANT COMMAND CENTER</span>
              <h2>Good afternoon, Sai Hotel!</h2>
              <p>
                Track sales, customers and kitchen activity across your
                branches in one simple place.
              </p>
              <div className="owner-welcome-meta">
                <CheckCircle2 size={16} />
                {selected.length} branch{selected.length > 1 ? 'es' : ''} selected
              </div>
            </div>
            <div className="owner-welcome-symbol">
              <Utensils size={80} />
            </div>
          </section>

          <div className="owner-kpi-grid">
            {[
              { label: 'Total Sales', value: formatMoney(summary.sales), icon: IndianRupee, tone: 'red', note: 'Sales across selected branches' },
              { label: 'Total Orders', value: summary.orders.toLocaleString('en-IN'), icon: ShoppingBag, tone: 'blue', note: 'Orders placed' },
              { label: 'Customer Visits', value: summary.customers.toLocaleString('en-IN'), icon: Users, tone: 'violet', note: 'Visits, not unique customers' },
              { label: 'Average Order Value', value: formatMoney(summary.orders ? Math.round(summary.sales / summary.orders) : 0), icon: TrendingUp, tone: 'green', note: 'Sales Ã· orders' },
            ].map(({ label, value, icon: Icon, tone, note }) => (
              <article className="owner-kpi" key={label}>
                <div className={`owner-kpi-icon ${tone}`}><Icon size={21} /></div>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{note}</small>
              </article>
            ))}
          </div>

          <div className="owner-main-grid">
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3>Sales Performance</h3>
                  <p>Illustrative revenue pattern for selected period</p>
                </div>
                <span className="owner-tag">Sales</span>
              </div>
              <div className="owner-chart-summary">
                <strong>{formatMoney(summary.sales)}</strong>
                <span>Selected period</span>
              </div>
              <div className="owner-sales-bars">
                {chartValues.map((height, index) => (
                  <div className="owner-chart-column" key={index}>
                    <div className="owner-chart-track">
                      <div
                        style={{ height: `${height}%` }}
                        className={index === 11 ? 'highlight' : ''}
                      />
                    </div>
                    <span>{index + 1}</span>
                  </div>
                ))}
              </div>
              <div className="owner-chart-caption">Illustrative pattern â€” live daily aggregation will be connected through the reports API.</div>
            </section>

            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3>Live Operations</h3>
                  <p>Current activity snapshot</p>
                </div>
                <Clock3 size={19} color="#87919f" />
              </div>
              <div className="owner-operations">
                <div>
                  <span className="owner-operation-icon red"><Utensils size={19} /></span>
                  <div><strong>{summary.activeTables}</strong><small>Occupied Tables</small></div>
                </div>
                <div>
                  <span className="owner-operation-icon amber"><Clock3 size={19} /></span>
                  <div><strong>{summary.kot}</strong><small>Pending KOTs</small></div>
                </div>
                <div>
                  <span className="owner-operation-icon blue"><ShoppingBag size={19} /></span>
                  <div><strong>{visibleOrders.filter((o) => o.status === 'Preparing').length}</strong><small>Preparing Orders in Sample</small></div>
                </div>
              </div>
              <div className="owner-alert">
                <AlertTriangle size={17} />
                <span>3 sample inventory items need attention.</span>
              </div>
            </section>
          </div>

          <div className="owner-main-grid">
            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3>Branch Performance</h3>
                  <p>Compare outlet sales for the selected period</p>
                </div>
                <Store size={19} color="#87919f" />
              </div>
              <div className="owner-branch-list">
                {selected.map((b) => (
                  <div className="owner-branch-row" key={b.id}>
                    <div className="owner-branch-label">
                      <strong>{b.name} Branch</strong>
                      <span>{b.orders * periodMultipliers[period]} orders</span>
                    </div>
                    <div className="owner-branch-bar">
                      <span style={{ width: `${b.sales / maxSales * 100}%` }} />
                    </div>
                    <strong>{formatMoney(b.sales * periodMultipliers[period])}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="owner-panel">
              <div className="owner-panel-heading">
                <div>
                  <h3>Payment Overview</h3>
                  <p>Illustrative collected-payment mix</p>
                </div>
                <Wallet size={19} color="#87919f" />
              </div>
              <div className="owner-payment-summary">
                {[
                  { label: 'UPI', icon: Smartphone, percentage: 58, color: 'upi' },
                  { label: 'Cash', icon: Wallet, percentage: 28, color: 'cash' },
                  { label: 'Card', icon: CreditCard, percentage: 14, color: 'card' },
                ].map(({ label, icon: Icon, percentage, color }) => (
                  <div className="owner-payment-row" key={label}>
                    <div><Icon size={16} /> <span>{label}</span></div>
                    <div className="owner-payment-meter"><span className={color} style={{ width: `${percentage}%` }}/></div>
                    <strong>{percentage}%</strong>
                  </div>
                ))}
              </div>
              <div className="owner-payment-note">
                Payment verification and settlement reports will use backend transaction records.
              </div>
            </section>
          </div>

          <section className="owner-panel owner-orders-panel">
            <div className="owner-panel-heading">
              <div>
                <h3>Recent Orders</h3>
                <p>Example dine-in order activity</p>
              </div>
              <label className="owner-order-search">
                <Search size={17} />
                <input
                  placeholder="Search orders..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search recent orders"
                />
              </label>
            </div>

            <div className="owner-table-scroll">
              <table className="owner-order-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Branch</th>
                    <th>Table</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleOrders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.id}</strong></td>
                      <td>{o.branch.charAt(0).toUpperCase() + o.branch.slice(1)}</td>
                      <td>{o.table}</td>
                      <td>{formatMoney(o.amount)}</td>
                      <td><span className={`owner-status ${o.status.toLowerCase()}`}>{o.status}</span></td>
                      <td>{o.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibleOrders.length === 0 && (
                <div className="owner-empty">No matching sample orders found.</div>
              )}
            </div>
          </section>

          <div className="owner-footer">
            <span>EBIZ RestaurantOS Â· Hotel Owner Dashboard</span>
            <span><RefreshCcw size={13} /> Demonstration data Â· Not connected to live sales</span>
          </div>
        </main>
      </div>
    </div>
  );
}


