import { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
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
import { formatCurrency, formatDateTime } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminDashboard() {
  const { settings } = useAuth();
  const sym = settings?.currency_symbol || '₹';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  const k = data?.kpis || {};
  const salesChartData = {
    labels: (data?.sales_chart || []).map((d) => d.label),
    datasets: [
      {
        label: 'Revenue',
        data: (data?.sales_chart || []).map((d) => d.revenue),
        borderColor: '#C6A15B',
        backgroundColor: 'rgba(198, 161, 91, 0.16)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Expenses',
        data: (data?.sales_chart || []).map((d) => d.expenses),
        borderColor: '#DC4545',
        backgroundColor: 'rgba(220, 69, 69, 0.08)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const orderStatusData = {
    labels: Object.keys(data?.order_stats || {}),
    datasets: [
      {
        data: Object.values(data?.order_stats || {}),
        backgroundColor: ['#E6A23C', '#3986D8', '#4169E1', '#16A36A', '#16866A', '#DC4545'],
        borderWidth: 0,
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
        borderRadius: 6,
      },
    ],
  };

  return (
    <SuperAdminLayout>
      <PageHeader
        title="Executive ERP Overview"
        subtitle="Real-time single-branch restaurant financial, operational, and governance telemetry."
        breadcrumbs={[{ label: 'Super Admin' }, { label: 'Dashboard' }]}
      />

      {/* Primary KPI Grid */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl">
          <StatCard loading={loading} title="Today's Revenue" value={formatCurrency(k.today_revenue, sym)} icon={DollarSign} subtitle={`${k.today_orders || 0} orders today`} />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard loading={loading} title="Monthly Revenue" value={formatCurrency(k.monthly_revenue, sym)} icon={TrendingUp} subtitle="Current month" />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard loading={loading} title="Monthly Expenses" value={formatCurrency(k.monthly_expenses, sym)} icon={Receipt} subtitle="Recorded outgoings" />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard loading={loading} title="Active Staff" value={k.total_staff ?? 0} icon={UserCheck} subtitle="Employed staff" />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard loading={loading} title="Customers" value={k.total_customers ?? 0} icon={Users} subtitle="Registered guests" />
        </div>
      </div>

      {/* Secondary Operational KPIs */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Menu Items" value={k.total_menu_items ?? 0} icon={Utensils} subtitle="Active dishes" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Pending / Active Orders" value={k.pending_orders ?? 0} icon={Clock} subtitle="In kitchen queue" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Completed Orders" value={k.completed_orders ?? 0} icon={CheckCircle2} subtitle="All-time fulfilled" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard loading={loading} title="Inventory Alerts" value={k.inventory_alerts ?? 0} icon={AlertTriangle} subtitle="Below minimum stock" />
        </div>
      </div>

      {/* Charts */}
      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <ChartCard title="7-Day Revenue vs Expenses" subtitle="Daily gross sales compared with expenses">
            <Line data={salesChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </ChartCard>
        </div>
        <div className="col-lg-3">
          <ChartCard title="Order Status Mix" subtitle="Distribution across lifecycle">
            <Doughnut data={orderStatusData} options={{ responsive: true, maintainAspectRatio: false }} />
          </ChartCard>
        </div>
        <div className="col-lg-3">
          <ChartCard title="Top Selling Dishes" subtitle="Units ordered">
            <Bar data={topItemsData} options={{ responsive: true, maintainAspectRatio: false, indexAxis: 'y' }} />
          </ChartCard>
        </div>
      </div>

      {/* Tables Row */}
      <div className="row g-3">
        <div className="col-lg-6">
          <div className="erp-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold mb-0 font-display d-flex align-items-center gap-2">
                <ShoppingBag size={17} style={{ color: 'var(--panel-accent)' }} /> Recent Orders
              </h6>
            </div>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr className="small text-muted">
                    <th>Order #</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recent_orders || []).map((o) => (
                    <tr key={o.id}>
                      <td className="font-mono small fw-semibold">{o.order_number}</td>
                      <td className="small text-capitalize">{o.order_type?.replace('_', ' ')}</td>
                      <td className="small fw-semibold">{formatCurrency(o.grand_total, sym)}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td><StatusBadge status={o.payment_status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="erp-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold mb-0 font-display d-flex align-items-center gap-2">
                <Receipt size={17} style={{ color: 'var(--panel-accent)' }} /> Recent Transactions
              </h6>
            </div>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr className="small text-muted">
                    <th>Payment #</th>
                    <th>Order</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recent_transactions || []).map((p) => (
                    <tr key={p.id}>
                      <td className="font-mono small fw-semibold">{p.payment_number}</td>
                      <td className="small">{p.order?.order_number || '—'}</td>
                      <td className="small text-uppercase">{p.payment_method}</td>
                      <td className="small fw-semibold">{formatCurrency(p.amount, sym)}</td>
                      <td className="small text-muted">{formatDateTime(p.paid_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
}
