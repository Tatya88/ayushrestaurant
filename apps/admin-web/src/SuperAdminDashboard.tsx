
import { useMemo, useState } from 'react';
import {
  LayoutDashboard, Store, GitBranch, CreditCard,
  Users, ShoppingBag, BarChart3, Settings,
  Headphones, Bell, Menu, X, Search,
  ArrowUpRight, TrendingUp, CircleCheck,
  Plus, ChevronDown, LogOut, UtensilsCrossed,
} from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Restaurants', icon: Store },
  { name: 'Branches', icon: GitBranch },
  { name: 'Subscriptions', icon: CreditCard },
  { name: 'Orders', icon: ShoppingBag },
  { name: 'Users & Roles', icon: Users },
  { name: 'Reports', icon: BarChart3 },
  { name: 'Support', icon: Headphones },
  { name: 'Settings', icon: Settings },
];

const restaurants = [
  { name: 'Sai Hotel', city: 'Pune', branches: 3, plan: 'Pro', status: 'Active', revenue: 275000 },
  { name: 'Spice Villa', city: 'Mumbai', branches: 5, plan: 'Enterprise', status: 'Active', revenue: 210000 },
  { name: 'Royal Dine', city: 'Nashik', branches: 4, plan: 'Pro', status: 'Active', revenue: 185000 },
  { name: 'Green Leaf', city: 'Nagpur', branches: 2, plan: 'Basic', status: 'Trial', revenue: 125000 },
  { name: 'Food Junction', city: 'Pune', branches: 6, plan: 'Pro', status: 'Active', revenue: 98000 },
];

const revenue = [32, 42, 52, 47, 61, 73, 65, 82, 88, 79, 92, 100];

