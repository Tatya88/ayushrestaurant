import {
  BrowserRouter,
  Route,
  Routes,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { SupportProvider } from './context/SupportContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import {
  LandingPage,
  LoginPage,
  SuperAdminPage,
  OwnerDashboardPage,
  CashierBillingPage,
  WaiterPOSPage,
  KitchenDashboardPage,
  KitchenLivePage,
  InventoryPage,
  StaffManagementPage,
  ReportsPage,
  SettingsPage,
  SupportCenterPage,
  CustomerDigitalMenuPage,
  NotFoundPage,
} from './pages';


export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <SupportProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Authentication Route */}
              <Route path="/login" element={<LoginPage />} />

              {/* Public Customer Self-Service Digital Menu by Table QR */}
              <Route path="/menu/:tableId" element={<CustomerDigitalMenuPage />} />

          {/* Protected Application Layout & Pages */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Super Admin ONLY */}
            <Route
              path="/super-admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                  <SuperAdminPage />
                </ProtectedRoute>
              }
            />

            {/* Waiter / Captain Table POS */}
            <Route
              path="/waiter/orders"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'WAITER']}>
                  <WaiterPOSPage />
                </ProtectedRoute>
              }
            />

            {/* Restaurant Owner, Branch Manager & Operations Overview */}
            <Route
              path="/owner/dashboard"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER']}>
                  <OwnerDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Cashier Billing & POS */}
            <Route
              path="/billing"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'CASHIER']}>
                  <CashierBillingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/billing"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'CASHIER']}>
                  <CashierBillingPage />
                </ProtectedRoute>
              }
            />

            {/* Kitchen Staff KDS */}
            <Route
              path="/kitchen/dashboard"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'KITCHEN_STAFF']}>
                  <KitchenDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Live KOT Stream (Kitchen Staff, Waiters & Managers) */}
            <Route
              path="/kitchen/live"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'KITCHEN_STAFF', 'WAITER']}>
                  <KitchenLivePage />
                </ProtectedRoute>
              }
            />

            {/* Inventory (Super Admin, Owner, Manager, Kitchen) */}
            <Route
              path="/inventory"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'KITCHEN_STAFF']}>
                  <InventoryPage />
                </ProtectedRoute>
              }
            />

            {/* Staff & Captains Roster */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER']}>
                  <StaffManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/:id"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER']}>
                  <StaffManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Sales & Tax Reports */}
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'CASHIER']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Store & Tax Settings */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER']}>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Terminal Support & Assistance Desk (All Station Roles) */}
            <Route
              path="/support"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'BRANCH_MANAGER', 'CASHIER', 'WAITER', 'KITCHEN_STAFF']}>
                  <SupportCenterPage />
                </ProtectedRoute>
              }
            />

            {/* 404 Inside Protected Shell */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Root ALWAYS opens Pre-login Landing Page */}
          <Route path="/" element={<LandingPage />} />
        </Routes>
      </BrowserRouter>
    </SupportProvider>
    </ToastProvider>
  </AuthProvider>
  );
}
