import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, CreditCard, Moon, Printer, Receipt, Sun } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/format';
import DataTable from '../../components/common/DataTable';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export default function PosOrdersPage() {
  const { settings } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [payOrder, setPayOrder] = useState(null);
  const [payForm, setPayForm] = useState({ payment_method: 'cash', amount: '', transaction_reference: '' });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders', { params: { date: dateFilter || undefined, per_page: 50 } });
      setOrders(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [dateFilter]);

  const recordPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/orders/${payOrder.id}/payments`, payForm);
      addToast('Payment recorded');
      setPayOrder(null);
      loadOrders();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const columns = [
    { header: 'Order #', accessor: 'order_number', render: (r) => <span className="font-mono fw-semibold">{r.order_number}</span> },
    { header: 'Invoice #', accessor: 'invoice_number', render: (r) => <span className="font-mono small text-muted">{r.invoice_number}</span> },
    { header: 'Customer', accessor: 'customer_name', render: (r) => <span className="fw-medium">{r.customer_name}</span> },
    { header: 'Total', render: (r) => <span className="fw-bold font-mono">{formatCurrency(r.grand_total, sym)}</span> },
    { header: 'Paid', render: (r) => <span className="font-mono">{formatCurrency(r.paid_amount, sym)}</span> },
    { header: 'Order Status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Payment', render: (r) => <StatusBadge status={r.payment_status} /> },
    { header: 'Time', render: (r) => <span className="small text-muted">{formatDateTime(r.created_at)}</span> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <button type="button" className="btn btn-sm btn-erp-ghost px-2" onClick={() => setReceipt(r)} title="Reprint Receipt">
            <Printer size={14} />
          </button>
          {r.payment_status !== 'paid' && r.status !== 'cancelled' && (
            <button
              type="button"
              className="btn btn-sm btn-outline-success px-2"
              onClick={() => {
                const due = Math.max(0, Number(r.grand_total) - Number(r.paid_amount));
                setPayOrder(r);
                setPayForm({ payment_method: 'cash', amount: due, transaction_reference: '' });
              }}
              title="Collect Payment"
            >
              <CreditCard size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="panel-pos min-vh-100 p-3 p-md-4" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <div className="container-fluid" style={{ maxWidth: 1440 }}>
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <Link to="/pos/terminal" className="btn btn-sm btn-erp-ghost mb-2 d-inline-flex align-items-center gap-1.5">
              <ArrowLeft size={14} /> Back to POS Terminal
            </Link>
            <h3 className="fw-bold font-display mb-0">POS Order History &amp; Receipts</h3>
          </div>
          <div className="d-flex align-items-center gap-2">
            <input type="date" className="form-control form-control-sm" style={{ width: 175 }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
            <button type="button" className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-6 col-md-4">
            <StatCard variant="compact" loading={loading} title="Orders Loaded" value={orders.length} icon={Receipt} subtitle="Filtered shift history" />
          </div>
          <div className="col-6 col-md-4">
            <StatCard variant="compact" loading={loading} title="Paid Orders" value={orders.filter((o) => o.payment_status === 'paid').length} icon={CheckCircle2} accentColor="#16A36A" subtitle="Settled bills" />
          </div>
          <div className="col-12 col-md-4">
            <StatCard variant="compact" loading={loading} title="Unpaid / Partial" value={orders.filter((o) => o.payment_status !== 'paid' && o.status !== 'cancelled').length} icon={Clock} accentColor="#EA580C" subtitle="Awaiting collection" />
          </div>
        </div>

        <DataTable columns={columns} data={orders} loading={loading} searchPlaceholder="Search order #, invoice #, or customer..." />
      </div>

      <Modal open={Boolean(payOrder)} onClose={() => setPayOrder(null)} title={`Collect Payment • ${payOrder?.order_number}`}>
        <form onSubmit={recordPayment}>
          <div className="mb-2">
            <label className="form-label small fw-semibold">Method</label>
            <select className="form-select" value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}>
              <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="other">Other</option>
            </select>
          </div>
          <div className="mb-2"><label className="form-label small fw-semibold">Amount ({sym})</label><input type="number" step="0.01" className="form-control" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} required /></div>
          <div className="mb-3"><label className="form-label small fw-semibold">Transaction Ref</label><input className="form-control" value={payForm.transaction_reference} onChange={(e) => setPayForm({ ...payForm, transaction_reference: e.target.value })} /></div>
          <button type="submit" className="btn btn-erp-primary">Record Payment</button>
        </form>
      </Modal>

      <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title={`Receipt • ${receipt?.invoice_number}`}>
        {receipt && (
          <div>
            <div id="printable-receipt" className="p-3 border rounded-3 bg-white text-dark">
              <div className="text-center border-bottom pb-2 mb-2">
                <h5 className="fw-bold mb-0">{settings?.restaurant_name || 'Aurelia Bistro'}</h5>
                <div className="small">Invoice: {receipt.invoice_number} • Order: {receipt.order_number}</div>
                <div className="small">{formatDateTime(receipt.created_at)}</div>
              </div>
              <table className="table table-sm small mb-2">
                <tbody>
                  {(receipt.items || []).map((it) => (
                    <tr key={it.id}><td>{it.item_name} x {it.quantity}</td><td className="text-end">{formatCurrency(it.line_total, sym)}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="border-top pt-2 small fw-bold d-flex justify-content-between">
                <span>Grand Total</span><span>{formatCurrency(receipt.grand_total, sym)}</span>
              </div>
            </div>
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button type="button" className="btn btn-erp-primary" onClick={() => window.print()}><Printer size={15} className="me-1" /> Print</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
