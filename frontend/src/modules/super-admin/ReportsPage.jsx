import { useCallback, useEffect, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { CreditCard, DollarSign, Download, Filter, Layers, Package, Receipt, TrendingUp, Wallet } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/format';
import { getChartOptions, getDoughnutOptions } from '../../utils/chartConfig';
import SuperAdminLayout from './SuperAdminLayout';
import { MotionPage } from '../../components/common/MotionPrimitives';
import { Sa3DStatCard, SaGlassCard, SaPageHeader } from './components/SaWidgets';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function ReportsPage() {
  const { settings } = useAuth();
  const { theme } = useTheme();
  const sym = settings?.currency_symbol || '₹';

  const [from, setFrom] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [activePreset, setActivePreset] = useState('month');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async (f, t) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', { params: { from: f, to: t } });
      setReport(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport(from, to);
  }, []);

  const applyPreset = (preset) => {
    setActivePreset(preset);
    const end = new Date();
    const start = new Date();
    if (preset === 'month') {
      start.setDate(1);
    } else if (preset === 'year') {
      start.setMonth(0, 1);
    } else {
      start.setDate(end.getDate() - Number(preset));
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
    URL.revokeObjectURL(url);
  };

  const paymentChartData = {
    labels: (report?.payments_by_method || []).map((p) => p.payment_method.toUpperCase()),
    datasets: [
      {
        data: (report?.payments_by_method || []).map((p) => p.total),
        backgroundColor: ['#7357F6', '#22C58B', '#35C6E8', '#F4B942', '#FF786B'],
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const expenseChartData = {
    labels: (report?.expenses_by_category || []).map((e) => e.category?.name || 'Uncategorized'),
    datasets: [
      {
        label: 'Expense Total',
        data: (report?.expenses_by_category || []).map((e) => e.total),
        backgroundColor: ['#7357F6', '#4169E1', '#35C6E8', '#F4B942', '#FF786B', '#22C58B'],
        borderRadius: 8,
        barThickness: 24,
      },
    ],
  };

  return (
    <SuperAdminLayout>
      <MotionPage>
        <SaPageHeader
          title="Enterprise Reports & Analytics"
          subtitle="Comprehensive revenue, tax, expense, payment method, staff payroll, and inventory valuation reports."
          breadcrumbs={[{ label: 'Admin Panel', to: '/admin/dashboard' }, { label: 'Reports' }]}
          actions={
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <div className="d-none d-xl-flex align-items-center gap-1">
                {[
                  { key: 0, label: 'Today' },
                  { key: 7, label: '7D' },
                  { key: 'month', label: 'This Month' },
                  { key: 'year', label: 'This Year' },
                ].map((p) => (
                  <button
                    key={String(p.key)}
                    type="button"
                    className={`sa-filter-pill ${activePreset === p.key ? 'active' : ''}`}
                    onClick={() => applyPreset(p.key)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input type="date" className="form-control form-control-sm" style={{ width: 145 }} value={from} onChange={(e) => setFrom(e.target.value)} />
              <input type="date" className="form-control form-control-sm" style={{ width: 145 }} value={to} onChange={(e) => setTo(e.target.value)} />
              <button
                type="button"
                className="btn btn-sm sa-btn-ghost d-inline-flex align-items-center gap-1"
                onClick={() => {
                  setActivePreset('custom');
                  loadReport(from, to);
                }}
              >
                <Filter size={14} /> Apply
              </button>
              <button type="button" className="btn btn-sm sa-btn-primary d-inline-flex align-items-center gap-1.5" onClick={exportCsv}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          }
        />

        {/* 4 Distinct 3D KPI Cards */}
        <div className="row g-3 mb-4">
          <div className="col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="indigo"
              title="Gross Sales"
              numericValue={report?.sales?.gross_sales || 0}
              prefix={sym}
              decimals={2}
              icon={DollarSign}
              subtitle={`${report?.sales?.total_orders || 0} orders in period`}
            />
          </div>
          <div className="col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="royal"
              title="Net Sales (Excl. Tax)"
              numericValue={report?.sales?.net_sales_excl_tax || 0}
              prefix={sym}
              decimals={2}
              icon={TrendingUp}
              subtitle={`Tax: ${formatCurrency(report?.sales?.tax_collected, sym)}`}
            />
          </div>
          <div className="col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="coral"
              title="Total Expenses"
              numericValue={report?.finance?.total_expenses || 0}
              prefix={sym}
              decimals={2}
              icon={Receipt}
              subtitle="Recorded period expenses"
            />
          </div>
          <div className="col-md-6 col-xl-3">
            <Sa3DStatCard
              loading={loading}
              theme="emerald"
              title="Operating Net Margin"
              numericValue={report?.finance?.operating_net_margin || 0}
              prefix={sym}
              decimals={2}
              icon={Wallet}
              subtitle="Net Sales minus Expenses"
            />
          </div>
        </div>

        {/* Charts Row */}
        <div className="row g-3 mb-4">
          <div className="col-lg-5">
            <SaGlassCard
              title="Payment Distribution"
              subtitle="Collected revenue by tender method"
              icon={CreditCard}
              iconColor="#7357F6"
            >
              <div style={{ height: 270 }}>
                <Doughnut data={paymentChartData} options={getDoughnutOptions(theme)} />
              </div>
            </SaGlassCard>
          </div>
          <div className="col-lg-7">
            <SaGlassCard
              title="Expense Analytics"
              subtitle="Outgoings grouped by expense category"
              icon={Layers}
              iconColor="#35C6E8"
            >
              <div style={{ height: 270 }}>
                <Bar data={expenseChartData} options={getChartOptions(theme)} />
              </div>
            </SaGlassCard>
          </div>
        </div>

        {/* Breakdown Cards */}
        <div className="row g-3">
          <div className="col-lg-4">
            <SaGlassCard title="Payments by Method" subtitle="Settlement breakdown" icon={CreditCard} iconColor="#22C58B">
              {(report?.payments_by_method || []).length === 0 ? (
                <div className="small py-3 text-center" style={{ color: 'var(--sa-text-muted)' }}>No payment records in this period.</div>
              ) : (
                (report?.payments_by_method || []).map((p) => (
                  <div
                    key={p.payment_method}
                    className="d-flex justify-content-between align-items-center py-2.5 border-bottom small"
                    style={{ borderColor: 'var(--sa-border-subtle)' }}
                  >
                    <span className="sa-badge sa-badge-violet text-uppercase">
                      {p.payment_method} ({p.count})
                    </span>
                    <span className="fw-bold font-mono">{formatCurrency(p.total, sym)}</span>
                  </div>
                ))
              )}
            </SaGlassCard>
          </div>

          <div className="col-lg-4">
            <SaGlassCard title="Expenses by Category" subtitle="Cost center totals" icon={Receipt} iconColor="#FF786B">
              {(report?.expenses_by_category || []).length === 0 ? (
                <div className="small py-3 text-center" style={{ color: 'var(--sa-text-muted)' }}>No expenses in this period.</div>
              ) : (
                (report?.expenses_by_category || []).map((e, idx) => (
                  <div
                    key={idx}
                    className="d-flex justify-content-between align-items-center py-2.5 border-bottom small"
                    style={{ borderColor: 'var(--sa-border-subtle)' }}
                  >
                    <span className="fw-medium">{e.category?.name || 'Uncategorized'}</span>
                    <span className="fw-bold font-mono">{formatCurrency(e.total, sym)}</span>
                  </div>
                ))
              )}
            </SaGlassCard>
          </div>

          <div className="col-lg-4">
            <SaGlassCard title="Staff Payroll &amp; Inventory" subtitle="Department payroll &amp; stock value" icon={Package} iconColor="#F4B942">
              {(report?.staff_summary || []).map((s) => (
                <div
                  key={s.department}
                  className="d-flex justify-content-between align-items-center py-2.5 border-bottom small"
                  style={{ borderColor: 'var(--sa-border-subtle)' }}
                >
                  <span>
                    {s.department} <span style={{ color: 'var(--sa-text-muted)' }}>({s.count})</span>
                  </span>
                  <span className="fw-bold font-mono">{formatCurrency(s.payroll, sym)}</span>
                </div>
              ))}
              <div
                className="d-flex justify-content-between align-items-center mt-3 p-3 rounded-4"
                style={{ background: 'rgba(34, 197, 139, 0.12)', border: '1px solid rgba(34, 197, 139, 0.25)' }}
              >
                <span className="small fw-semibold">Inventory Stock Valuation</span>
                <span className="fw-bold font-mono" style={{ color: '#22C58B' }}>
                  {formatCurrency(report?.inventory?.total_valuation, sym)}
                </span>
              </div>
            </SaGlassCard>
          </div>
        </div>
      </MotionPage>
    </SuperAdminLayout>
  );
}
