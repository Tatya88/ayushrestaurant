import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { getNavigationForUser } from '../config/navigation';
import { useAuth } from '../context/AuthContext';

export const Layout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const { user } = useAuth();

  const userRoles = [
    ...(user?.roles || []),
    ...(user?.memberships?.map((m) => m.role) || []),
  ].map((r) => r.toUpperCase().trim());
  const navigation = getNavigationForUser(userRoles);

  // Friendly role titles
  const roleDisplayMap: Record<string, string> = {
    PLATFORM_ADMIN: 'Super Administrator',
    ORGANIZATION_OWNER: 'Restaurant Owner',
    BRANCH_MANAGER: 'Branch Manager',
    CASHIER: 'Cashier / Billing',
    KITCHEN_STAFF: 'Kitchen Staff / Chef',
    WAITER: 'Service Captain',
  };

  const primaryRole = userRoles[0] || 'BRANCH_MANAGER';
  const userRole = roleDisplayMap[primaryRole] || primaryRole;
  const userName = user ? `${user.firstName} ${user.lastName}` : 'Authorized User';
  const userEmail = user?.email || 'user@restaurantos.in';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f7fb' }}>
      {/* Main Responsive App Shell */}
      <div className="app-shell" style={{ flex: 1, minHeight: '100vh' }}>
        {mobileOpen && (
          <button
            type="button"
            className="sidebar-backdrop"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Shared Reusable Sidebar adapted to User Role */}
        <Sidebar
          isOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          navigation={navigation}
          userName={userName}
          userRole={userRole}
        />

        {/* Main Content Area */}
        <div className="main-area" style={{ flex: 1, minWidth: 0 }}>
          <Topbar
            onMenuClick={() => setMobileOpen(true)}
            searchValue={globalSearch}
            onSearchChange={setGlobalSearch}
            userName={userName}
            userRole={userRole}
            userEmail={userEmail}
          />

          <main className="page-content">
            <Outlet context={{ globalSearch }} />
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
