import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  Clock,
  DollarSign,
  Grid2x2,
  ShoppingBag,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/format';
import { getChartOptions } from '../../utils/chartConfig';
import ManagerLayout from './ManagerLayout';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import StatusBadge from '../../components/common/StatusBadge';
import { AlertWidget, ProgressWidget, StatusOverviewWidget } from '../../components/common/Widgets';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function ManagerDashboard() {
  const { settings } = useAuth();
  const { theme } = useTheme();
  const sym = settings?.currency_symbol || '₹';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/manager/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  const k = data?.kpis || {};
  const totalTables = (k.available_tables ?? 0) + (k.occupied_tables ?? 0);
  const totalOrdersToday = (k.pending_orders ?? 0) + (k.completed_orders ?? 0) + (k.cancelled_orders ?? 0);

  const trendChart = {
    labels: (data?.trends || []).map((t) => t.label),
    datasets: [
      {
        label: 'Daily Sales',
        data: (data?.trends || []).map((t) => t.sales),
        borderColor: '#087F5B',
        backgroundColor: 'rgba(8, 127, 91, 0.14)',
        borderWidth: 2.5,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.36,
      },
    ],
  };

  const alertItems = (data?.low_stock_items || []).map((item) => ({
    id: item.id,
    title: item.name,
    subtitle: `Minimum threshold: ${item.minimum_stock} ${item.unit}`,
    badge: <span className="erp-badge badge-danger">{item.current_stock} {item.unit}</span>,
  }));

  return (
    <ManagerLayout>
      <MotionPage>
        {/* Emerald & Teal Operations Hero */}
        <div className="erp-hero-banner mb-4">
          <div className="row align-items-center g-3 position-relative">
            <div className="col-lg-8">
              <div className="d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill mb-2" style={{ background: 'rgba(255, 255, 255, 0.16)', color: '#FAF8F3', fontSize: '0.72rem', fontWeight: 600 }}>
                <Activity size={13} /> LIVE FLOOR &amp; OPERATIONS BI
              </div>
              <h2 className="fw-bold font-display mb-1" style={{ color: '#FAF8F3' }}>
                Restaurant Operations Dashboard
              </h2>
              <p className="small mb-0" style={{ color: 'rgba(250, 248, 243, 0.78)' }}>
                Monitor live dining room capacity, order fulfillment, inventory health, and daily revenue velocity.
              </p>
            </div>
            <div className="col-lg-4 d-flex justify-content-lg-end gap-2 flex-wrap">
              <Link to="/manager/orders" className="btn btn-sm fw-semibold px-3 py-2 d-inline-flex align-items-center gap-1" style={{ background: '#FAF8F3', color: '#087F5B' }}>
                Manage Orders <ArrowUpRight size={15} />
              </Link>
              <Link to="/manager/tables" className="btn btn-sm fw-semibold px-3 py-2 text-light" style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.2)' }}>
                Floor Plan
              </Link>
            </div>
          </div>
        </div>

        {/* Primary KPI Row */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <StatCard
              loading={loading}
              variant="gradient"
              title="Today's Sales"
              value={formatCurrency(k.today_sales, sym)}
              icon={DollarSign}
              subtitle={`${k.today_orders || 0} orders today`}
            />
          </div>
          <div className="col-6 col-md-6 col-xl-3">
            <StatCard
              loading={loading}
              variant="featured"
              title="Monthly Revenue"
              value={formatCurrency(k.monthly_revenue, sym)}
              icon={ShoppingBag}
              accentColor="#087F5B"
              subtitle="Month-to-date"
            />
          </div>
          <div className="col-6 col-md-6 col-xl-3">
            <StatCard
              loading={loading}
              variant="featured"
              title="Tables Available"
              value={`${k.available_tables ?? 0} / ${totalTables}`}
              icon={Grid2x2}
              accentColor="#0F766E"
              progress={totalTables > 0 ? Math.round(((k.available_tables ?? 0) / totalTables) * 100) : 0}
              subtitle={`${k.occupied_tables || 0} occupied`}
            />
          </div>
          <div className="col-12 col-md-6 col-xl-3">
            <StatCard
              loading={loading}
              variant="featured"
              title="Active Reservations"
              value={k.active_reservations ?? 0}
              icon={CalendarClock}
              accentColor="#C6A15B"
              subtitle="Upcoming & seated guests"
            />
          </div>
        </div>

        {/* Secondary Compact Row */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <StatCard loading={loading} variant="compact" title="Pending Orders" value={k.pending_orders ?? 0} icon={Clock} accentColor="#E6A23C" subtitle={`${k.completed_orders || 0} completed`} />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard loading={loading} variant="compact" title="Monthly Expenses" value={formatCurrency(k.monthly_expenses, sym)} icon={XCircle} accentColor="#DC4545" subtitle={`${k.cancelled_orders || 0} cancelled`} />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard loading={loading} variant="compact" title="Active Staff" value={k.total_staff ?? 0} icon={Users} subtitle="On payroll" />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard loading={loading} variant="compact" title="Low Stock Alerts" value={k.low_stock_alerts ?? 0} icon={AlertTriangle} accentColor="#DC4545" subtitle="Items need reorder" />
          </div>
        </div>

        {/* Analytics + Progress + Status + Alerts */}
        <div className="row g-3 mb-4">
          <div className="col-lg-7">
            <ChartCard title="7-Day Sales Trend" subtitle="Gross daily sales performance" icon={TrendingUp}>
              <Line data={trendChart} options={getChartOptions(theme)} />
            </ChartCard>
          </div>
          <div className="col-lg-5">
            <div className="row g-3 h-100">
              <div className="col-12">
                <ProgressWidget
                  title="Operational Capacity"
                  subtitle="Live table & order throughput"
                  loading={loading}
                  items={[
                    {
                      label: 'Occupied Tables',
                      value: k.occupied_tables ?? 0,
                      max: Math.max(1, totalTables),
                      color: '#087F5B',
                    },
                    {
                      label: 'Completed Orders',
                      value: k.completed_orders ?? 0,
                      max: Math.max(1, totalOrdersToday),
                      color: '#16A36A',
                    },
                    {
                      label: 'Pending Queue',
                      value: k.pending_orders ?? 0,
                      max: Math.max(1, totalOrdersToday),
                      color: '#E6A23C',
                    },
                  ]}
                />
              </div>
              <div className="col-12">
                <StatusOverviewWidget
                  title="Floor & Order Status"
                  loading={loading}
                  items={[
                    { label: 'Available', status: 'available', count: k.available_tables ?? 0 },
                    { label: 'Occupied', status: 'occupied', count: k.occupied_tables ?? 0 },
                    { label: 'Completed', status: 'completed', count: k.completed_orders ?? 0 },
                    { label: 'Cancelled', status: 'cancelled', count: k.cancelled_orders ?? 0 },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Low Stock Watchlist + Recent Floor & Takeaway Orders */}
        <div className="row g-3">
          <div className="col-lg-4">
            <AlertWidget
              title="Low Stock Watchlist"
              subtitle="Items below minimum threshold"
              items={alertItems}
              loading={loading}
              emptyMessage="All inventory stock levels are healthy."
              action={
                <Link to="/manager/inventory" className="small text-decoration-none fw-semibold" style={{ color: 'var(--panel-accent)' }}>
                  Restock
                </Link>
              }
            />
          </div>
          <div className="col-lg-8">
            <div className="erp-card p-3 p-md-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold font-display mb-0">Recent Floor &amp; Takeaway Orders</h6>
                <Link to="/manager/orders" className="small text-decoration-none fw-semibold" style={{ color: 'var(--panel-accent)' }}>
                  View all orders
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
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
                        <td className="small fw-semibold font-mono">{formatCurrency(o.grand_total, sym)}</td>
                        <td><StatusBadge status={o.status} /></td>
                        <td><StatusBadge status={o.payment_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </MotionPage>
    </ManagerLayout>
  );
}
