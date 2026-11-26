import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDefaultRouteForUser } from '../config/navigation';
import {
  ShieldAlert,
  ArrowRight,
  LogOut,
  Home,
  UserCheck,
  RefreshCw,
} from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const DEMO_USERS = [
  { label: 'Super Admin', email: 'superadmin@ebiz.test', role: 'PLATFORM_ADMIN', path: '/super-admin/dashboard' },
  { label: 'Owner HQ', email: 'owner@saihotel.test', role: 'ORGANIZATION_OWNER', path: '/owner/dashboard' },
  { label: 'Branch Manager', email: 'manager@saihotel.test', role: 'BRANCH_MANAGER', path: '/owner/dashboard' },
  { label: 'Waiter POS', email: 'waiter@saihotel.test', role: 'WAITER', path: '/waiter/orders' },
  { label: 'Kitchen Master', email: 'kitchen@saihotel.test', role: 'KITCHEN_STAFF', path: '/kitchen/live' },
  { label: 'Cashier POS', email: 'cashier@saihotel.test', role: 'CASHIER', path: '/billing' },
];

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, isLoading, logout, login } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [switching, setSwitching] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: '#0a0f1d',
          color: '#ffffff',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              border: '3px solid rgba(239, 68, 68, 0.2)',
              borderTopColor: '#ef4444',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px',
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0, fontWeight: 500 }}>
            Authenticating EBIZ RestaurantOS Session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Robust multi-role extraction (handles memberships, roles array, or singular role)
  const userRoles: string[] = [
    ...(user.roles || []),
    ...(user.memberships?.map((m) => m.role) || []),
    ...(user && 'role' in user && typeof (user as Record<string, unknown>).role === 'string'
      ? [(user as Record<string, string>).role]
      : []),
  ].map((r) => r.toUpperCase().trim());

  if (allowedRoles && allowedRoles.length > 0) {
    const isPlatformAdmin = userRoles.includes('PLATFORM_ADMIN');
    const isOwner = userRoles.includes('ORGANIZATION_OWNER');

    // Super Admin routes are strictly reserved for PLATFORM_ADMIN (Service Provider)
    const isSuperAdminOnly =
      allowedRoles.length === 1 && allowedRoles.includes('PLATFORM_ADMIN');

    const hasRole =
      isPlatformAdmin ||
      (!isSuperAdminOnly && isOwner) ||
      allowedRoles.some((r) => userRoles.includes(r.toUpperCase().trim()));

    if (!hasRole) {
      const myDefaultRoute = getDefaultRouteForUser(userRoles);
      const primaryRole = userRoles[0] || 'STAFF';

      const handleQuickSwitch = async (demo: typeof DEMO_USERS[0]) => {
        setSwitching(demo.email);
        try {
          await login(demo.email, 'Password123!');
          showToast(`Switched active session to ${demo.label}`, 'success');
          navigate(demo.path, { replace: true });
        } catch {
          showToast('Failed to switch session', 'error');
        } finally {
          setSwitching(null);
        }
      };

      const handleSignOut = () => {
        logout();
        showToast('Signed out of terminal station', 'info');
        navigate('/login', { replace: true });
      };

      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 50% 20%, #1e293b 0%, #0a0f1d 80%)',
            padding: '24px',
            fontFamily: "'DM Sans', sans-serif",
            color: '#f8fafc',
          }}
        >
          <div
            style={{
              maxWidth: '560px',
              width: '100%',
              background: '#0f172a',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '36px 32px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '16px',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: '#ef4444',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 20px',
              }}
            >
              <ShieldAlert size={32} />
            </div>

            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: '#ef4444',
                textTransform: 'uppercase',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Station Security Boundary
            </span>

            <h2
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#f8fafc',
                margin: '0 0 10px',
                letterSpacing: '-0.3px',
              }}
            >
              Restricted Station Section
            </h2>

            <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6, margin: '0 0 24px' }}>
              Your account <strong style={{ color: '#f8fafc' }}>{user.email}</strong> is currently designated as{' '}
              <span style={{ color: '#38bdf8', fontWeight: 700 }}>{primaryRole}</span>. This specific station is reserved for{' '}
              <span style={{ color: '#fca5a5' }}>{allowedRoles.join(', ')}</span>.
            </p>

            {/* Primary Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
              <button
                type="button"
                onClick={() => navigate(myDefaultRoute)}
                style={{
                  padding: '13px 20px',
                  background: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 20px rgba(239, 68, 68, 0.35)',
                }}
              >
                <span>Go to My Station ({myDefaultRoute})</span>
                <ArrowRight size={16} />
              </button>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  style={{
                    flex: 1,
                    padding: '11px 16px',
                    background: '#1e293b',
                    color: '#cbd5e1',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Home size={15} />
                  <span>Landing Page</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    flex: 1,
                    padding: '11px 16px',
                    background: '#1e293b',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '10px',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Quick Station Switcher — Restricted to Super Admin (Service Provider) & Owner */}
            {isPlatformAdmin || isOwner ? (
              <div
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  paddingTop: '20px',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <UserCheck size={14} color="#94a3b8" />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>
                      {isPlatformAdmin ? 'Service Provider Station Switcher:' : 'Restaurant Station Switcher:'}
                    </span>
                  </div>
                  <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: 800, background: 'rgba(239, 68, 68, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                    {isPlatformAdmin ? 'SUPER ADMIN' : 'OWNER HQ'}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {DEMO_USERS
                    // Owner cannot switch to or see Super Admin profile
                    .filter((demo) => isPlatformAdmin || demo.role !== 'PLATFORM_ADMIN')
                    .map((demo) => {
                    const isCurrent = user.email === demo.email;
                    return (
                      <button
                        key={demo.email}
                        type="button"
                        disabled={isCurrent || switching !== null}
                        onClick={() => handleQuickSwitch(demo)}
                        style={{
                          padding: '7px 12px',
                          background: isCurrent ? 'rgba(239, 68, 68, 0.2)' : '#1e293b',
                          color: isCurrent ? '#fca5a5' : '#cbd5e1',
                          border: '1px solid',
                          borderColor: isCurrent ? '#ef4444' : '#334155',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: isCurrent ? 'default' : 'pointer',
                          opacity: switching && switching !== demo.email ? 0.5 : 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {switching === demo.email && <RefreshCw size={12} className="is-spinning" />}
                        <span>{demo.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  paddingTop: '16px',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
                  Station role reassignment is restricted to the <strong style={{ color: '#94a3b8' }}>ebiZtech Service Provider (Super Admin)</strong> and <strong style={{ color: '#94a3b8' }}>Restaurant Owner</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
