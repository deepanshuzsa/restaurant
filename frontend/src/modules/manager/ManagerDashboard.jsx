import { useEffect, useMemo, useState } from 'react';
import {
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
import { Bar, Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  Clock,
  DollarSign,
  Flame,
  Grid2x2,
  MonitorPlay,
  Receipt,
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
import { formatCurrency } from '../../utils/format';
import { getChartOptions } from '../../utils/chartConfig';
import ManagerLayout from './ManagerLayout';
import StatusBadge from '../../components/common/StatusBadge';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Mgr3DStatCard,
  MgrAnimatedNumber,
  MgrCircularProgress,
  MgrEditorialCard,
  MgrSparkline,
} from './components/MgrWidgets';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export default function ManagerDashboard() {
  const { user, settings } = useAuth();
  const { theme } = useTheme();
  const sym = settings?.currency_symbol || '₹';

  const [data, setData] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [chartView, setChartView] = useState('sales');
  const [loading, setLoading] = useState(true);
  const [now] = useState(() => new Date());

  useEffect(() => {
    let active = true;
    api
      .get('/manager/dashboard')
      .then((res) => {
        if (active) setData(res.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    api
      .get('/menu/items')
      .then((res) => {
        if (active) setMenuItems(res.data?.items || []);
      })
      .catch(() => {});

    api
      .get('/hr/employees')
      .then((res) => {
        if (active) setEmployees(res.data?.employees || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const k = data?.kpis || {};
  const totalTables = (k.available_tables ?? 0) + (k.occupied_tables ?? 0);
  const totalOrdersToday = (k.pending_orders ?? 0) + (k.completed_orders ?? 0) + (k.cancelled_orders ?? 0);
  const avgOrderVal = Number(k.today_orders || 0) > 0 ? Number(k.today_sales || 0) / Number(k.today_orders) : 0;
  const netMargin = Number(k.monthly_revenue || 0) - Number(k.monthly_expenses || 0);
  const marginPct = Number(k.monthly_revenue || 0) > 0 ? (netMargin / Number(k.monthly_revenue)) * 100 : 0;

  const trends = useMemo(() => data?.trends || [], [data]);
  const salesSpark = trends.map((t) => Number(t.sales || 0));
  const sevenDayTotal = trends.reduce((acc, t) => acc + Number(t.sales || 0), 0);
  const peakDay = trends.reduce(
    (best, t) => (Number(t.sales || 0) > Number(best.sales || 0) ? t : best),
    { label: '—', sales: 0 }
  );

  const trendChartData = useMemo(
    () => ({
      labels: trends.map((t) => t.label),
      datasets:
        chartView === 'sales'
          ? [
              {
                label: 'Daily Sales',
                data: trends.map((t) => t.sales),
                borderColor: '#21866A',
                backgroundColor: 'rgba(33, 134, 106, 0.16)',
                borderWidth: 2.8,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#21866A',
                pointBorderColor: '#FFFFFF',
                pointBorderWidth: 2,
                fill: true,
                tension: 0.38,
              },
            ]
          : [
              {
                label: 'Daily Orders',
                data: trends.map((t) => t.orders),
                backgroundColor: '#D8B56D',
                hoverBackgroundColor: '#21866A',
                borderRadius: 8,
                barThickness: 24,
              },
            ],
    }),
    [trends, chartView]
  );

  const popularItems = useMemo(() => {
    const byName = new Map(menuItems.map((m) => [m.name?.toLowerCase(), m]));
    return (data?.top_selling || []).map((t) => {
      const match = byName.get(t.item_name?.toLowerCase());
      return {
        ...t,
        image: match?.image || null,
        category: match?.category?.name || 'Signature Dish',
      };
    });
  }, [data, menuItems]);

  const occupancyPct = totalTables > 0 ? Math.round(((k.occupied_tables ?? 0) / totalTables) * 100) : 0;
  const fulfillmentPct = totalOrdersToday > 0 ? Math.round(((k.completed_orders ?? 0) / totalOrdersToday) * 100) : 0;

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <ManagerLayout>
      <MotionPage>
        {/* Welcome Editorial Hero */}
        <div className="mgr-hero-banner mb-4">
          <div
            className="mgr-3d-orb"
            style={{ width: 240, height: 240, top: -90, right: -40, background: 'rgba(216, 181, 109, 0.2)' }}
          />
          <div
            className="mgr-3d-orb"
            style={{ width: 140, height: 140, bottom: -55, right: '26%', background: 'rgba(169, 197, 178, 0.14)' }}
          />

          <div className="row align-items-center g-4 position-relative" style={{ zIndex: 2 }}>
            <div className="col-lg-8">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2.5">
                <span
                  className="d-inline-flex align-items-center gap-1.5 px-3 py-1 rounded-pill fw-bold"
                  style={{ background: 'rgba(216, 181, 109, 0.22)', color: '#F3DFB0', fontSize: '0.72rem', letterSpacing: '0.07em' }}
                >
                  <Sparkles size={13} /> HOSPITALITY OPERATIONS SUITE
                </span>
                <span
                  className="d-inline-flex align-items-center gap-1.5 px-3 py-1 rounded-pill"
                  style={{ background: 'rgba(255, 255, 255, 0.12)', color: '#F8F6F0', fontSize: '0.74rem' }}
                >
                  <Clock size={12} /> {formattedDate}
                </span>
              </div>

              <h2 className="fw-bold font-display mb-2" style={{ color: '#FFFFFF', letterSpacing: '-0.025em' }}>
                Good day, {user?.name || 'Manager'}
              </h2>
              <p className="mb-0" style={{ color: 'rgba(248, 246, 240, 0.84)', fontSize: '0.94rem', maxWidth: 640 }}>
                Live dining room velocity, kitchen throughput, stock health, and P&amp;L insights for{' '}
                <strong style={{ color: '#D8B56D' }}>{settings?.restaurant_name || 'Aurelia Bistro'}</strong>.
              </p>
            </div>

            <div className="col-lg-4 d-flex justify-content-lg-end gap-2 flex-wrap">
              <Link to="/manager/orders" className="btn mgr-btn-gold d-inline-flex align-items-center gap-1.5">
                Manage Orders <ArrowUpRight size={15} />
              </Link>
              <Link
                to="/pos/terminal"
                className="btn fw-semibold d-inline-flex align-items-center gap-1.5"
                style={{
                  background: 'rgba(255, 255, 255, 0.14)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  borderRadius: 12,
                  padding: '0.56rem 1rem',
                  fontSize: '0.86rem',
                }}
              >
                <MonitorPlay size={15} /> Open POS
              </Link>
            </div>
          </div>
        </div>

        {/* Row 1: Asymmetric Bento 3D Widgets (3 Distinct Designs) */}
        <div className="row g-3 mb-4">
          {/* Featured 3D Revenue Hero Card */}
          <div className="col-12 col-xl-5">
            <div className="mgr-3d-perspective h-100">
              <div className="mgr-3d-card mgr-3d-forest h-100 d-flex flex-column justify-content-between">
                <div className="mgr-3d-orb" style={{ width: 170, height: 170, top: -60, right: -45, background: 'rgba(216, 181, 109, 0.22)' }} />
                <div className="mgr-3d-content">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <div>
                      <div className="text-uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.08em', color: '#D8B56D' }}>
                        Today&apos;s Revenue Pulse
                      </div>
                      <div className="fw-bold font-display mt-1" style={{ fontSize: '2.1rem', lineHeight: 1.1 }}>
                        {loading ? '...' : <MgrAnimatedNumber value={k.today_sales || 0} prefix={sym} decimals={2} />}
                      </div>
                    </div>
                    <div className="rounded-3 p-2.5" style={{ background: 'rgba(216, 181, 109, 0.2)', color: '#F3DFB0' }}>
                      <DollarSign size={22} />
                    </div>
                  </div>

                  <div className="row g-2 align-items-end mt-2">
                    <div className="col-7">
                      <div className="d-flex gap-2 flex-wrap">
                        <div className="px-2.5 py-1.5 rounded-3" style={{ background: 'rgba(255,255,255,0.1)' }}>
                          <div style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.72)' }}>Avg Ticket</div>
                          <div className="fw-bold font-mono small">{formatCurrency(avgOrderVal, sym)}</div>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-3" style={{ background: 'rgba(255,255,255,0.1)' }}>
                          <div style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.72)' }}>Today Orders</div>
                          <div className="fw-bold font-mono small">{k.today_orders ?? 0}</div>
                        </div>
                      </div>
                    </div>
                    <div className="col-5">
                      <MgrSparkline data={salesSpark} stroke="#D8B56D" height={42} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stacked Champagne Gold + Ivory Financial Pair */}
          <div className="col-12 col-md-6 col-xl-4">
            <div className="d-flex flex-column gap-3 h-100">
              <div className="flex-grow-1">
                <Mgr3DStatCard
                  loading={loading}
                  theme="gold"
                  title="Monthly Revenue"
                  numericValue={k.monthly_revenue || 0}
                  prefix={sym}
                  decimals={2}
                  icon={ShoppingBag}
                  trend={marginPct}
                  trendLabel="net operating margin"
                />
              </div>
              <div
                className="mgr-float-card d-flex align-items-center justify-content-between gap-3"
                style={{ background: 'var(--mgr-surface-ivory)' }}
              >
                <div>
                  <div className="text-uppercase fw-bold" style={{ fontSize: '0.67rem', letterSpacing: '0.07em', color: 'var(--mgr-text-muted)' }}>
                    Monthly Expenses
                  </div>
                  <div className="fw-bold font-display fs-5 mt-0.5" style={{ color: '#C25838' }}>
                    {formatCurrency(k.monthly_expenses, sym)}
                  </div>
                </div>
                <div className="text-end">
                  <div className="small fw-semibold" style={{ color: 'var(--mgr-emerald)' }}>
                    Net: {formatCurrency(netMargin, sym)}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--mgr-text-muted)' }}>Month-to-date</div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Floor Capacity Gauge Card */}
          <div className="col-12 col-md-6 col-xl-3">
            <div className="mgr-card p-3.5 h-100 d-flex flex-column justify-content-between">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div>
                  <div className="text-uppercase fw-bold" style={{ fontSize: '0.68rem', letterSpacing: '0.08em', color: 'var(--mgr-text-muted)' }}>
                    Live Floor Capacity
                  </div>
                  <div className="fw-bold font-display fs-4 mt-0.5">
                    {k.available_tables ?? 0} <span className="small fw-normal" style={{ color: 'var(--mgr-text-muted)' }}>/ {totalTables} free</span>
                  </div>
                </div>
                <div className="rounded-3 p-2" style={{ background: 'var(--mgr-surface-sage)', color: 'var(--mgr-forest)' }}>
                  <Grid2x2 size={18} />
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between gap-2 my-1">
                <MgrCircularProgress percentage={occupancyPct} size={82} strokeWidth={7} color="#21866A" label="Full" />
                <div className="d-flex flex-column gap-1.5 flex-grow-1 ps-2">
                  <div className="d-flex justify-content-between small">
                    <span style={{ color: 'var(--mgr-text-muted)' }}>Occupied</span>
                    <strong className="font-mono">{k.occupied_tables ?? 0}</strong>
                  </div>
                  <div className="d-flex justify-content-between small">
                    <span style={{ color: 'var(--mgr-text-muted)' }}>Reserved</span>
                    <strong className="font-mono">{k.active_reservations ?? 0}</strong>
                  </div>
                  <Link to="/manager/tables" className="btn btn-sm mgr-btn-ghost py-1 mt-1" style={{ fontSize: '0.73rem' }}>
                    Open Floor Plan →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: 4 Unique Micro-Widgets (Different Visual Treatments) */}
        <div className="row g-3 mb-4">
          {/* 1. Pending Kitchen Queue */}
          <div className="col-6 col-lg-3">
            <div
              className="mgr-float-card h-100 d-flex align-items-center justify-content-between"
              style={{ borderLeft: '4px solid #D8B56D', background: 'var(--mgr-surface-ivory)' }}
            >
              <div>
                <div className="text-uppercase fw-bold" style={{ fontSize: '0.66rem', color: 'var(--mgr-text-muted)', letterSpacing: '0.07em' }}>
                  Pending Queue
                </div>
                <div className="fw-bold font-display fs-3 mt-0.5">{k.pending_orders ?? 0}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--mgr-text-muted)' }}>In kitchen prep</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: 44, height: 44, background: 'rgba(216, 181, 109, 0.2)', color: '#9A7426' }}>
                <Clock size={20} />
              </div>
            </div>
          </div>

          {/* 2. Order Fulfillment Split */}
          <div className="col-6 col-lg-3">
            <div className="mgr-float-card h-100 d-flex flex-column justify-content-between">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-uppercase fw-bold" style={{ fontSize: '0.66rem', color: 'var(--mgr-text-muted)', letterSpacing: '0.07em' }}>
                  Fulfillment Rate
                </span>
                <span className="mgr-badge mgr-badge-emerald">{fulfillmentPct}%</span>
              </div>
              <div className="fw-bold font-display fs-4 my-1">
                {k.completed_orders ?? 0} <span className="small fw-normal" style={{ color: 'var(--mgr-text-muted)' }}>done</span>
              </div>
              <div className="rounded-pill overflow-hidden" style={{ height: 6, background: 'var(--mgr-surface-ivory)' }}>
                <div className="h-100 rounded-pill" style={{ width: `${fulfillmentPct}%`, background: 'linear-gradient(90deg, #153D32 0%, #21866A 100%)' }} />
              </div>
            </div>
          </div>

          {/* 3. Active Staff Avatar Stack */}
          <div className="col-6 col-lg-3">
            <div
              className="mgr-float-card h-100 d-flex align-items-center justify-content-between"
              style={{ background: 'var(--mgr-surface-sage)' }}
            >
              <div>
                <div className="text-uppercase fw-bold" style={{ fontSize: '0.66rem', color: 'var(--mgr-forest)', letterSpacing: '0.07em' }}>
                  Active Staff
                </div>
                <div className="fw-bold font-display fs-3 mt-0.5" style={{ color: 'var(--mgr-forest)' }}>
                  {k.total_staff ?? 0}
                </div>
                <div className="d-flex align-items-center mt-1">
                  {employees.slice(0, 4).map((e, i) => (
                    <span
                      key={e.id}
                      className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold border border-white"
                      style={{
                        width: 24,
                        height: 24,
                        fontSize: '0.65rem',
                        background: '#153D32',
                        color: '#F8F6F0',
                        marginLeft: i === 0 ? 0 : -6,
                      }}
                    >
                      {e.first_name?.charAt(0) || 'S'}
                    </span>
                  ))}
                </div>
              </div>
              <Link to="/manager/hr" className="mgr-icon-btn" style={{ width: 38, height: 38 }} title="Staff & Attendance">
                <Users size={17} />
              </Link>
            </div>
          </div>

          {/* 4. Low Stock Alert Banner */}
          <div className="col-6 col-lg-3">
            <div
              className="mgr-float-card h-100 d-flex align-items-center justify-content-between"
              style={{ borderLeft: '4px solid #D77B5B' }}
            >
              <div>
                <div className="text-uppercase fw-bold" style={{ fontSize: '0.66rem', color: '#C25838', letterSpacing: '0.07em' }}>
                  Stock Alerts
                </div>
                <div className="fw-bold font-display fs-3 mt-0.5" style={{ color: '#C25838' }}>
                  {k.low_stock_alerts ?? 0}
                </div>
                <Link to="/manager/inventory" className="small text-decoration-none fw-semibold" style={{ color: 'var(--mgr-emerald)', fontSize: '0.73rem' }}>
                  Restock now →
                </Link>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: 44, height: 44, background: 'rgba(215, 123, 91, 0.18)', color: '#C25838' }}>
                <AlertTriangle size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Sales Analytics + Quick Hospitality Hub */}
        <div className="row g-3 mb-4">
          <div className="col-xl-8">
            <MgrEditorialCard
              title="7-Day Restaurant Sales Analytics"
              subtitle="Daily revenue velocity & order throughput"
              icon={TrendingUp}
              iconColor="#21866A"
              action={
                <div className="d-flex gap-1">
                  <button type="button" className={`mgr-filter-pill ${chartView === 'sales' ? 'active' : ''}`} onClick={() => setChartView('sales')}>
                    Revenue
                  </button>
                  <button type="button" className={`mgr-filter-pill ${chartView === 'orders' ? 'active' : ''}`} onClick={() => setChartView('orders')}>
                    Orders
                  </button>
                </div>
              }
            >
              <div className="d-flex flex-wrap gap-3 mb-3 p-2.5 rounded-4" style={{ background: 'var(--mgr-surface-ivory)' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--mgr-text-muted)' }}>7-Day Cumulative</div>
                  <div className="fw-bold font-mono small">{formatCurrency(sevenDayTotal, sym)}</div>
                </div>
                <div className="border-start ps-3" style={{ borderColor: 'var(--mgr-border)' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--mgr-text-muted)' }}>Peak Day</div>
                  <div className="fw-bold font-mono small" style={{ color: 'var(--mgr-emerald)' }}>
                    {peakDay.label} ({formatCurrency(peakDay.sales, sym)})
                  </div>
                </div>
              </div>

              <div style={{ height: 255 }}>
                {chartView === 'sales' ? (
                  <Line data={trendChartData} options={getChartOptions(theme)} />
                ) : (
                  <Bar data={trendChartData} options={getChartOptions(theme)} />
                )}
              </div>
            </MgrEditorialCard>
          </div>

          <div className="col-xl-4">
            <MgrEditorialCard
              title="Operations Quick Hub"
              subtitle="Direct shortcuts for floor, menu, finance & team"
              icon={Activity}
              iconColor="#D8B56D"
            >
              <div className="row g-2.5">
                <div className="col-6">
                  <Link to="/pos/terminal" className="text-decoration-none d-flex flex-column justify-content-between p-3 rounded-4 border h-100" style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)', color: 'var(--mgr-text)' }}>
                    <div className="rounded-3 p-2 align-self-start mb-2" style={{ background: 'rgba(33, 134, 106, 0.14)', color: '#21866A' }}><MonitorPlay size={18} /></div>
                    <div>
                      <div className="small fw-bold">POS Terminal</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--mgr-text-muted)' }}>Create order</div>
                    </div>
                  </Link>
                </div>
                <div className="col-6">
                  <Link to="/manager/menu" className="text-decoration-none d-flex flex-column justify-content-between p-3 rounded-4 border h-100" style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)', color: 'var(--mgr-text)' }}>
                    <div className="rounded-3 p-2 align-self-start mb-2" style={{ background: 'rgba(216, 181, 109, 0.22)', color: '#9A7426' }}><Utensils size={18} /></div>
                    <div>
                      <div className="small fw-bold">Menu Studio</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--mgr-text-muted)' }}>Dishes &amp; prices</div>
                    </div>
                  </Link>
                </div>
                <div className="col-6">
                  <Link to="/manager/purchases" className="text-decoration-none d-flex flex-column justify-content-between p-3 rounded-4 border h-100" style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)', color: 'var(--mgr-text)' }}>
                    <div className="rounded-3 p-2 align-self-start mb-2" style={{ background: 'rgba(215, 123, 91, 0.16)', color: '#C25838' }}><Receipt size={18} /></div>
                    <div>
                      <div className="small fw-bold">Purchases</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--mgr-text-muted)' }}>Vendor POs</div>
                    </div>
                  </Link>
                </div>
                <div className="col-6">
                  <Link to="/manager/finance" className="text-decoration-none d-flex flex-column justify-content-between p-3 rounded-4 border h-100" style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)', color: 'var(--mgr-text)' }}>
                    <div className="rounded-3 p-2 align-self-start mb-2" style={{ background: 'rgba(21, 61, 50, 0.14)', color: '#153D32' }}><Wallet size={18} /></div>
                    <div>
                      <div className="small fw-bold">Finance</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--mgr-text-muted)' }}>P&amp;L &amp; expenses</div>
                    </div>
                  </Link>
                </div>
              </div>
            </MgrEditorialCard>
          </div>
        </div>

        {/* Row 4: Popular Menu Showcase (with Food Photos) + Low Stock Watchlist */}
        <div className="row g-3 mb-4">
          <div className="col-lg-7">
            <MgrEditorialCard
              title="Popular Menu Showcase"
              subtitle="Top-performing dishes by order volume & revenue"
              icon={Flame}
              iconColor="#D77B5B"
              action={
                <Link to="/manager/menu" className="small text-decoration-none fw-semibold" style={{ color: 'var(--mgr-emerald)' }}>
                  Full menu →
                </Link>
              }
            >
              {popularItems.length === 0 ? (
                <div className="text-center py-4 small" style={{ color: 'var(--mgr-text-muted)' }}>
                  No dish sales recorded yet.
                </div>
              ) : (
                <div className="row g-3">
                  {popularItems.map((item, idx) => (
                    <div key={item.item_name || idx} className="col-sm-6">
                      <div
                        className="rounded-4 overflow-hidden border h-100 d-flex flex-column"
                        style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)' }}
                      >
                        <div className="position-relative" style={{ height: 96, background: 'var(--mgr-surface-sage)' }}>
                          {item.image ? (
                            <img src={item.image} alt={item.item_name} className="w-100 h-100 object-fit-cover" />
                          ) : (
                            <div className="w-100 h-100 d-flex align-items-center justify-content-center" style={{ color: 'var(--mgr-emerald)', opacity: 0.45 }}>
                              <Utensils size={28} />
                            </div>
                          )}
                          <span
                            className="position-absolute top-0 end-0 m-2 badge rounded-pill"
                            style={{ background: 'rgba(21, 61, 50, 0.88)', color: '#F8F6F0', fontSize: '0.68rem' }}
                          >
                            {item.total_qty} sold
                          </span>
                        </div>
                        <div className="p-2.5 d-flex justify-content-between align-items-center gap-2">
                          <div className="min-w-0">
                            <div className="fw-bold small text-truncate">{item.item_name}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--mgr-text-muted)' }}>{item.category}</div>
                          </div>
                          <div className="fw-bold font-mono small flex-shrink-0" style={{ color: 'var(--mgr-emerald)' }}>
                            {formatCurrency(item.total_sales, sym)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </MgrEditorialCard>
          </div>

          <div className="col-lg-5">
            <MgrEditorialCard
              title="Inventory Health Watchlist"
              subtitle="Ingredients near or below minimum threshold"
              icon={AlertTriangle}
              iconColor="#D77B5B"
              action={
                <Link to="/manager/inventory" className="small text-decoration-none fw-semibold" style={{ color: 'var(--mgr-emerald)' }}>
                  Restock →
                </Link>
              }
            >
              {(data?.low_stock_items || []).length === 0 ? (
                <div className="text-center py-4 small" style={{ color: 'var(--mgr-text-muted)' }}>
                  All inventory stock levels are healthy.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2.5">
                  {(data?.low_stock_items || []).slice(0, 5).map((item) => {
                    const cur = Number(item.current_stock || 0);
                    const min = Math.max(1, Number(item.minimum_stock || 1));
                    const pct = Math.min(100, Math.round((cur / min) * 100));
                    return (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-3 border"
                        style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)' }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="small fw-semibold">{item.name}</span>
                          <span className="mgr-badge mgr-badge-terracotta font-mono">
                            {item.current_stock} / {item.minimum_stock} {item.unit}
                          </span>
                        </div>
                        <div className="rounded-pill overflow-hidden" style={{ height: 5, background: 'var(--mgr-border)' }}>
                          <div className="h-100 rounded-pill" style={{ width: `${pct}%`, background: '#D77B5B' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </MgrEditorialCard>
          </div>
        </div>

        {/* Row 5: Recent Orders + Active Staff Roster */}
        <div className="row g-3">
          <div className="col-xl-8">
            <MgrEditorialCard
              title="Recent Floor & Takeaway Orders"
              subtitle="Live order status and payment settlement"
              icon={ShoppingBag}
              iconColor="#21866A"
              action={
                <Link to="/manager/orders" className="small text-decoration-none fw-semibold" style={{ color: 'var(--mgr-emerald)' }}>
                  View all orders →
                </Link>
              }
            >
              <div className="table-responsive">
                <table className="table mgr-table align-middle">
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
                    {(data?.recent_orders || []).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-4 small" style={{ color: 'var(--mgr-text-muted)' }}>
                          No recent orders recorded.
                        </td>
                      </tr>
                    ) : (
                      (data?.recent_orders || []).map((o) => (
                        <tr key={o.id}>
                          <td className="font-mono fw-bold small">{o.order_number}</td>
                          <td className="small text-capitalize">{o.order_type?.replace('_', ' ')}</td>
                          <td className="small">{o.table ? `Table ${o.table.table_number}` : 'Counter'}</td>
                          <td><span className="mgr-badge mgr-badge-sage">{o.items?.length || 0} items</span></td>
                          <td className="fw-bold font-mono small">{formatCurrency(o.grand_total, sym)}</td>
                          <td><StatusBadge status={o.status} /></td>
                          <td><StatusBadge status={o.payment_status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </MgrEditorialCard>
          </div>

          <div className="col-xl-4">
            <MgrEditorialCard
              title="Active Staff Roster"
              subtitle="Department & role overview"
              icon={UserCheck}
              iconColor="#21866A"
              action={
                <Link to="/manager/hr" className="small text-decoration-none fw-semibold" style={{ color: 'var(--mgr-emerald)' }}>
                  Attendance →
                </Link>
              }
            >
              {employees.length === 0 ? (
                <div className="text-center py-4 small" style={{ color: 'var(--mgr-text-muted)' }}>
                  No staff records loaded.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {employees.slice(0, 5).map((emp) => (
                    <div
                      key={emp.id}
                      className="p-2.5 rounded-3 d-flex align-items-center justify-content-between border"
                      style={{ background: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)' }}
                    >
                      <div className="d-flex align-items-center gap-2.5 min-w-0">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                          style={{ width: 34, height: 34, background: 'var(--mgr-surface-sage)', color: 'var(--mgr-forest)', fontSize: '0.82rem' }}
                        >
                          {emp.first_name?.charAt(0) || 'S'}
                        </div>
                        <div className="min-w-0">
                          <div className="small fw-bold text-truncate">{emp.first_name} {emp.last_name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--mgr-text-muted)' }} className="text-truncate">
                            {emp.job_role} • {emp.department}
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={emp.employment_status} />
                    </div>
                  ))}
                </div>
              )}
            </MgrEditorialCard>
          </div>
        </div>
      </MotionPage>
    </ManagerLayout>
  );
}
