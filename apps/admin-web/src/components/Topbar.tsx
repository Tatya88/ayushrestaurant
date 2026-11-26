import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Headphones,
  LogOut,
  Menu,
  Search,
  Settings,
  Store,
  CreditCard,
  AlertTriangle,
  Plus,
  X,
  CheckCircle2,
  GitBranch,
  Utensils,
  Flame,
  Receipt,
  Shield,
  Globe,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getManagedRestaurants,
  saveManagedRestaurants,
  getActiveRestaurant,
  setActiveRestaurant,
  getProvisionedAccounts,
  type RestaurantProfile,
} from '../config/restaurants';

interface TopbarProps {
  onMenuClick: () => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  userName?: string;
  userRole?: string;
  userEmail?: string;
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  type: 'order' | 'kitchen' | 'stock' | 'billing';
  read: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({
  onMenuClick,
  searchValue = '',
  onSearchChange,
  userName = 'Super Admin',
  userRole = 'Administrator',
  userEmail = 'superadmin@ebiz.com',
}) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout, login } = useAuth();
  const { showToast } = useToast();

  const userRoles = [
    ...(user?.roles || []),
    ...(user?.memberships?.map((m) => m.role) || []),
  ].map((r) => r.toUpperCase().trim());

  const isPlatformAdminDirect = userRoles.includes('PLATFORM_ADMIN');
  const isProviderSession = typeof window !== 'undefined' && localStorage.getItem('ebiz_provider_mode') === 'true';
  const isPlatformAdmin = isPlatformAdminDirect || isProviderSession;
  const isOwner = userRoles.includes('ORGANIZATION_OWNER');

  // Role-Scoped Access: Only Platform Admin & Organization Owner can switch profiles
  const canSwitchProfile = isPlatformAdmin || isOwner;

  const [activeRestaurant, setActiveRest] = useState<RestaurantProfile>(getActiveRestaurant());
  const [managedRestaurants, setManagedRestaurants] = useState<RestaurantProfile[]>(getManagedRestaurants());
  const [showAddRestModal, setShowAddRestModal] = useState(false);
  const [newRestName, setNewRestName] = useState('');
  const [newRestCity, setNewRestCity] = useState('Pune');
  const [newRestPlan, setNewRestPlan] = useState('Pro');
  const [restDropdownOpen, setRestDropdownOpen] = useState(false);

  const cleanRestSlug = activeRestaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const provisionedAccounts = getProvisionedAccounts();

  const getRoleEmail = (role: string, fallback: string) => {
    const found = provisionedAccounts.find(
      (a) => a.restaurantName.toLowerCase() === activeRestaurant.name.toLowerCase() && a.role === role
    );
    return found?.email || fallback;
  };

  const stationsList = [
    {
      label: isPlatformAdmin ? `Owner HQ (${activeRestaurant.name})` : 'Owner HQ',
      email: getRoleEmail('ORGANIZATION_OWNER', `owner@${cleanRestSlug}.test`),
      path: '/owner/dashboard',
      icon: Store,
    },
    {
      label: isPlatformAdmin ? `Branch Manager (${activeRestaurant.name})` : 'Branch Manager',
      email: getRoleEmail('BRANCH_MANAGER', `manager@${cleanRestSlug}.test`),
      path: '/owner/dashboard',
      icon: GitBranch,
    },
    {
      label: 'Waiter Table POS',
      email: getRoleEmail('WAITER', `waiter@${cleanRestSlug}.test`),
      path: '/waiter/orders',
      icon: Utensils,
    },
    {
      label: 'Kitchen Master',
      email: getRoleEmail('KITCHEN_STAFF', `kitchen@${cleanRestSlug}.test`),
      path: '/kitchen/live',
      icon: Flame,
    },
    {
      label: 'Cashier Billing POS',
      email: getRoleEmail('CASHIER', `cashier@${cleanRestSlug}.test`),
      path: '/billing',
      icon: Receipt,
    },
    ...(isPlatformAdmin || isProviderSession || user?.email?.endsWith('.test')
      ? [{ label: 'Super Admin (Service Provider)', email: 'superadmin@ebiz.test', path: '/super-admin/dashboard', icon: Shield }]
      : []),
  ];

  useEffect(() => {
    const handleActiveChange = () => {
      setActiveRest(getActiveRestaurant());
    };
    const handleListChange = () => {
      setManagedRestaurants(getManagedRestaurants());
      setActiveRest(getActiveRestaurant());
    };
    window.addEventListener('ebiz_active_restaurant_changed', handleActiveChange);
    window.addEventListener('ebiz_restaurants_updated', handleListChange);
    return () => {
      window.removeEventListener('ebiz_active_restaurant_changed', handleActiveChange);
      window.removeEventListener('ebiz_restaurants_updated', handleListChange);
    };
  }, []);

  const handleCreateQuickRestaurant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRestName.trim()) return;

    const newRest: RestaurantProfile = {
      id: String(Date.now()).slice(-4),
      name: newRestName.trim(),
      city: newRestCity.trim() || 'Pune',
      branches: 1,
      plan: newRestPlan,
      status: 'Active',
      revenue: 0,
      contact: '+91 98000 00000',
      email: `${newRestName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      ownerEmail: 'owner@saihotel.test',
    };

    const updated = [newRest, ...managedRestaurants];
    setManagedRestaurants(updated);
    saveManagedRestaurants(updated);
    setActiveRest(newRest);
    setActiveRestaurant(newRest);
    setShowAddRestModal(false);
    setNewRestName('');
    showToast(`Registered ${newRest.name}! Super Admin now managing this restaurant.`, 'success');
  };

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n-1',
      title: 'Table T-05 requested final invoice (₹1,450)',
      time: '2 mins ago',
      type: 'billing',
      read: false,
    },
    {
      id: 'n-2',
      title: 'KOT #1041 exceeded 15 mins prep threshold',
      time: '5 mins ago',
      type: 'kitchen',
      read: false,
    },
    {
      id: 'n-3',
      title: 'Paneer Stock reached re-order level (2.1 kg)',
      time: '18 mins ago',
      type: 'stock',
      read: true,
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read', 'info');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-control menu-toggle"
          aria-label="Open navigation"
          onClick={onMenuClick}
        >
          <Menu size={22} />
        </button>

        <div className="global-search">
          <Search size={19} />
          <input
            placeholder="Search orders, tables, dishes, staff..."
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            aria-label="Global search"
          />
        </div>

        {/* Active Managed Restaurant & Outlet Badge / Switcher */}
        <div style={{ position: 'relative' }} className="d-none d-md-block">
          {isPlatformAdmin ? (
            <>
              <button
                type="button"
                onClick={() => setRestDropdownOpen(!restDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#ffffff',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  border: restDropdownOpen ? '1px solid #ef4444' : '1px solid #e2e8f0',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#1e293b',
                  marginLeft: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: restDropdownOpen ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : 'none',
                }}
                title="Switch Managed Restaurant Outlet"
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#10b981',
                    boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)',
                  }}
                />
                <span>{activeRestaurant.name} &bull; {activeRestaurant.city} Outlet</span>
                <ChevronDown size={14} style={{ color: '#64748b', transform: restDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
              </button>

              {restDropdownOpen && (
                <>
                  <div
                    onClick={() => setRestDropdownOpen(false)}
                    style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '125%',
                      left: '12px',
                      width: '280px',
                      background: '#ffffff',
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                      padding: '8px',
                      zIndex: 9999,
                    }}
                    className="modal-animate-enter"
                  >
                    <div style={{ padding: '6px 10px 8px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', letterSpacing: '0.04em' }}>
                        SELECT RESTAURANT OUTLET
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: '#ef4444', background: '#fee2e2', padding: '1px 6px', borderRadius: '4px' }}>
                        LIVE DATA
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '6px' }}>
                      {managedRestaurants.map((r) => {
                        const isSelected = r.name === activeRestaurant.name;
                        return (
                          <button
                            type="button"
                            key={r.id || r.name}
                            onClick={() => {
                              setActiveRest(r);
                              setActiveRestaurant(r);
                              setRestDropdownOpen(false);
                              showToast(`Switched active restaurant station to ${r.name} (${r.city})`, 'info');
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              background: isSelected ? '#fff5f5' : 'transparent',
                              border: isSelected ? '1px solid #fecaca' : '1px solid transparent',
                              textAlign: 'left',
                              cursor: 'pointer',
                              transition: 'background 0.1s ease',
                              width: '100%',
                            }}
                          >
                            <div>
                              <strong style={{ display: 'block', fontSize: '12.5px', color: isSelected ? '#dc2626' : '#0f172a' }}>
                                {r.name}
                              </strong>
                              <span style={{ fontSize: '11px', color: '#64748b' }}>
                                {r.city} &bull; {r.branches} {r.branches > 1 ? 'Outlets' : 'Outlet'} &bull; {r.plan}
                              </span>
                            </div>
                            {isSelected && <CheckCircle2 size={15} style={{ color: '#ef4444' }} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ffffff',
                padding: '6px 14px',
                borderRadius: '999px',
                border: '1px solid #e2e8f0',
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e293b',
                marginLeft: '12px',
                userSelect: 'none',
              }}
              title={`${activeRestaurant.name} • ${activeRestaurant.city} Outlet`}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)',
                }}
              />
              <span>{activeRestaurant.name} &bull; {activeRestaurant.city} Outlet</span>
            </div>
          )}
        </div>
      </div>

      <div className="topbar-right">
        {/* Public Website & Landing Page Link */}
        <button
          type="button"
          onClick={() => navigate('/')}
          data-testid="topbar-public-website-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: '#0f172a',
            color: '#ffffff',
            padding: '6px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
            transition: 'background-color 0.15s ease',
          }}
          title="Open Public Marketing Website"
        >
          <Globe size={14} />
          <span>Public Website</span>
        </button>

        {/* Notifications Button & Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-control notification"
            aria-label="Notifications"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileMenuOpen(false);
            }}
          >
            <Bell size={20} />
            {unreadCount > 0 && <i />}
          </button>

          {notificationsOpen && (
            <>
              <div
                onClick={() => setNotificationsOpen(false)}
                style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '120%',
                  right: 0,
                  width: '320px',
                  background: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                  padding: '12px',
                  zIndex: 9999,
                }}
                className="modal-animate-enter"
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #f1f5f9',
                    marginBottom: '8px',
                  }}
                >
                  <strong style={{ fontSize: '13px', color: '#0f172a' }}>
                    Floor & Kitchen Alerts
                  </strong>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: n.read ? '#ffffff' : '#f8fafc',
                        border: '1px solid',
                        borderColor: n.read ? '#f1f5f9' : '#e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '3px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {n.type === 'kitchen' ? (
                          <AlertTriangle size={13} style={{ color: '#f59e0b' }} />
                        ) : n.type === 'billing' ? (
                          <CreditCard size={13} style={{ color: '#10b981' }} />
                        ) : (
                          <Store size={13} style={{ color: '#ef4444' }} />
                        )}
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: n.read ? 500 : 700,
                            color: '#0f172a',
                          }}
                        >
                          {n.title}
                        </span>
                      </div>
                      <small style={{ color: '#94a3b8', fontSize: '10px' }}>{n.time}</small>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Profile Menu */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="top-profile"
            onClick={() => {
              setProfileMenuOpen(!profileMenuOpen);
              setNotificationsOpen(false);
            }}
            style={{
              background: profileMenuOpen ? '#f1f5f9' : 'transparent',
              border: '1px solid',
              borderColor: profileMenuOpen ? '#cbd5e1' : 'transparent',
              borderRadius: '12px',
              padding: '4px 8px',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
            aria-label="User profile menu"
          >
            <div className="avatar">
              {userName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <strong>{userName}</strong>
              <small>{userRole}</small>
            </div>
            <ChevronDown
              size={16}
              style={{
                transform: profileMenuOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s',
                color: '#64748b',
              }}
            />
          </button>

          {profileMenuOpen && (
            <>
              <div
                onClick={() => setProfileMenuOpen(false)}
                style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '110%',
                  right: 0,
                  width: isPlatformAdmin ? '300px' : '260px',
                  background: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                  padding: '10px',
                  zIndex: 9999,
                }}
                className="modal-animate-enter"
              >
                <div
                  style={{
                    padding: '8px 10px',
                    borderBottom: '1px solid #f1f5f9',
                    marginBottom: '6px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ display: 'block', fontSize: '13px' }}>{userName}</strong>
                    <span
                      style={{
                        fontSize: '9.5px',
                        color: isPlatformAdmin ? '#e31e24' : '#2563eb',
                        fontWeight: 800,
                        background: isPlatformAdmin ? 'rgba(227, 30, 36, 0.1)' : '#eff6ff',
                        padding: '1px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      {isPlatformAdmin ? 'SERVICE PROVIDER' : 'RESTAURANT OWNER'}
                    </span>
                  </div>
                  <small style={{ color: '#64748b', fontSize: '11px' }}>{userEmail}</small>
                </div>

                {/* Enterprise Restaurant Context Selector (Exclusively for Super Admin) */}
                {isPlatformAdmin && (
                  <div
                    style={{
                      background: '#f8fafc',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      marginBottom: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', letterSpacing: '0.04em' }}>
                        MANAGING RESTAURANT
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setShowAddRestModal(true);
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#e31e24',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px',
                          padding: 0,
                        }}
                      >
                        <Plus size={12} /> Add Brand
                      </button>
                    </div>
                    <select
                      value={activeRestaurant.name}
                      onChange={(e) => {
                        const found = managedRestaurants.find((r) => r.name === e.target.value);
                        if (found) {
                          setActiveRest(found);
                          setActiveRestaurant(found);
                          showToast(`Super Admin managing ${found.name} (${found.city})`, 'info');
                        }
                      }}
                      style={{
                        width: '100%',
                        padding: '7px 8px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '12px',
                        fontWeight: 700,
                        background: '#ffffff',
                        color: '#0f172a',
                        cursor: 'pointer',
                      }}
                    >
                      {managedRestaurants.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name} ({r.city}) &bull; {r.plan} Plan
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {user?.roles?.some((r) => ['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER'].includes(r)) && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/settings');
                      setProfileMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 10px',
                      border: 'none',
                      background: 'transparent',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      color: '#334155',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <Settings size={15} /> Store Settings
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    navigate('/support');
                    setProfileMenuOpen(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 10px',
                    border: 'none',
                    background: 'transparent',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    color: '#334155',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Headphones size={15} /> Support & Help
                </button>

                {/* Instant Station Role Switcher */}
                {canSwitchProfile && (
                  <div style={{ borderTop: '1px solid #f1f5f9', margin: '6px 0', paddingTop: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 10px 4px' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {isPlatformAdmin ? `Switch Station (${activeRestaurant.name})` : 'Switch Station Profile'}
                      </span>
                      <span style={{ fontSize: '9.5px', color: '#ef4444', fontWeight: 800, background: 'rgba(239, 68, 68, 0.1)', padding: '1px 5px', borderRadius: '4px' }}>
                        {isPlatformAdmin ? 'SUPER ADMIN' : `OWNER HQ`}
                      </span>
                    </div>
                    {stationsList.map((station) => {
                      const StationIcon = station.icon;
                      return (
                        <button
                          key={station.label}
                          type="button"
                          onClick={async () => {
                            setProfileMenuOpen(false);
                            try {
                              const wasProvider = isProviderSession;
                              await login(station.email, 'Password123!');
                              if (wasProvider) {
                                localStorage.setItem('ebiz_provider_mode', 'true');
                              }
                              showToast(`Switched active station to ${station.label}`, 'success');
                              navigate(station.path, { replace: true });
                            } catch {
                              showToast('Failed to switch station profile', 'error');
                            }
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '6px 10px',
                            border: 'none',
                            background: user?.email === station.email ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
                            color: user?.email === station.email ? '#ef4444' : '#475569',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: user?.email === station.email ? 700 : 500,
                            textAlign: 'left',
                          }}
                          onMouseEnter={(e) => {
                            if (user?.email !== station.email) e.currentTarget.style.background = '#f8fafc';
                          }}
                          onMouseLeave={(e) => {
                            if (user?.email !== station.email) e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <StationIcon size={13} style={{ color: user?.email === station.email ? '#ef4444' : '#64748b' }} />
                            <span>{station.label}</span>
                          </span>
                          {user?.email === station.email && (
                            <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: 800 }}>ACTIVE</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ borderTop: '1px solid #f1f5f9', margin: '6px 0' }} />

                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    sessionStorage.removeItem('ebiz_admin_mode');
                    logout();
                    showToast('You have been signed out safely', 'info');
                    navigate('/login', { replace: true });
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 10px',
                    border: 'none',
                    background: 'transparent',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    color: '#dc2626',
                    fontWeight: 600,
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#fee2e2')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* QUICK ADD RESTAURANT MODAL FOR SUPER ADMIN */}
      {showAddRestModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.75)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 10000,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
            }}
            className="modal-animate-enter"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#e31e24', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Super Admin Management
                </span>
                <h3 style={{ margin: '2px 0 0', fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Register New Restaurant Brand
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddRestModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateQuickRestaurant} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                  Restaurant Brand Name *
                </label>
                <input
                  placeholder="e.g. Hotel Shivneri or Copper Chimney"
                  value={newRestName}
                  onChange={(e) => setNewRestName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                  Primary City Location
                </label>
                <select
                  value={newRestCity}
                  onChange={(e) => setNewRestCity(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    background: '#fff',
                    outline: 'none',
                  }}
                >
                  <option value="Pune">Pune</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Nashik">Nashik</option>
                  <option value="Nagpur">Nagpur</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                  Platform Subscription Tier
                </label>
                <select
                  value={newRestPlan}
                  onChange={(e) => setNewRestPlan(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    background: '#fff',
                    outline: 'none',
                  }}
                >
                  <option value="Basic">Basic Starter (₹1,999/mo)</option>
                  <option value="Pro">Professional POS + KDS (₹4,999/mo)</option>
                  <option value="Enterprise">Enterprise Multi-Outlet (₹14,999/mo)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddRestModal(false)}
                  style={{
                    flex: 1,
                    padding: '11px',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#334155',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1.4,
                    padding: '11px',
                    border: 'none',
                    background: '#e31e24',
                    color: '#ffffff',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(227, 30, 36, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>Register & Manage</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

export default Topbar;
