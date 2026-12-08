import { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { DollarSign, Download, Filter, Receipt, TrendingUp, Wallet } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/format';
import { getChartOptions, getDoughnutOptions } from '../../utils/chartConfig';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function ReportsPage() {
  const { settings } = useAuth();
  const { theme } = useTheme();
  const sym = settings?.currency_symbol || '₹';
  const [from, setFrom] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async (f = from, t = to) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', { params: { from: f, to: t } });
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const applyPreset = (days) => {
    const end = new Date();
    const start = new Date();
    if (days === 'month') {
      start.setDate(1);
    } else {
      start.setDate(end.getDate() - days);
    }
    const f = start.toISOString().slice(0, 10);
    const t = end.toISOString().slice(0, 10);
    setFrom(f);
    setTo(t);
    loadReport(f, t);
  };

  const exportCsv = () => {
    if (!report) return;
    const rows = [
      ['Metric', 'Value'],
      ['Period', `${report.period.from} to ${report.period.to}`],
      ['Gross Sales', report.sales.gross_sales],
      ['Tax Collected', report.sales.tax_collected],
      ['Discounts Given', report.sales.discounts_given],
      ['Net Sales (Excl. Tax)', report.sales.net_sales_excl_tax],
      ['Total Expenses', report.finance.total_expenses],
      ['Operating Net Margin', report.finance.operating_net_margin],
      ['Inventory Valuation', report.inventory.total_valuation],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aurelia-erp-report-${from}-to-${to}.csv`;
    a.click();
  };

  const paymentChartData = {
    labels: (report?.payments_by_method || []).map((p) => p.payment_method.toUpperCase()),
    datasets: [
      {
        data: (report?.payments_by_method || []).map((p) => p.total),
        backgroundColor: ['#C6A15B', '#087F5B', '#4169E1', '#EA580C'],
        borderWidth: 0,
      },
    ],
  };

  const expenseChartData = {
    labels: (report?.expenses_by_category || []).map((e) => e.category?.name || 'Uncategorized'),
    datasets: [
      {
        label: 'Expense Total',
        data: (report?.expenses_by_category || []).map((e) => e.total),
        backgroundColor: '#C6A15B',
        borderRadius: 6,
        barThickness: 22,
      },
    ],
  };

  return (
    <SuperAdminLayout>
      <MotionPage>
        <PageHeader
          title="Enterprise Reports & Analytics"
          subtitle="Sales, revenue, expenses, payments, staff payroll, and inventory valuation reports."
          breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Reports' }]}
          actions={
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <div className="d-none d-xl-flex align-items-center gap-1">
                <button type="button" className="erp-filter-pill" onClick={() => applyPreset(0)}>Today</button>
                <button type="button" className="erp-filter-pill" onClick={() => applyPreset(7)}>7D</button>
                <button type="button" className="erp-filter-pill" onClick={() => applyPreset('month')}>This Month</button>
              </div>
              <input type="date" className="form-control form-control-sm" style={{ width: 145 }} value={from} onChange={(e) => setFrom(e.target.value)} />
              <input type="date" className="form-control form-control-sm" style={{ width: 145 }} value={to} onChange={(e) => setTo(e.target.value)} />
              <button type="button" className="btn btn-sm btn-erp-ghost d-flex align-items-center gap-1" onClick={() => loadReport()}>
                <Filter size={14} /> Apply
              </button>
              <button type="button" className="btn btn-sm btn-erp-primary d-flex align-items-center gap-1" onClick={exportCsv}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <StatCard variant="gradient" loading={loading} title="Gross Sales" value={formatCurrency(report?.sales?.gross_sales, sym)} icon={DollarSign} subtitle={`${report?.sales?.total_orders || 0} orders`} />
          </div>
          <div className="col-md-3">
            <StatCard variant="featured" loading={loading} title="Net Sales (Excl. Tax)" value={formatCurrency(report?.sales?.net_sales_excl_tax, sym)} icon={TrendingUp} subtitle={`Tax: ${formatCurrency(report?.sales?.tax_collected, sym)}`} />
          </div>
          <div className="col-md-3">
            <StatCard variant="featured" loading={loading} title="Total Expenses" value={formatCurrency(report?.finance?.total_expenses, sym)} icon={Receipt} accentColor="#DC4545" subtitle="Period expenses" />
          </div>
          <div className="col-md-3">
            <StatCard variant="featured" loading={loading} title="Operating Net Margin" value={formatCurrency(report?.finance?.operating_net_margin, sym)} icon={Wallet} accentColor="#16A36A" subtitle="Net Sales minus Expenses" />
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-lg-5">
            <ChartCard title="Payment Distribution" subtitle="Collected revenue by payment method">
              <Doughnut data={paymentChartData} options={getDoughnutOptions(theme)} />
            </ChartCard>
          </div>
          <div className="col-lg-7">
            <ChartCard title="Expense Analytics" subtitle="Outgoings by expense category">
              <Bar data={expenseChartData} options={getChartOptions(theme)} />
            </ChartCard>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-lg-4">
            <div className="erp-card p-3 p-md-4 h-100">
              <h6 className="fw-bold font-display mb-3">Payments by Method</h6>
              {(report?.payments_by_method || []).map((p) => (
                <div key={p.payment_method} className="d-flex justify-content-between py-2.5 border-bottom small" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span className="text-uppercase fw-semibold">{p.payment_method} ({p.count})</span>
                  <span className="fw-bold font-mono">{formatCurrency(p.total, sym)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col-lg-4">
            <div className="erp-card p-3 p-md-4 h-100">
              <h6 className="fw-bold font-display mb-3">Expenses by Category</h6>
              {(report?.expenses_by_category || []).map((e, idx) => (
                <div key={idx} className="d-flex justify-content-between py-2.5 border-bottom small" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span className="fw-medium">{e.category?.name || 'Uncategorized'}</span>
                  <span className="fw-bold font-mono">{formatCurrency(e.total, sym)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col-lg-4">
            <div className="erp-card p-3 p-md-4 h-100">
              <h6 className="fw-bold font-display mb-3">Staff Payroll &amp; Inventory</h6>
              {(report?.staff_summary || []).map((s) => (
                <div key={s.department} className="d-flex justify-content-between py-2.5 border-bottom small" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span>{s.department} ({s.count})</span>
                  <span className="fw-bold font-mono">{formatCurrency(s.payroll, sym)}</span>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3 small">
                <span className="text-muted">Inventory Stock Valuation</span>
                <span className="fw-bold font-mono text-success">{formatCurrency(report?.inventory?.total_valuation, sym)}</span>
              </div>
            </div>
          </div>
        </div>
      </MotionPage>
    </SuperAdminLayout>
  );
}
