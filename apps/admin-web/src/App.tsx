
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import SuperAdminDashboard from './SuperAdminDashboard';
import OwnerDashboard from './OwnerDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/super-admin/dashboard" replace />}
        />
        <Route
          path="/super-admin/dashboard"
          element={<SuperAdminDashboard />}
        />
        <Route
          path="/owner/dashboard"
          element={<OwnerDashboard />}
        />
        <Route
          path="*"
          element={<Navigate to="/super-admin/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
