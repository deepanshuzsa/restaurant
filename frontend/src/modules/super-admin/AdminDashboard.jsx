import { useEffect, useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChefHat,
  Clock,
  Crown,
  DollarSign,
  Flame,
  MonitorPlay,
  Receipt,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { getChartOptions, getDoughnutOptions } from '../../utils/chartConfig';
import SuperAdminLayout from './SuperAdminLayout';
import StatusBadge from '../../components/common/StatusBadge';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Sa3DStatCard,
  SaActivityTimeline,
  SaCircularProgress,
  SaFloatingMetricCard,
  SaGlassCard,
} from './components/SaWidgets';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const PERIOD_FILTERS = [
  { key: 'today', label: 'Daily' },
  { key: 'week', label: 'Weekly' },
  { key: 'month', label: 'Monthly' },
  { key: 'year', label: 'Yearly' },
];

function getPeriodRange(key) {
  const end = new Date();
  const start = new Date();
  if (key === 'week') {
    start.setDate(end.getDate() - 6);
  } else if (key === 'month') {
    start.setDate(1);
  } else if (key === 'year') {
    start.setMonth(0, 1);
  }
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export default function AdminDashboard() {
  const { user, settings } = useAuth();
  const { theme } = useTheme();
  const sym = settings?.currency_symbol || '₹';

  const [data, setData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [periodReport, setPeriodReport] = useState(null);
  const [periodKey, setPeriodKey] = useState('month');
  const [loading, setLoading] = useState(true);
  const [periodLoading, setPeriodLoading] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const { from, to } = getPeriodRange('month');
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/audit-logs').catch(() => ({ data: { data: [] } })),
      api.get('/admin/reports', { params: { from, to } }).catch(() => ({ data: null })),
    ])
      .then(([dashRes, auditRes, repRes]) => {
        if (!active) return;
        setData(dashRes.data);
        setAuditLogs(auditRes.data?.data || []);
        setPeriodReport(repRes.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePeriodChange = async (key) => {
    setPeriodKey(key);
    setPeriodLoading(true);
    try {
      const { from, to } = getPeriodRange(key);
      const { data: rep } = await api.get('/admin/reports', { params: { from, to } });
      setPeriodReport(rep);
    } catch {
      // non-fatal
    } finally {
      setPeriodLoading(false);
    }
  };

  const k = data?.kpis || {};
  const netMargin = Number(k.monthly_revenue || 0) - Number(k.monthly_expenses || 0);
  const marginPct =
    Number(k.monthly_revenue || 0) > 0
      ? ((netMargin / Number(k.monthly_revenue)) * 100)
      : 0;

  const salesSeries = useMemo(() => data?.sales_chart || [], [data]);
  const revenueSpark = salesSeries.map((d) => Number(d.revenue || 0));
  const ordersSpark = salesSeries.map((d) => Number(d.orders || 0));
  const expenseSpark = salesSeries.map((d) => Number(d.expenses || 0));

  const salesChartData = useMemo(
    () => ({
      labels: salesSeries.map((d) => d.label),
      datasets: [
        {
          label: 'Revenue',
          data: salesSeries.map((d) => d.revenue),
          borderColor: '#7357F6',
          backgroundColor: 'rgba(115, 87, 246, 0.18)',
          borderWidth: 2.8,
          pointRadius: 4,
          pointHoverRadius: 7,
          pointBackgroundColor: '#7357F6',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Expenses',
          data: salesSeries.map((d) => d.expenses),
          borderColor: '#FF786B',
          backgroundColor: 'rgba(255, 120, 107, 0.12)',
          borderWidth: 2.4,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FF786B',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 1.5,
          fill: true,
          tension: 0.4,
        },
      ],
    }),
    [salesSeries]
  );

  const orderStats = useMemo(() => data?.order_stats || {}, [data]);
  const totalOrdersCount = Object.values(orderStats).reduce((acc, v) => acc + Number(v || 0), 0);
  const completedCount = Number(orderStats.completed ?? k.completed_orders ?? 0);
  const fulfillmentRate = totalOrdersCount > 0 ? (completedCount / totalOrdersCount) * 100 : 0;

  const orderStatusData = useMemo(
    () => ({
      labels: Object.keys(orderStats).map((s) => s.replace(/_/g, ' ')),
      datasets: [
        {
          data: Object.values(orderStats),
          backgroundColor: ['#F4B942', '#35C6E8', '#7357F6', '#4169E1', '#22C58B', '#FF786B'],
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    }),
    [orderStats]
  );

  const topSelling = useMemo(() => data?.top_selling || [], [data]);
  const topMaxQty = Math.max(1, ...topSelling.map((i) => Number(i.total_qty || 0)));

  const topItemsChartData = useMemo(
    () => ({
      labels: topSelling.map((i) => i.item_name),
      datasets: [
        {
          label: 'Units Sold',
          data: topSelling.map((i) => i.total_qty),
          backgroundColor: ['#7357F6', '#4169E1', '#35C6E8', '#22C58B', '#F4B942', '#FF786B'],
          borderRadius: 8,
          barThickness: 20,
        },
      ],
    }),
    [topSelling]
  );

  const activityItems = useMemo(() => {
    if (auditLogs.length > 0) {
      const palette = ['#7357F6', '#22C58B', '#35C6E8', '#F4B942', '#FF786B'];
      return auditLogs.slice(0, 6).map((act, idx) => ({
        id: act.id,
        title: act.description || act.action,
        description: `${act.user?.name || 'System'} • ${act.module || 'ERP'}`,
        time: formatDateTime(act.created_at),
        color: palette[idx % palette.length],
      }));
    }
    return (data?.recent_transactions || []).slice(0, 5).map((p) => ({
      id: p.id,
      title: `Payment ${p.payment_number} (${p.payment_method?.toUpperCase()})`,
      description: `${formatCurrency(p.amount, sym)} • ${p.receiver?.name || 'POS'}`,
      time: formatDateTime(p.paid_at),
      color: '#22C58B',
    }));
  }, [auditLogs, data, sym]);

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SuperAdminLayout>
      <MotionPage>
        {/* A. Executive Welcome Section */}
        <div className="sa-hero-banner mb-4">
          <div className="sa-hero-grid" />
          <div
            className="sa-3d-orb"
            style={{ width: 220, height: 220, top: -80, right: -40, background: 'rgba(115, 87, 246, 0.35)' }}
          />
          <div
            className="sa-3d-orb"
            style={{ width: 150, height: 150, bottom: -60, right: '24%', background: 'rgba(53, 198, 232, 0.22)' }}
          />

          <div className="row align-items-center g-4 position-relative" style={{ zIndex: 2 }}>
            <div className="col-lg-8">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2.5">
                <span
                  className="d-inline-flex align-items-center gap-1.5 px-3 py-1 rounded-pill fw-bold"
                  style={{ background: 'rgba(244, 185, 66, 0.2)', color: '#F4B942', fontSize: '0.72rem', letterSpacing: '0.07em' }}
                >
                  <Crown size={13} /> SUPER ADMIN COMMAND CENTER
                </span>
                <span
                  className="d-inline-flex align-items-center gap-1.5 px-3 py-1 rounded-pill"
                  style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255,255,255,0.86)', fontSize: '0.74rem' }}
                >
                  <Clock size={12} /> {formattedDate} • {formattedTime}
                </span>
              </div>

              <h2 className="fw-bold font-display mb-2" style={{ color: '#FFFFFF', letterSpacing: '-0.025em' }}>
                Welcome back, {user?.name || 'Administrator'}
              </h2>
              <p className="mb-0" style={{ color: 'rgba(226, 232, 240, 0.82)', fontSize: '0.94rem', maxWidth: 640 }}>
                Live enterprise telemetry, financial velocity, and governance controls for{' '}
                <strong style={{ color: '#F4B942' }}>{settings?.restaurant_name || 'Aurelia Bistro'}</strong>.
              </p>
            </div>

            <div className="col-lg-4 d-flex justify-content-lg-end gap-2 flex-wrap">
              <Link to="/admin/reports" className="btn sa-btn-gold d-inline-flex align-items-center gap-1.5">
                Executive Reports <ArrowUpRight size={15} />
              </Link>
              <Link
                to="/admin/users"
                className="btn d-inline-flex align-items-center gap-1.5 fw-semibold"
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 12,
                  padding: '0.56rem 1.05rem',
                  fontSize: '0.86rem',
                }}
              >
                <Users size={15} /> Manage Staff
              </Link>
            </div>
          </div>
        </div>

        {/* B1. Primary 3D Statistics Cards */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="indigo"
              title="Today's Revenue"
              numericValue={k.today_revenue || 0}
              prefix={sym}
              decimals={2}
              icon={DollarSign}
              subtitle={`${k.today_orders || 0} orders processed today`}
              sparkline={revenueSpark}
              sparklineColor="#35C6E8"
            />
          </div>
          <div className="col-12 col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="emerald"
              title="Monthly Revenue"
              numericValue={k.monthly_revenue || 0}
              prefix={sym}
              decimals={2}
              icon={TrendingUp}
              trend={marginPct}
              trendLabel="net margin ratio"
              sparkline={ordersSpark}
              sparklineColor="#6EE7B7"
            />
          </div>
          <div className="col-12 col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="coral"
              title="Monthly Expenses"
              numericValue={k.monthly_expenses || 0}
              prefix={sym}
              decimals={2}
              icon={Receipt}
              subtitle="Recorded period outgoings"
              sparkline={expenseSpark}
              sparklineColor="#FCA5A5"
            />
          </div>
          <div className="col-12 col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="gold"
              title="Operating Net Position"
              numericValue={netMargin}
              prefix={sym}
              decimals={2}
              icon={Wallet}
              subtitle={netMargin >= 0 ? 'Positive operating surplus' : 'Operating deficit'}
            />
          </div>
        </div>

        {/* B2. Secondary Floating Operational Metrics */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-4 col-xl-2">
            <SaFloatingMetricCard
              loading={loading}
              title="Active Staff"
              value={k.total_staff ?? 0}
              icon={UserCheck}
              accent="#7357F6"
              subtitle="On active payroll"
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <SaFloatingMetricCard
              loading={loading}
              title="Customers"
              value={k.total_customers ?? 0}
              icon={Users}
              accent="#35C6E8"
              subtitle="Registered profiles"
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <SaFloatingMetricCard
              loading={loading}
              title="Menu Items"
              value={k.total_menu_items ?? 0}
              icon={Utensils}
              accent="#4169E1"
              subtitle="Available dishes"
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <SaFloatingMetricCard
              loading={loading}
              title="Pending Orders"
              value={k.pending_orders ?? 0}
              icon={Clock}
              accent="#F4B942"
              subtitle="Active in kitchen"
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <SaFloatingMetricCard
              loading={loading}
              title="Completed"
              value={k.completed_orders ?? 0}
              icon={CheckCircle2}
              accent="#22C58B"
              subtitle="Orders fulfilled"
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <SaFloatingMetricCard
              loading={loading}
              title="Stock Alerts"
              value={k.inventory_alerts ?? 0}
              icon={AlertTriangle}
              accent="#FF786B"
              subtitle="Low stock items"
            />
          </div>
        </div>

        {/* C. Revenue Analytics + D. Orders Analytics */}
        <div className="row g-3 mb-4">
          <div className="col-xl-8">
            <SaGlassCard
              title="Revenue & Financial Analytics"
              subtitle="7-day revenue vs expense trajectory with interactive period breakdown"
              icon={TrendingUp}
              iconColor="#7357F6"
              action={
                <div className="d-flex align-items-center gap-1 flex-wrap">
                  {PERIOD_FILTERS.map((pf) => (
                    <button
                      key={pf.key}
                      type="button"
                      className={`sa-filter-pill ${periodKey === pf.key ? 'active' : ''}`}
                      onClick={() => handlePeriodChange(pf.key)}
                    >
                      {pf.label}
                    </button>
                  ))}
                </div>
              }
            >
              {/* Period Summary Strip */}
              <div className="row g-2 mb-3">
                <div className="col-6 col-sm-3">
                  <div className="p-2.5 rounded-3" style={{ background: 'var(--sa-surface-alt)', border: '1px solid var(--sa-border-subtle)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--sa-text-muted)' }}>Gross Sales</div>
                    <div className="fw-bold font-mono small mt-0.5">
                      {periodLoading ? '...' : formatCurrency(periodReport?.sales?.gross_sales ?? 0, sym)}
                    </div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="p-2.5 rounded-3" style={{ background: 'var(--sa-surface-alt)', border: '1px solid var(--sa-border-subtle)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--sa-text-muted)' }}>Net Sales</div>
                    <div className="fw-bold font-mono small mt-0.5">
                      {periodLoading ? '...' : formatCurrency(periodReport?.sales?.net_sales_excl_tax ?? 0, sym)}
                    </div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="p-2.5 rounded-3" style={{ background: 'var(--sa-surface-alt)', border: '1px solid var(--sa-border-subtle)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--sa-text-muted)' }}>Tax Collected</div>
                    <div className="fw-bold font-mono small mt-0.5">
                      {periodLoading ? '...' : formatCurrency(periodReport?.sales?.tax_collected ?? 0, sym)}
                    </div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="p-2.5 rounded-3" style={{ background: 'var(--sa-surface-alt)', border: '1px solid var(--sa-border-subtle)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--sa-text-muted)' }}>Net Margin</div>
                    <div className="fw-bold font-mono small mt-0.5" style={{ color: '#22C58B' }}>
                      {periodLoading ? '...' : formatCurrency(periodReport?.finance?.operating_net_margin ?? 0, sym)}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ height: 270 }}>
                <Line data={salesChartData} options={getChartOptions(theme)} />
              </div>
            </SaGlassCard>
          </div>

          {/* Orders Analytics Widget */}
          <div className="col-xl-4">
            <SaGlassCard
              title="Orders Analytics"
              subtitle="Lifecycle distribution & fulfillment"
              icon={ShoppingBag}
              iconColor="#35C6E8"
              badge={<span className="sa-badge sa-badge-cyan">{totalOrdersCount} total</span>}
            >
              <div className="d-flex align-items-center justify-content-between gap-3 mb-3 p-3 rounded-4" style={{ background: 'var(--sa-surface-alt)' }}>
                <div>
                  <div className="small fw-semibold">Fulfillment Rate</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--sa-text-muted)' }}>
                    {completedCount} completed • {k.pending_orders ?? 0} pending
                  </div>
                </div>
                <SaCircularProgress percentage={fulfillmentRate} size={76} strokeWidth={7} color="#22C58B" label="Done" />
              </div>

              <div style={{ height: 215 }}>
                <Doughnut data={orderStatusData} options={getDoughnutOptions(theme)} />
              </div>
            </SaGlassCard>
          </div>
        </div>

        {/* Top Selling Dishes + Quick Actions + Activity Timeline */}
        <div className="row g-3 mb-4">
          <div className="col-lg-5">
            <SaGlassCard
              title="Top Selling Dishes"
              subtitle="Highest volume menu items"
              icon={Flame}
              iconColor="#F4B942"
            >
              {topSelling.length === 0 ? (
                <div className="text-center py-4 small" style={{ color: 'var(--sa-text-muted)' }}>
                  No dish sales recorded yet.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  <div style={{ height: 185 }}>
                    <Bar data={topItemsChartData} options={getChartOptions(theme, { plugins: { legend: { display: false } } })} />
                  </div>
                  <div className="d-flex flex-column gap-2 pt-2 border-top" style={{ borderColor: 'var(--sa-border-subtle)' }}>
                    {topSelling.slice(0, 4).map((item, idx) => {
                      const pct = Math.round((Number(item.total_qty || 0) / topMaxQty) * 100);
                      return (
                        <div key={item.item_name || idx}>
                          <div className="d-flex justify-content-between small mb-1">
                            <span className="fw-semibold text-truncate">{item.item_name}</span>
                            <span className="font-mono fw-bold" style={{ color: 'var(--sa-violet)' }}>
                              {item.total_qty} sold
                            </span>
                          </div>
                          <div className="rounded-pill overflow-hidden" style={{ height: 6, background: 'var(--sa-surface-alt)' }}>
                            <div
                              className="h-100 rounded-pill"
                              style={{
                                width: `${pct}%`,
                                background: 'linear-gradient(90deg, #7357F6 0%, #35C6E8 100%)',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </SaGlassCard>
          </div>

          <div className="col-lg-4">
            <SaGlassCard
              title="Recent Activity"
              subtitle="Governance, orders & system events"
              icon={Activity}
              iconColor="#22C58B"
              action={
                <Link to="/admin/audit-logs" className="small text-decoration-none fw-semibold" style={{ color: 'var(--sa-violet)' }}>
                  View logs
                </Link>
              }
            >
              <SaActivityTimeline items={activityItems} loading={loading} />
            </SaGlassCard>
          </div>

          {/* G. Quick Actions Widget */}
          <div className="col-lg-3">
            <SaGlassCard
              title="Quick Actions"
              subtitle="Direct admin operations"
              icon={Sparkles}
              iconColor="#7357F6"
            >
              <div className="d-flex flex-column gap-2">
                <Link to="/admin/users" className="sa-quick-tile">
                  <div className="rounded-3 p-2" style={{ background: 'rgba(115, 87, 246, 0.14)', color: '#7357F6' }}>
                    <Users size={17} />
                  </div>
                  <div>
                    <div className="small fw-bold">Staff Accounts</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--sa-text-muted)' }}>Create or edit users</div>
                  </div>
                </Link>

                <Link to="/admin/roles" className="sa-quick-tile">
                  <div className="rounded-3 p-2" style={{ background: 'rgba(53, 198, 232, 0.15)', color: '#35C6E8' }}>
                    <Shield size={17} />
                  </div>
                  <div>
                    <div className="small fw-bold">Roles &amp; RBAC</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--sa-text-muted)' }}>Manage permissions</div>
                  </div>
                </Link>

                <Link to="/admin/reports" className="sa-quick-tile">
                  <div className="rounded-3 p-2" style={{ background: 'rgba(34, 197, 139, 0.15)', color: '#22C58B' }}>
                    <BarChart3 size={17} />
                  </div>
                  <div>
                    <div className="small fw-bold">Financial Reports</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--sa-text-muted)' }}>Export &amp; P&amp;L analytics</div>
                  </div>
                </Link>

                <Link to="/admin/settings" className="sa-quick-tile">
                  <div className="rounded-3 p-2" style={{ background: 'rgba(244, 185, 66, 0.16)', color: '#D97706' }}>
                    <Settings size={17} />
                  </div>
                  <div>
                    <div className="small fw-bold">System Settings</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--sa-text-muted)' }}>Tax, currency &amp; branding</div>
                  </div>
                </Link>

                <div className="row g-2 mt-1">
                  <div className="col-6">
                    <Link to="/pos/terminal" className="sa-quick-tile justify-content-center py-2">
                      <MonitorPlay size={15} style={{ color: '#4169E1' }} />
                      <span className="small fw-bold">POS</span>
                    </Link>
                  </div>
                  <div className="col-6">
                    <Link to="/kitchen/display" className="sa-quick-tile justify-content-center py-2">
                      <ChefHat size={15} style={{ color: '#FF786B' }} />
                      <span className="small fw-bold">KDS</span>
                    </Link>
                  </div>
                </div>
              </div>
            </SaGlassCard>
          </div>
        </div>

        {/* F. Recent Orders & Recent Transactions Tables */}
        <div className="row g-3">
          <div className="col-xl-7">
            <SaGlassCard
              title="Recent Orders"
              subtitle="Latest live orders across dining, takeaway, and delivery"
              icon={ShoppingBag}
              iconColor="#4169E1"
              action={
                <Link to="/manager/orders" className="small text-decoration-none fw-semibold" style={{ color: 'var(--sa-violet)' }}>
                  View all orders →
                </Link>
              }
            >
              <div className="table-responsive">
                <table className="table sa-table align-middle">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer / Table</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recent_orders || []).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 small" style={{ color: 'var(--sa-text-muted)' }}>
                          No recent orders found.
                        </td>
                      </tr>
                    ) : (
                      (data?.recent_orders || []).map((o) => (
                        <tr key={o.id}>
                          <td className="font-mono small fw-bold">{o.order_number}</td>
                          <td className="small">
                            <div className="fw-semibold">{o.customer_name || (o.table ? `Table ${o.table.table_number}` : 'Walk-in Guest')}</div>
                            {o.cashier?.name && (
                              <div style={{ fontSize: '0.72rem', color: 'var(--sa-text-muted)' }}>By {o.cashier.name}</div>
                            )}
                          </td>
                          <td>
                            <span className="sa-badge sa-badge-violet text-capitalize">
                              {o.order_type?.replace('_', ' ') || 'Dine In'}
                            </span>
                          </td>
                          <td className="fw-bold font-mono small">{formatCurrency(o.grand_total, sym)}</td>
                          <td><StatusBadge status={o.status} /></td>
                          <td className="small" style={{ color: 'var(--sa-text-muted)' }}>{formatDateTime(o.created_at)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </SaGlassCard>
          </div>

          <div className="col-xl-5">
            <SaGlassCard
              title="Recent Payments"
              subtitle="Settled invoices and payment methods"
              icon={Receipt}
              iconColor="#22C58B"
            >
              <div className="table-responsive">
                <table className="table sa-table align-middle">
                  <thead>
                    <tr>
                      <th>Payment #</th>
                      <th>Method</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recent_transactions || []).length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center py-4 small" style={{ color: 'var(--sa-text-muted)' }}>
                          No recent payments recorded.
                        </td>
                      </tr>
                    ) : (
                      (data?.recent_transactions || []).map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="font-mono small fw-bold">{p.payment_number}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--sa-text-muted)' }}>
                              {formatDateTime(p.paid_at)}
                            </div>
                          </td>
                          <td>
                            <span className="sa-badge sa-badge-gold text-uppercase">{p.payment_method}</span>
                          </td>
                          <td className="fw-bold font-mono small" style={{ color: '#22C58B' }}>
                            {formatCurrency(p.amount, sym)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </SaGlassCard>
          </div>
        </div>
      </MotionPage>
    </SuperAdminLayout>
  );
}
