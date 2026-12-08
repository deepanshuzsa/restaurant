import {
  LayoutDashboard,
  Utensils,
  Grid2x2,
  ClipboardList,
  Boxes,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import DashboardLayout from '../../components/layouts/DashboardLayout';

const NAV_ITEMS = [
  { to: '/manager/dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
  { to: '/manager/menu', label: 'Menu & Categories', icon: Utensils },
  { to: '/manager/tables', label: 'Tables & Reservations', icon: Grid2x2 },
  { to: '/manager/orders', label: 'Order Management', icon: ClipboardList },
  { to: '/manager/inventory', label: 'Inventory & Recipes', icon: Boxes },
  { to: '/manager/purchases', label: 'Suppliers & Purchases', icon: Truck },
  { to: '/manager/hr', label: 'Staff & Attendance', icon: Users },
  { to: '/manager/finance', label: 'Expenses & Finance', icon: Wallet },
];

export default function ManagerLayout({ children }) {
  return (
    <DashboardLayout panelClass="panel-manager" panelLabel="Restaurant Manager" navItems={NAV_ITEMS}>
      {children}
    </DashboardLayout>
  );
}
