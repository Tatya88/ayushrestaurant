import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import SuperAdminDashboard from './SuperAdminDashboard';
import OwnerDashboard from './OwnerDashboard';
import KitchenDashboard from './KitchenDashboard';
import KitchenLiveDashboard from './KitchenLiveDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to="/super-admin/dashboard"
              replace
            />
          }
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
          path="/kitchen/dashboard"
          element={<KitchenDashboard />}
        />

        <Route
          path="/kitchen/live"
          element={<KitchenLiveDashboard />}
        />

        <Route
          path="*"
          element={
            <Navigate
              to="/super-admin/dashboard"
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}