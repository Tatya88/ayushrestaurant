import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Headphones, LogOut, X, Globe } from 'lucide-react';
import type { NavItem } from '../config/navigation';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EbizTechLogo from './EbizTechLogo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: NavItem[];
  userRole?: string;
  userName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  navigation,
  userRole = 'Platform Administrator',
  userName = 'Super Admin',
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { showToast } = useToast();

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <aside className={`sidebar ${isOpen ? 'is-open' : ''}`}>
      {/* Brand Header */}
      <div className="brand" style={{ padding: '20px 16px 18px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <EbizTechLogo height={22} theme="dark" showTagline={true} />
          <button
            type="button"
            className="mobile-close"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '10px', fontWeight: 800, color: '#ef4444', background: 'rgba(239, 68, 68, 0.15)', padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.04em' }}>
            RESTAURANT OS
          </span>
          <span style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>Managed Edition</span>
        </div>
      </div>

      <div style={{ padding: '0 16px 12px' }}>
        <button
          type="button"
          onClick={() => {
            navigate('/');
            onClose();
          }}
          data-testid="sidebar-public-website-btn"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(255, 255, 255, 0.06)',
            color: '#38bdf8',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            border: '1px solid rgba(56, 189, 248, 0.25)',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <Globe size={16} />
          <span>Public Website</span>
        </button>
      </div>

      <div className="sidebar-section-label">HOTEL & OUTLET STATIONS</div>

      {/* Nav List */}
      <nav className="nav-list" aria-label="Main navigation">
        {navigation.map((item) => {
          const Icon = item.icon;
          const currentUrl = `${location.pathname}${location.search}`;
          const isItemActive =
            item.path.includes('?')
              ? currentUrl === item.path
              : location.pathname === item.path && !location.search;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={`nav-item ${isItemActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">
                <Icon size={18} />
              </span>
              <span>{item.name}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Area */}
      <div className="sidebar-footer">
        <div className="help-box">
          <div className="help-icon">
            <Headphones size={18} />
          </div>
          <strong>Need assistance?</strong>
          <span>Terminal support line active.</span>
          <button
            type="button"
            onClick={() => {
              navigate('/support');
              onClose();
            }}
          >
            Support Center
          </button>
        </div>

        <div className="user-profile-widget">
          <div className="avatar">
            {userName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="user-info">
            <strong>{userName}</strong>
            <small>{userRole}</small>
          </div>
          <button
            type="button"
            className="logout-button"
            title="Sign out of station"
            aria-label="Sign out"
            onClick={handleLogout}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
