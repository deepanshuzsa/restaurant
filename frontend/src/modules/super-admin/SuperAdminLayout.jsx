import {
  LayoutDashboard,
  Users,
  Shield,
  Settings,
  BarChart3,
  History,
  Store,
  MonitorPlay,
  ChefHat,
} from 'lucide-react';
import DashboardLayout from '../../components/layouts/DashboardLayout';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
  { to: '/admin/settings', label: 'Restaurant & System', icon: Settings },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  { to: '/manager/dashboard', label: 'Manager Operations', icon: Store },
  { to: '/pos/terminal', label: 'POS Terminal', icon: MonitorPlay },
  { to: '/kitchen/display', label: 'Kitchen Display', icon: ChefHat },
];

export default function SuperAdminLayout({ children }) {
  return (
    <DashboardLayout panelClass="panel-super-admin" panelLabel="Super Admin" navItems={NAV_ITEMS}>
      {children}
    </DashboardLayout>
  );
}
