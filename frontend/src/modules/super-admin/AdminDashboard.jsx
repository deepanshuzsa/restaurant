import { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Crown,
  DollarSign,
  Receipt,
  ShoppingBag,
  TrendingUp,
  UserCheck,
  Users,
  Utensils,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { getChartOptions, getDoughnutOptions } from '../../utils/chartConfig';
import SuperAdminLayout from './SuperAdminLayout';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import StatusBadge from '../../components/common/StatusBadge';
import { ActivityTimelineWidget, ComparisonWidget, RankedListWidget } from '../../components/common/Widgets';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function AdminDashboard() {
  const { user, settings } = useAuth();
  const { theme } = useTheme();
  const sym = settings?.currency_symbol || '₹';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  const k = data?.kpis || {};
  const netMargin = Number(k.monthly_revenue || 0) - Number(k.monthly_expenses || 0);

  const salesChartData = {
    labels: (data?.sales_chart || []).map((d) => d.label),
    datasets: [
      {
        label: 'Revenue',
        data: (data?.sales_chart || []).map((d) => d.revenue),
        borderColor: '#C6A15B',
        backgroundColor: 'rgba(198, 161, 91, 0.16)',
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.38,
      },
      {
        label: 'Expenses',
        data: (data?.sales_chart || []).map((d) => d.expenses),
        borderColor: '#DC4545',
        backgroundColor: 'rgba(220, 69, 69, 0.08)',
        borderWidth: 2,
        pointRadius: 3,
        fill: true,
        tension: 0.38,
      },
    ],
  };

  const orderStatusData = {
    labels: Object.keys(data?.order_stats || {}).map((s) => s.replace(/_/g, ' ')),
    datasets: [
      {
        data: Object.values(data?.order_stats || {}),
        backgroundColor: ['#E6A23C', '#3986D8', '#6366F1', '#16A36A', '#087F5B', '#DC4545'],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const topItemsData = {
    labels: (data?.top_selling || []).map((i) => i.item_name),
    datasets: [
      {
        label: 'Qty Sold',
        data: (data?.top_selling || []).map((i) => i.total_qty),
        backgroundColor: '#C6A15B',
        hoverBackgroundColor: '#E7C98B',
        borderRadius: 6,
        barThickness: 18,
      },
    ],
  };

  const activityItems = (data?.recent_activities || []).slice(0, 6).map((act) => ({
    id: act.id,
    title: act.description || act.action,
    description: `${act.user?.name || 'System'} • ${act.module || 'ERP'}`,
    time: formatDateTime(act.created_at),
    color: '#C6A15B',
  }));

  return (
    <SuperAdminLayout>
      <MotionPage>
        {/* Luxury Executive Welcome Banner */}
        <div className="erp-hero-banner mb-4">
          <div className="row align-items-center g-3 position-relative">
            <div className="col-lg-8">
              <div className="d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill mb-2" style={{ background: 'rgba(198, 161, 91, 0.2)', color: '#E7C98B', fontSize: '0.73rem', fontWeight: 600 }}>
                <Crown size={13} /> EXECUTIVE COMMAND CENTER
              </div>
              <h2 className="fw-bold font-display mb-1" style={{ color: '#FAF8F3' }}>
                Welcome back, {user?.name || 'Administrator'}
              </h2>
              <p className="small mb-0" style={{ color: 'rgba(250, 248, 243, 0.72)' }}>
                Real-time financial performance, order velocity, and governance telemetry for{' '}
                <strong style={{ color: '#E7C98B' }}>{settings?.restaurant_name || 'Aurelia Bistro'}</strong>.
              </p>
            </div>
            <div className="col-lg-4 d-flex justify-content-lg-end gap-2 flex-wrap">
              <Link to="/admin/reports" className="btn btn-sm fw-semibold px-3 py-2 d-inline-flex align-items-center gap-1.5" style={{ background: '#C6A15B', color: '#111827' }}>
                Executive Reports <ArrowUpRight size={15} />
              </Link>
              <Link to="/admin/users" className="btn btn-sm fw-semibold px-3 py-2 text-light" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)' }}>
                Manage Staff
              </Link>
            </div>
          </div>
        </div>

        {/* Primary KPI Grid — Mixed Visual Styles */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <StatCard
              loading={loading}
              variant="gradient"
              title="Today's Revenue"
              value={formatCurrency(k.today_revenue, sym)}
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
              icon={TrendingUp}
              accentColor="#C6A15B"
              subtitle="Current month gross"
            />
          </div>
          <div className="col-6 col-md-6 col-xl-3">
            <StatCard
              loading={loading}
              variant="featured"
              title="Monthly Expenses"
              value={formatCurrency(k.monthly_expenses, sym)}
              icon={Receipt}
              accentColor="#DC4545"
              subtitle="Recorded outgoings"
            />
          </div>
          <div className="col-12 col-md-6 col-xl-3">
            <ComparisonWidget
              title="Monthly P&L Snapshot"
              leftLabel="Gross Revenue"
              leftValue={formatCurrency(k.monthly_revenue, sym)}
              leftColor="#16A36A"
              rightLabel="Net Position"
              rightValue={formatCurrency(netMargin, sym)}
              rightColor={netMargin >= 0 ? '#C6A15B' : '#DC4545'}
              footer={`${k.total_staff ?? 0} active staff • ${k.total_customers ?? 0} customers`}
            />
          </div>
        </div>

        {/* Secondary Operational KPIs — Compact Variant */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-2 col-md-4">
            <StatCard loading={loading} variant="compact" title="Active Staff" value={k.total_staff ?? 0} icon={UserCheck} subtitle="On payroll" />
          </div>
          <div className="col-6 col-lg-2 col-md-4">
            <StatCard loading={loading} variant="compact" title="Customers" value={k.total_customers ?? 0} icon={Users} subtitle="Registered" />
          </div>
          <div className="col-6 col-lg-2 col-md-4">
            <StatCard loading={loading} variant="compact" title="Menu Items" value={k.total_menu_items ?? 0} icon={Utensils} subtitle="Active dishes" />
          </div>
          <div className="col-6 col-lg-2 col-md-4">
            <StatCard loading={loading} variant="compact" title="Pending Orders" value={k.pending_orders ?? 0} icon={Clock} accentColor="#E6A23C" subtitle="In kitchen" />
          </div>
          <div className="col-6 col-lg-2 col-md-4">
            <StatCard loading={loading} variant="compact" title="Completed" value={k.completed_orders ?? 0} icon={CheckCircle2} accentColor="#16A36A" subtitle="Fulfilled" />
          </div>
          <div className="col-6 col-lg-2 col-md-4">
            <StatCard loading={loading} variant="compact" title="Stock Alerts" value={k.inventory_alerts ?? 0} icon={AlertTriangle} accentColor="#DC4545" subtitle="Low stock" />
          </div>
        </div>

        {/* Charts Row */}
        <div className="row g-3 mb-4">
          <div className="col-lg-6">
            <ChartCard
              title="7-Day Revenue vs Expenses"
              subtitle="Daily gross sales compared against recorded outgoings"
              icon={TrendingUp}
            >
              <Line data={salesChartData} options={getChartOptions(theme)} />
            </ChartCard>
          </div>
          <div className="col-lg-3">
            <ChartCard title="Order Status Mix" subtitle="Lifecycle distribution">
              <Doughnut data={orderStatusData} options={getDoughnutOptions(theme)} />
            </ChartCard>
          </div>
          <div className="col-lg-3">
            <RankedListWidget
              title="Top Selling Dishes"
              subtitle="Highest volume items"
              icon={Utensils}
              loading={loading}
              items={(data?.top_selling || []).map((item, i) => ({
                id: item.item_name || i,
                label: item.item_name,
                numericValue: Number(item.total_qty || 0),
                displayValue: `${item.total_qty} sold`,
              }))}
            />
          </div>
        </div>

        {/* Tables + Activity Timeline */}
        <div className="row g-3">
          <div className="col-xl-5">
            <div className="erp-card p-3 p-md-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0 font-display d-flex align-items-center gap-2">
                  <ShoppingBag size={17} style={{ color: 'var(--panel-accent)' }} /> Recent Orders
                </h6>
                <Link to="/manager/orders" className="small text-decoration-none fw-semibold" style={{ color: 'var(--panel-accent)' }}>
                  View all
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recent_orders || []).map((o) => (
                      <tr key={o.id}>
                        <td className="font-mono small fw-semibold">{o.order_number}</td>
                        <td className="small text-capitalize">{o.order_type?.replace('_', ' ')}</td>
                        <td className="small fw-semibold">{formatCurrency(o.grand_total, sym)}</td>
                        <td><StatusBadge status={o.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-xl-4">
            <div className="erp-card p-3 p-md-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0 font-display d-flex align-items-center gap-2">
                  <Receipt size={17} style={{ color: 'var(--panel-accent)' }} /> Recent Transactions
                </h6>
              </div>
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Payment #</th>
                      <th>Method</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recent_transactions || []).map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="font-mono small fw-semibold">{p.payment_number}</div>
                          <div className="text-muted" style={{ fontSize: '0.7rem' }}>{formatDateTime(p.paid_at)}</div>
                        </td>
                        <td><span className="erp-badge badge-gold text-uppercase">{p.payment_method}</span></td>
                        <td className="small fw-bold">{formatCurrency(p.amount, sym)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-xl-3">
            <ActivityTimelineWidget
              title="Recent Activities"
              subtitle="Governance & audit trail"
              items={activityItems}
              loading={loading}
              emptyText="No recent audit activity."
            />
          </div>
        </div>
      </MotionPage>
    </SuperAdminLayout>
  );
}
