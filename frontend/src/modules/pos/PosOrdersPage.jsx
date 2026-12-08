import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Printer } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/format';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export default function PosOrdersPage() {
  const { settings } = useAuth();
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
    { header: 'Invoice #', accessor: 'invoice_number', render: (r) => <span className="font-mono small">{r.invoice_number}</span> },
    { header: 'Customer', accessor: 'customer_name' },
    { header: 'Total', render: (r) => <span className="fw-bold">{formatCurrency(r.grand_total, sym)}</span> },
    { header: 'Paid', render: (r) => formatCurrency(r.paid_amount, sym) },
    { header: 'Order Status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Payment', render: (r) => <StatusBadge status={r.payment_status} /> },
    { header: 'Time', render: (r) => <span className="small text-muted">{formatDateTime(r.created_at)}</span> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setReceipt(r)} title="Reprint Receipt">
            <Printer size={14} />
          </button>
          {r.payment_status !== 'paid' && r.status !== 'cancelled' && (
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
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
    <div className="panel-pos min-vh-100 p-4" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link to="/pos/terminal" className="btn btn-sm btn-outline-secondary mb-2 d-inline-flex align-items-center gap-1">
            <ArrowLeft size={14} /> Back to POS Terminal
          </Link>
          <h3 className="fw-bold font-display mb-0">POS Order History & Receipts</h3>
        </div>
        <input type="date" className="form-control form-control-sm" style={{ width: 170 }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
      </div>

      <DataTable columns={columns} data={orders} loading={loading} searchPlaceholder="Search order #, invoice #, or customer..." />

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
