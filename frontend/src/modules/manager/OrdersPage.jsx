import { useEffect, useState } from 'react';
import { Eye, XCircle } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export default function OrdersPage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders', { params: { status: statusFilter || undefined, per_page: 50 } });
      setOrders(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const cancelOrder = async (order) => {
    const reason = window.prompt(`Reason to cancel ${order.order_number}?`, 'Customer requested cancellation');
    if (reason === null) return;
    try {
      await api.post(`/orders/${order.id}/cancel`, { reason });
      addToast(`Order ${order.order_number} cancelled`);
      loadOrders();
      setSelected(null);
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const columns = [
    { header: 'Order #', accessor: 'order_number', render: (r) => <span className="font-mono fw-semibold">{r.order_number}</span> },
    { header: 'Type', accessor: 'order_type', render: (r) => <span className="text-capitalize">{r.order_type?.replace('_', ' ')}</span> },
    { header: 'Table / Guest', render: (r) => <div><div className="fw-medium">{r.customer_name || 'Walk-in'}</div><div className="small text-muted">{r.table?.table_number || r.order_source}</div></div> },
    { header: 'Items', render: (r) => `${r.items?.length || 0} items` },
    { header: 'Total', accessor: 'grand_total', render: (r) => <span className="fw-bold">{formatCurrency(r.grand_total, sym)}</span> },
    { header: 'Order Status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Payment', render: (r) => <StatusBadge status={r.payment_status} /> },
    { header: 'Created', render: (r) => <span className="small text-muted">{formatDateTime(r.created_at)}</span> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setSelected(r)}><Eye size={14} /></button>
          {!['completed', 'cancelled'].includes(r.status) && (
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => cancelOrder(r)}><XCircle size={14} /></button>
          )}
        </div>
      ),
    },
  ];

  return (
    <ManagerLayout>
      <PageHeader
        title="Order Management"
        subtitle="Track dine-in, takeaway, and delivery orders across kitchen and billing."
        breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Orders' }]}
      />

      <DataTable
        columns={columns}
        data={orders}
        loading={loading}
        searchPlaceholder="Search by order #, guest name..."
        filters={
          <select className="form-select form-select-sm" style={{ width: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        }
      />

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Order ${selected?.order_number}`} size="lg">
        {selected && (
          <div>
            <div className="d-flex flex-wrap gap-3 mb-3 pb-3 border-bottom small">
              <div><strong>Customer:</strong> {selected.customer_name || 'Walk-in'}</div>
              <div><strong>Type:</strong> <span className="text-capitalize">{selected.order_type?.replace('_', ' ')}</span></div>
              <div><strong>Table:</strong> {selected.table?.table_number || 'N/A'}</div>
              <div><strong>Status:</strong> <StatusBadge status={selected.status} /></div>
              <div><strong>Payment:</strong> <StatusBadge status={selected.payment_status} /></div>
            </div>
            <table className="table table-sm mb-3">
              <thead>
                <tr className="small text-muted">
                  <th>Item</th>
                  <th>Qty</th>
                  <th className="text-end">Price</th>
                  <th className="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                {(selected.items || []).map((it) => (
                  <tr key={it.id}>
                    <td>
                      <div className="fw-medium">{it.item_name} {it.variation_name ? `(${it.variation_name})` : ''}</div>
                      {it.addons?.length > 0 && (
                        <div className="small text-muted">+ {it.addons.map((a) => a.addon_name).join(', ')}</div>
                      )}
                    </td>
                    <td>{it.quantity}</td>
                    <td className="text-end">{formatCurrency(it.unit_price, sym)}</td>
                    <td className="text-end fw-semibold">{formatCurrency(it.line_total, sym)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="d-flex flex-column align-items-end small gap-1">
              <div>Subtotal: <strong>{formatCurrency(selected.subtotal, sym)}</strong></div>
              <div>Discount: <strong>-{formatCurrency(selected.discount_amount, sym)}</strong></div>
              <div>Tax ({selected.tax_rate}%): <strong>{formatCurrency(selected.tax_amount, sym)}</strong></div>
              <div className="fs-6 fw-bold">Grand Total: {formatCurrency(selected.grand_total, sym)}</div>
            </div>
          </div>
        )}
      </Modal>
    </ManagerLayout>
  );
}