const money = (n: number) =>
  `₹${n.toLocaleString('en-IN')}`;

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('This Year');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants.filter(r =>
      `${r.name} ${r.city} ${r.plan} ${r.status}`
        .toLowerCase().includes(q)
    );
  }, [search]);

  const stats = [
    { title: 'Total Restaurants', value: '128', growth: '+12%', icon: Store, color: 'red' },
    { title: 'Total Branches', value: '428', growth: '+15%', icon: GitBranch, color: 'blue' },
    { title: 'Active Subscriptions', value: '398', growth: '+8%', icon: CreditCard, color: 'green' },
    { title: 'Monthly Revenue', value: '₹12,48,000', growth: '+22%', icon: TrendingUp, color: 'gold' },
  ];

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><UtensilsCrossed size={25} /></div>
          <div><strong>EBIZ</strong><span>RestaurantOS</span></div>
          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          ><X size={20} /></button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-entry ${active === item.name ? 'selected' : ''}`}
                onClick={() => {
                  setActive(item.name);
                  setMobileOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {active === item.name && <span className="nav-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-panel">
            <Headphones size={21} />
            <strong>Need assistance?</strong>
            <span>Manage your platform with confidence.</span>
            <button onClick={() => setActive('Support')}>Support Center</button>
          </div>
          <div className="profile-small">
            <div className="avatar">SA</div>
            <div><strong>Super Admin</strong><small>Platform Administrator</small></div>
            <LogOut size={17} />
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-control menu-toggle"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            ><Menu size={22} /></button>
            <div className="global-search">
              <Search size={19} />
              <input
                placeholder="Search restaurants, branches, plans..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search restaurants"
              />
            </div>
          </div>
          <div className="topbar-right">
            <button className="icon-control notification" aria-label="Notifications">
              <Bell size={20} /><i />
            </button>
            <div className="top-profile">
              <div className="avatar">SA</div>
              <div><strong>Super Admin</strong><small>Administrator</small></div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <main className="page-content">
          <div className="page-intro">
            <div>
              <div className="eyebrow">PLATFORM OVERVIEW</div>
              <h1>{active === 'Dashboard' ? 'Super Admin Dashboard' : active}</h1>
              <p>Welcome back! Here's an overview of your restaurant businesses.</p>
            </div>
            <button
              className="primary-action"
              onClick={() => setActive('Restaurants')}
            ><Plus size={18} /> Add Restaurant</button>
          </div>

          {active !== 'Dashboard' && (
            <div className="module-notice">
              <strong>{active} module</strong>
              <p>This screen is reserved for its dedicated module. Dashboard data below is a development preview.</p>
              <button onClick={() => setActive('Dashboard')}>Return to Dashboard</button>
            </div>
          )}

          <section className="hero-banner">
            <div className="hero-copy">
              <span>EBIZ RESTAURANTOS</span>
              <h2>Every restaurant.<br/>One smarter platform.</h2>
              <p>Manage subscriptions, branches and operations from a single workspace.</p>
              <button onClick={() => setActive('Restaurants')}>
                Explore Restaurants <ArrowUpRight size={17} />
              </button>
            </div>
            <div className="hero-decoration"><UtensilsCrossed size={95} /></div>
          </section>

          <section className="stats-grid">
            {stats.map(stat => {
              const Icon = stat.icon;
              return (
                <article className="stat-card" key={stat.title}>
                  <div className={`stat-icon ${stat.color}`}><Icon size={22} /></div>
                  <div className="stat-body">
                    <span>{stat.title}</span>
                    <strong>{stat.value}</strong>
                    <small><b>{stat.growth}</b> from last month</small>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="analytics-grid">
            <article className="panel revenue-panel">
              <div className="panel-heading">
                <div><h3>Revenue Performance</h3><p>Platform subscription revenue</p></div>
                <select value={period} onChange={e => setPeriod(e.target.value)}>
                  <option>This Year</option>
                  <option>Last 12 Months</option>
                </select>
              </div>
              <div className="revenue-total">
                ₹12,48,000 <span>+22.4%</span>
              </div>
              <div className="bar-chart" aria-label="Illustrative monthly revenue chart">
                {revenue.map((height, i) => (
                  <div className="bar-column" key={i}>
                    <div className="bar-track">
                      <div
                        className={`bar ${i === 11 ? 'highlight-bar' : ''}`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span>{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel subscription-panel">
              <div className="panel-heading">
                <div><h3>Subscription Plans</h3><p>Distribution across restaurants</p></div>
              </div>
              <div className="distribution">
                <div className="donut"><div><b>398</b><span>Active plans</span></div></div>
                <div className="legend">
                  {[
                    ['Basic','35%','basic'],
                    ['Professional','40%','professional'],
                    ['Enterprise','25%','enterprise'],
                  ].map(([name,value,color]) => (
                    <div className="legend-line" key={name}>
                      <span><i className={color}/>{name}</span><strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel table-panel">
              <div className="panel-heading">
                <div><h3>Restaurant Management</h3><p>Recently registered businesses</p></div>
                <button className="text-action" onClick={() => setActive('Restaurants')}>
                  View All <ArrowUpRight size={16}/>
                </button>
              </div>
              <div className="table-responsive">
                <table className="restaurant-table">
                  <thead>
                    <tr><th>Restaurant</th><th>Branches</th><th>Plan</th><th>Revenue</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.name}>
                        <td>
                          <div className="restaurant-name">
                            <div className="restaurant-avatar">{r.name[0]}</div>
                            <div><strong>{r.name}</strong><small>{r.city}</small></div>
                          </div>
                        </td>
                        <td>{r.branches}</td>
                        <td>{r.plan}</td>
                        <td>{money(r.revenue)}</td>
                        <td><span className={`status-pill ${r.status.toLowerCase()}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <p className="no-results">No restaurants match your search.</p>
                )}
              </div>
            </article>

            <article className="panel recent-panel">
              <div className="panel-heading">
                <div><h3>Platform Activity</h3><p>Recent operational updates</p></div>
              </div>
              {[
                ['New restaurant registered', 'Sai Hotel • Pune', '2 min ago'],
                ['Subscription activated', 'Spice Villa • Enterprise', '18 min ago'],
                ['New branch added', 'Royal Dine • Nashik', '1 hour ago'],
                ['Payment recorded', 'Green Leaf • Basic Plan', '2 hours ago'],
              ].map((entry,i) => (
                <div className="activity-row" key={i}>
                  <div className="activity-icon"><CircleCheck size={18}/></div>
                  <div><strong>{entry[0]}</strong><small>{entry[1]}</small></div>
                  <span>{entry[2]}</span>
                </div>
              ))}
            </article>
          </section>
          <p className="demo-disclaimer">
            Development UI preview — sample figures only. Live APIs and permissions will be connected in later stages.
          </p>
        </main>
      </div>
    </div>
  );
}

export default App;
