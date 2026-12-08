import {
  LayoutDashboard,
  Utensils,
  Grid2x2,
  ClipboardList,
  Boxes,
  Truck,
  Users,
  Wallet,
  MonitorPlay,
  Bell,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layouts/DashboardLayout';

const NAV_ITEMS = [
  { group: 'Operations', to: '/manager/dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
  { group: 'Operations', to: '/manager/orders', label: 'Order Management', icon: ClipboardList },
  { group: 'Operations', to: '/manager/notifications', label: 'Send Notifications', icon: Bell },
  { group: 'Menu & Floor', to: '/manager/menu', label: 'Menu & Categories', icon: Utensils },
  { group: 'Menu & Floor', to: '/manager/tables', label: 'Tables & Reservations', icon: Grid2x2 },
  { group: 'Supply Chain', to: '/manager/inventory', label: 'Inventory & Recipes', icon: Boxes },
  { group: 'Supply Chain', to: '/manager/purchases', label: 'Suppliers & Purchases', icon: Truck },
  { group: 'People & Finance', to: '/manager/hr', label: 'Staff & Attendance', icon: Users },
  { group: 'People & Finance', to: '/manager/finance', label: 'Expenses & Finance', icon: Wallet },
];

export default function ManagerLayout({ children }) {
  const quickActions = (
    <Link to="/pos/terminal" className="btn btn-sm btn-erp-primary d-none d-md-inline-flex align-items-center gap-1.5">
      <MonitorPlay size={14} /> Open POS
    </Link>
  );

  return (
    <DashboardLayout
      panelClass="panel-manager"
      panelLabel="Restaurant Manager"
      navItems={NAV_ITEMS}
      quickActions={quickActions}
    >
      {children}
    </DashboardLayout>
  );
}
