import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDefaultRouteForUser } from '../config/navigation';
import EbizTechLogo from '../components/EbizTechLogo';
import {
  getManagedRestaurants,
  getProvisionedAccounts,
  type RestaurantAccount,
} from '../config/restaurants';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldAlert,
  Eye,
  EyeOff,
  UserCheck,
  QrCode,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemoLogin, setIsDemoLogin] = useState(false);

  const [selectedBrand, setSelectedBrand] = useState('Sai Hotel');
  const [managedBrands, setManagedBrands] = useState<string[]>([]);
  const [allAccounts, setAllAccounts] = useState<RestaurantAccount[]>([]);

  useEffect(() => {
    const refreshAccounts = () => {
      const rests = getManagedRestaurants();
      setManagedBrands(rests.map((r) => r.name));
      setAllAccounts(getProvisionedAccounts());
    };
    refreshAccounts();

    window.addEventListener('ebiz_restaurants_updated', refreshAccounts);
    window.addEventListener('ebiz_users_updated', refreshAccounts);
    return () => {
      window.removeEventListener('ebiz_restaurants_updated', refreshAccounts);
      window.removeEventListener('ebiz_users_updated', refreshAccounts);
    };
  }, []);

  // Filter accounts for the selected brand plus Super Admin
  const visibleAccounts = allAccounts.filter(
    (a) => a.role === 'PLATFORM_ADMIN' || a.restaurantName === selectedBrand
  );

  const handleFillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError(null);
    setIsDemoLogin(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login(email, password);
      const allRoles = [
        ...(user.roles || []),
        ...(user.memberships?.map((m) => m.role) || []),
      ].map((r) => r.toUpperCase().trim());

      const userDefault = getDefaultRouteForUser(allRoles);
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname;
      const isPlatformAdmin = allRoles.includes('PLATFORM_ADMIN');
      const isOwner = allRoles.includes('ORGANIZATION_OWNER');
      const isManager = allRoles.includes('BRANCH_MANAGER');

      if (isPlatformAdmin) {
        localStorage.setItem('ebiz_provider_mode', 'true');
      } else {
        localStorage.removeItem('ebiz_provider_mode');
      }

      // Check if `from` route is strictly permitted for this user's active role
      const canAccessFrom = Boolean(
        from &&
        from !== '/login' &&
        from !== '/' &&
        (
          isPlatformAdmin ||
          (isOwner && !from.startsWith('/super-admin')) ||
          (isManager && !from.startsWith('/super-admin')) ||
          (allRoles.includes('WAITER') && (from.startsWith('/waiter') || from.startsWith('/kitchen/live') || from.startsWith('/support'))) ||
          (allRoles.includes('CASHIER') && (from.startsWith('/billing') || from.startsWith('/support'))) ||
          (allRoles.includes('KITCHEN_STAFF') && (from.startsWith('/kitchen') || from.startsWith('/inventory') || from.startsWith('/support')))
        )
      );

      if (!isDemoLogin && canAccessFrom && from) {
        navigate(from, { replace: true });
        return;
      }

      // Always land cleanly on designated station
      navigate(userDefault, { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid email or password. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#0a0f1d',
        color: '#f8fafc',
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Left Brand Panel */}
      <div
        style={{
          flex: 1,
          background: 'radial-gradient(circle at 15% 25%, #1e293b 0%, #0a0f1d 85%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '64px',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        }}
        className="d-none d-lg-flex"
      >
        <div style={{ maxWidth: '520px', margin: '0 auto' }}>
          <div style={{ marginBottom: '32px' }}>
            <EbizTechLogo height={34} theme="dark" showTagline={true} />
            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#ef4444', background: 'rgba(239, 68, 68, 0.15)', padding: '2px 8px', borderRadius: '4px', letterSpacing: '0.04em' }}>
                RESTAURANT OS
              </span>
              <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600 }}>
                Managed Enterprise Technology for Restaurant Owners
              </span>
            </div>
          </div>

          <h1 style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px' }}>
            The Operating System for Modern Dining.
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '16px', lineHeight: 1.6 }}>
            Comprehensive management technology services provided by ebiZtech: centralized multi-branch control, real-time live kitchen display systems, inventory automation, and audited daily settlements for restaurant owners.
          </p>

          <div style={{ marginTop: '36px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              'Real-Time Kitchen Display System (KOT)',
              'Multi-Branch Consolidated Dashboard',
              'Role-Based Access: 6 Station User Types',
              'GST-Ready Billing & Thermal Receipts',
              'Full Staff Profile & Roster Oversight',
            ].map((text) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '7px',
                    background: 'rgba(239, 68, 68, 0.15)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 10 10">
                    <path
                      d="M1.5 5l2.5 2.5 4.5-4.5"
                      stroke="#ef4444"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                </div>
                <span style={{ fontSize: '14px', color: '#cbd5e1', fontWeight: 500 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '60px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          margin: '0 auto',
        }}
      >
        <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#94a3b8',
              fontSize: '13px',
              fontWeight: 600,
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = '#f8fafc';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8';
            }}
          >
            ← Back to Home
          </button>
          <EbizTechLogo height={20} theme="dark" showTagline={false} />
        </div>

        <div style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 8px' }}>Sign In</h2>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
            Enter your account credentials to access your workspace.
          </p>
        </div>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '14px 16px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              color: '#fca5a5',
              fontSize: '14px',
              marginBottom: '24px',
            }}
          >
            <ShieldAlert size={18} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: '#cbd5e1' }}>
              Email Address
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: '#131b2e',
                border: '1px solid #1e293b',
                borderRadius: '12px',
                padding: '12px 16px',
              }}
            >
              <Mail size={18} color="#64748b" />
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  width: '100%',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#cbd5e1' }}>Password</label>
              <span
                style={{ fontSize: '12px', color: '#94a3b8', cursor: 'pointer' }}
                onClick={() => showToast('Please contact your restaurant owner or platform admin to reset password credentials.', 'info', 'Password Recovery')}
              >
                Forgot password?
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: '#131b2e',
                border: '1px solid #1e293b',
                borderRadius: '12px',
                padding: '12px 16px',
              }}
            >
              <Lock size={18} color="#64748b" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  width: '100%',
                  fontSize: '14px',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 0 }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#94a3b8' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: '#ef4444' }}
              />
              Remember this device
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '4px',
              padding: '14px',
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 8px 20px rgba(239, 68, 68, 0.3)',
              transition: 'all 0.2s',
            }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Workspace'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Customer Self-Service Direct Access */}
        <div style={{ marginTop: '20px', padding: '14px', background: 'rgba(239, 68, 68, 0.08)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#ef4444', color: '#fff', display: 'grid', placeItems: 'center' }}>
              <QrCode size={20} />
            </div>
            <div>
              <strong style={{ fontSize: '13px', color: '#fff', display: 'block' }}>Dine-In Customer Experience</strong>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Contactless Table T-01 QR Digital Menu</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/menu/T-01')}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Launch Customer Menu &rarr;
          </button>
        </div>

        {/* Quick Testing Bar with Dynamic Brand Selection */}
        <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <UserCheck size={14} color="#94a3b8" />
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#94a3b8' }}>Autofill Staff Account:</span>
            </div>
            {/* Brand switcher pills */}
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto' }}>
              {managedBrands.map((b) => (
                <button
                  key={b}
                  type="button"
                  className="brand-pill"
                  onClick={() => setSelectedBrand(b)}
                  style={{
                    background: selectedBrand === b ? '#ef4444' : 'rgba(255, 255, 255, 0.05)',
                    color: '#fff',
                    border: '1px solid',
                    borderColor: selectedBrand === b ? '#ef4444' : '#334155',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {visibleAccounts.map((acc) => (
              <button
                type="button"
                key={acc.email}
                onClick={() => handleFillDemo(acc.email)}
                style={{
                  background: email === acc.email ? '#ef4444' : '#1e293b',
                  color: '#fff',
                  border: '1px solid #334155',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'background 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <span>{acc.label}</span>
                {acc.role === 'PLATFORM_ADMIN' && <span style={{ fontSize: '9px', background: '#dc2626', padding: '1px 4px', borderRadius: '4px' }}>SA</span>}
              </button>
            ))}
          </div>
          <div style={{ marginTop: '10px' }}>
            <small style={{ color: '#64748b', fontSize: '11px' }}>
              Password for all seeded & provisioned accounts: <code>Password123!</code>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
