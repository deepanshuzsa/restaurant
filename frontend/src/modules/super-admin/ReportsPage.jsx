import { useEffect, useState } from 'react';
import { Download, Filter } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';

export default function ReportsPage() {
  const { settings } = useAuth();
  const sym = settings?.currency_symbol || '₹';
  const [from, setFrom] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', { params: { from, to } });
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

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

  return (
    <SuperAdminLayout>
      <PageHeader
        title="Enterprise Reports & Analytics"
        subtitle="Sales, revenue, expenses, payments, staff payroll, and inventory valuation reports."
        breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Reports' }]}
        actions={
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <input type="date" className="form-control form-control-sm" style={{ width: 145 }} value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" className="form-control form-control-sm" style={{ width: 145 }} value={to} onChange={(e) => setTo(e.target.value)} />
            <button type="button" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1" onClick={loadReport}>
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
          <StatCard loading={loading} title="Gross Sales" value={formatCurrency(report?.sales?.gross_sales, sym)} subtitle={`${report?.sales?.total_orders || 0} orders`} />
        </div>
        <div className="col-md-3">
          <StatCard loading={loading} title="Net Sales (Excl. Tax)" value={formatCurrency(report?.sales?.net_sales_excl_tax, sym)} subtitle={`Tax: ${formatCurrency(report?.sales?.tax_collected, sym)}`} />
        </div>
        <div className="col-md-3">
          <StatCard loading={loading} title="Total Expenses" value={formatCurrency(report?.finance?.total_expenses, sym)} subtitle="Period expenses" />
        </div>
        <div className="col-md-3">
          <StatCard loading={loading} title="Operating Net Margin" value={formatCurrency(report?.finance?.operating_net_margin, sym)} subtitle="Net Sales minus Expenses" />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="erp-card p-3 h-100">
            <h6 className="fw-bold font-display mb-3">Payments by Method</h6>
            {(report?.payments_by_method || []).map((p) => (
              <div key={p.payment_method} className="d-flex justify-content-between py-2 border-bottom small">
                <span className="text-uppercase fw-semibold">{p.payment_method} ({p.count})</span>
                <span className="fw-bold">{formatCurrency(p.total, sym)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="erp-card p-3 h-100">
            <h6 className="fw-bold font-display mb-3">Expenses by Category</h6>
            {(report?.expenses_by_category || []).map((e, idx) => (
              <div key={idx} className="d-flex justify-content-between py-2 border-bottom small">
                <span className="fw-medium">{e.category?.name || 'Uncategorized'}</span>
                <span className="fw-bold">{formatCurrency(e.total, sym)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="erp-card p-3 h-100">
            <h6 className="fw-bold font-display mb-3">Staff Payroll & Inventory</h6>
            {(report?.staff_summary || []).map((s) => (
              <div key={s.department} className="d-flex justify-content-between py-2 border-bottom small">
                <span>{s.department} ({s.count})</span>
                <span className="fw-bold">{formatCurrency(s.payroll, sym)}</span>
              </div>
            ))}
            <div className="d-flex justify-content-between pt-3 small">
              <span className="text-muted">Inventory Stock Valuation</span>
              <span className="fw-bold text-success">{formatCurrency(report?.inventory?.total_valuation, sym)}</span>
            </div>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
}
