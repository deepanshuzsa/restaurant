import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  DollarSign,
  Grid2x2,
  ShoppingBag,
  Users,
  XCircle,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function ManagerDashboard() {
  const { settings } = useAuth();
  const sym = settings?.currency_symbol || '₹';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/manager/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  const k = data?.kpis || {};
  const trendChart = {
    labels: (data?.trends || []).map((t) => t.label),
    datasets: [
      {
        label: 'Daily Sales',
        data: (data?.trends || []).map((t) => t.sales),
        borderColor: '#16866A',
        backgroundColor: 'rgba(22, 134, 106, 0.14)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <ManagerLayout>
      <PageHeader
        title="Restaurant Operations Dashboard"
        subtitle="Live floor, kitchen, inventory, and daily revenue snapshot."
        breadcrumbs={[{ label: 'Manager' }, { label: 'Dashboard' }]}
      />

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Today's Sales" value={formatCurrency(k.today_sales, sym)} icon={DollarSign} subtitle={`${k.today_orders || 0} orders today`} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Pending Orders" value={k.pending_orders ?? 0} icon={Clock} subtitle={`${k.completed_orders || 0} completed`} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Tables Available" value={`${k.available_tables ?? 0} / ${(k.available_tables ?? 0) + (k.occupied_tables ?? 0)}`} icon={Grid2x2} subtitle={`${k.occupied_tables || 0} occupied`} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Active Reservations" value={k.active_reservations ?? 0} icon={CalendarClock} subtitle="Upcoming & seated" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Monthly Revenue" value={formatCurrency(k.monthly_revenue, sym)} icon={ShoppingBag} subtitle="Month-to-date" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Monthly Expenses" value={formatCurrency(k.monthly_expenses, sym)} icon={XCircle} subtitle={`${k.cancelled_orders || 0} cancelled orders`} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Active Staff" value={k.total_staff ?? 0} icon={Users} subtitle="On payroll" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Low Stock Alerts" value={k.low_stock_alerts ?? 0} icon={AlertTriangle} subtitle="Items need reorder" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <ChartCard title="7-Day Sales Trend" subtitle="Gross daily sales performance">
            <Line data={trendChart} options={{ responsive: true, maintainAspectRatio: false }} />
          </ChartCard>
        </div>
        <div className="col-lg-4">
          <div className="erp-card p-3 h-100">
            <h6 className="fw-bold font-display mb-3">Low Stock Watchlist</h6>
            {(data?.low_stock_items || []).length === 0 ? (
              <div className="small text-muted d-flex align-items-center gap-2">
                <CheckCircle2 size={16} className="text-success" /> All stock levels healthy.
              </div>
            ) : (
              (data?.low_stock_items || []).map((item) => (
                <div key={item.id} className="d-flex justify-content-between align-items-center py-2 border-bottom small">
                  <div>
                    <div className="fw-semibold">{item.name}</div>
                    <div className="text-muted">Min: {item.minimum_stock} {item.unit}</div>
                  </div>
                  <span className="erp-badge badge-danger">{item.current_stock} {item.unit}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="erp-card p-3">
        <h6 className="fw-bold font-display mb-3">Recent Floor & Takeaway Orders</h6>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead>
              <tr className="small text-muted">
                <th>Order #</th>
                <th>Type</th>
                <th>Table</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recent_orders || []).map((o) => (
                <tr key={o.id}>
                  <td className="font-mono small fw-semibold">{o.order_number}</td>
                  <td className="small text-capitalize">{o.order_type?.replace('_', ' ')}</td>
                  <td className="small">{o.table?.table_number || '—'}</td>
                  <td className="small">{o.items?.length || 0} items</td>
                  <td className="small fw-semibold">{formatCurrency(o.grand_total, sym)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td><StatusBadge status={o.payment_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ManagerLayout>
  );
}
