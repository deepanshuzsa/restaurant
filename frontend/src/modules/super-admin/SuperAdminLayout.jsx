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
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layouts/DashboardLayout';

const NAV_ITEMS = [
  { group: 'Governance', to: '/admin/dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
  { group: 'Governance', to: '/admin/users', label: 'User Management', icon: Users },
  { group: 'Governance', to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
  { group: 'System & Analytics', to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { group: 'System & Analytics', to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  { group: 'System & Analytics', to: '/admin/settings', label: 'Restaurant & System', icon: Settings },
  { group: 'Workspaces', to: '/manager/dashboard', label: 'Manager Operations', icon: Store },
  { group: 'Workspaces', to: '/pos/terminal', label: 'POS Terminal', icon: MonitorPlay },
  { group: 'Workspaces', to: '/kitchen/display', label: 'Kitchen Display', icon: ChefHat },
];

export default function SuperAdminLayout({ children }) {
  const quickActions = (
    <div className="d-none d-xl-flex align-items-center gap-1.5">
      <Link to="/pos/terminal" className="btn btn-sm btn-erp-ghost d-inline-flex align-items-center gap-1.5">
        <MonitorPlay size={14} style={{ color: 'var(--panel-accent)' }} /> POS
      </Link>
      <Link to="/kitchen/display" className="btn btn-sm btn-erp-ghost d-inline-flex align-items-center gap-1.5">
        <ChefHat size={14} style={{ color: 'var(--panel-accent)' }} /> KDS
      </Link>
    </div>
  );

  return (
    <DashboardLayout
      panelClass="panel-super-admin"
      panelLabel="Super Admin"
      navItems={NAV_ITEMS}
      quickActions={quickActions}
    >
      {children}
    </DashboardLayout>
  );
}
