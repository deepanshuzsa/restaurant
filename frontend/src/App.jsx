import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';

import AdminLoginPage from './modules/auth/AdminLoginPage';
import KitchenLoginPage from './modules/auth/KitchenLoginPage';
import ManagerLoginPage from './modules/auth/ManagerLoginPage';
import PortalSelectPage from './modules/auth/PortalSelectPage';
import PosLoginPage from './modules/auth/PosLoginPage';
import AdminDashboard from './modules/super-admin/AdminDashboard';
import UsersPage from './modules/super-admin/UsersPage';
import RolesPage from './modules/super-admin/RolesPage';
import SettingsPage from './modules/super-admin/SettingsPage';
import ReportsPage from './modules/super-admin/ReportsPage';
import AuditLogsPage from './modules/super-admin/AuditLogsPage';
import NotificationsPage from './modules/super-admin/NotificationsPage';

import ManagerDashboard from './modules/manager/ManagerDashboard';
import MenuPage from './modules/manager/MenuPage';
import TablesReservationsPage from './modules/manager/TablesReservationsPage';
import OrdersPage from './modules/manager/OrdersPage';
import InventoryRecipesPage from './modules/manager/InventoryRecipesPage';
import SuppliersPurchasesPage from './modules/manager/SuppliersPurchasesPage';
import HrAttendancePage from './modules/manager/HrAttendancePage';
import FinanceExpensesPage from './modules/manager/FinanceExpensesPage';
import ManagerNotificationsPage from './modules/manager/ManagerNotificationsPage';

import PosTerminalPage from './modules/pos/PosTerminalPage';
import PosOrdersPage from './modules/pos/PosOrdersPage';
import KitchenDisplayPage from './modules/kitchen/KitchenDisplayPage';

function RoleRoute({ allowedRoles, loginPath = '/', children }) {
  const { user, loading, roleSlug } = useAuth();
  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-warning" role="status" />
      </div>
    );
  }
  if (!user) return <Navigate to={loginPath} replace />;
  if (allowedRoles && !allowedRoles.includes(roleSlug)) {
    return <Navigate to={user.dashboard_route || loginPath} replace />;
  }
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={user.dashboard_route || '/'} replace />;
}

function SiteLanding() {
  return (
    <iframe
      src="/site/index.html"
      title="Karigari Restaurant"
      style={{ width: '100%', height: '100vh', border: 0, display: 'block' }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<SiteLanding />} />
              <Route path="/login" element={<PortalSelectPage />} />
              <Route path="/admin" element={<AdminLoginPage />} />
              <Route path="/superadmin" element={<Navigate to="/admin" replace />} />
              <Route path="/manager" element={<ManagerLoginPage />} />
              <Route path="/pos" element={<PosLoginPage />} />
              <Route path="/kitchen" element={<KitchenLoginPage />} />

              {/* Panel 1: Super Admin */}
              <Route path="/admin/dashboard" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><AdminDashboard /></RoleRoute>} />
              <Route path="/admin/users" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><UsersPage /></RoleRoute>} />
              <Route path="/admin/roles" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><RolesPage /></RoleRoute>} />
              <Route path="/admin/settings" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><SettingsPage /></RoleRoute>} />
              <Route path="/admin/reports" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><ReportsPage /></RoleRoute>} />
              <Route path="/admin/audit-logs" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><AuditLogsPage /></RoleRoute>} />
              <Route path="/admin/notifications" element={<RoleRoute allowedRoles={['super_admin']} loginPath="/admin"><NotificationsPage /></RoleRoute>} />

              {/* Panel 2: Restaurant Manager */}
              <Route path="/manager/dashboard" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><ManagerDashboard /></RoleRoute>} />
              <Route path="/manager/menu" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><MenuPage /></RoleRoute>} />
              <Route path="/manager/tables" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><TablesReservationsPage /></RoleRoute>} />
              <Route path="/manager/orders" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><OrdersPage /></RoleRoute>} />
              <Route path="/manager/inventory" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><InventoryRecipesPage /></RoleRoute>} />
              <Route path="/manager/purchases" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><SuppliersPurchasesPage /></RoleRoute>} />
              <Route path="/manager/hr" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><HrAttendancePage /></RoleRoute>} />
              <Route path="/manager/finance" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><FinanceExpensesPage /></RoleRoute>} />
              <Route path="/manager/notifications" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager']} loginPath="/manager"><ManagerNotificationsPage /></RoleRoute>} />

              {/* Panel 3: POS / Cashier */}
              <Route path="/pos/terminal" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager', 'pos_cashier']} loginPath="/pos"><PosTerminalPage /></RoleRoute>} />
              <Route path="/pos/orders" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager', 'pos_cashier']} loginPath="/pos"><PosOrdersPage /></RoleRoute>} />

              {/* Panel 4: Kitchen / Chef */}
              <Route path="/kitchen/display" element={<RoleRoute allowedRoles={['super_admin', 'restaurant_manager', 'kitchen_chef']} loginPath="/kitchen"><KitchenDisplayPage /></RoleRoute>} />

              <Route path="*" element={<HomeRedirect />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
