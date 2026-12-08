import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Eye, ShoppingBag, XCircle } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import StatusBadge from '../../components/common/StatusBadge';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Mgr3DStatCard,
  MgrDataTable,
  MgrModal,
  MgrPageHeader,
} from './components/MgrWidgets';

export default function OrdersPage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('Customer requested cancellation');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders', { params: { status: statusFilter || undefined, per_page: 50 } });
      setOrders(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const submitCancelOrder = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    try {
      await api.post(`/orders/${cancelTarget.id}/cancel`, { reason: cancelReason });
      addToast(`Order ${cancelTarget.order_number} cancelled`);
      setCancelTarget(null);
      setSelected(null);
      loadOrders();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const columns = [
    { header: 'Order #', accessor: 'order_number', sortable: true, render: (r) => <span className="font-mono fw-bold">{r.order_number}</span> },
    { header: 'Type', accessor: 'order_type', render: (r) => <span className="mgr-badge mgr-badge-sage text-capitalize">{r.order_type?.replace('_', ' ')}</span> },
    {
      header: 'Table / Guest',
      accessor: (r) => r.customer_name || 'Walk-in',
      render: (r) => (
        <div>
          <div className="fw-semibold">{r.customer_name || 'Walk-in'}</div>
          <div className="small" style={{ color: 'var(--mgr-text-muted)', fontSize: '0.75rem' }}>
            {r.table?.table_number || r.order_source}
          </div>
        </div>
      ),
    },
    { header: 'Items', render: (r) => <span className="mgr-badge mgr-badge-gold">{r.items?.length || 0} items</span> },
    { header: 'Total', accessor: 'grand_total', sortable: true, render: (r) => <span className="fw-bold font-mono">{formatCurrency(r.grand_total, sym)}</span> },
    { header: 'Order Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Payment', accessor: 'payment_status', render: (r) => <StatusBadge status={r.payment_status} /> },
    { header: 'Created', accessor: 'created_at', sortable: true, render: (r) => <span className="small" style={{ color: 'var(--mgr-text-muted)' }}>{formatDateTime(r.created_at)}</span> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1.5">
          <button type="button" className="mgr-icon-btn" style={{ width: 32, height: 32 }} onClick={() => setSelected(r)} title="Inspect Order">
            <Eye size={14} />
          </button>
          {!['completed', 'cancelled'].includes(r.status) && (
            <button
              type="button"
              className="mgr-icon-btn"
              style={{ width: 32, height: 32, color: '#C25838' }}
              onClick={() => {
                setCancelTarget(r);
                setCancelReason('Customer requested cancellation');
              }}
              title="Cancel Order"
            >
              <XCircle size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  const activeCount = orders.filter((o) => ['pending', 'accepted', 'preparing', 'ready'].includes(o.status)).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  return (
    <ManagerLayout>
      <MotionPage>
        <MgrPageHeader
          title="Order Management"
          subtitle="Track dine-in, takeaway, and delivery orders across kitchen orchestration and billing."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Orders' }]}
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <Mgr3DStatCard loading={loading} theme="forest" title="Loaded Orders" numericValue={orders.length} icon={ShoppingBag} subtitle="Recent order feed" />
          </div>
          <div className="col-md-4">
            <Mgr3DStatCard loading={loading} theme="gold" title="Active in Queue" numericValue={activeCount} icon={Clock} subtitle="Pending to ready" />
          </div>
          <div className="col-md-4">
            <Mgr3DStatCard loading={loading} theme="sage" title="Completed" numericValue={completedCount} icon={CheckCircle2} subtitle="Fulfilled orders" />
          </div>
        </div>

        <MgrDataTable
          columns={columns}
          data={orders}
          loading={loading}
          searchPlaceholder="Search by order #, guest name..."
          filters={
            <div className="d-flex align-items-center gap-1 flex-wrap">
              {['', 'pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled'].map((st) => (
                <button
                  key={st || 'all'}
                  type="button"
                  className={`mgr-filter-pill text-capitalize ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st || 'All'}
                </button>
              ))}
            </div>
          }
        />

        <MgrModal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Order ${selected?.order_number}`} size="lg">
          {selected && (
            <div>
              <div
                className="d-flex flex-wrap gap-3 mb-3 p-3 rounded-4 border small"
                style={{ backgroundColor: 'var(--mgr-surface-ivory)', borderColor: 'var(--mgr-border-subtle)' }}
              >
                <div><strong>Customer:</strong> {selected.customer_name || 'Walk-in'}</div>
                <div><strong>Type:</strong> <span className="text-capitalize">{selected.order_type?.replace('_', ' ')}</span></div>
                <div><strong>Table:</strong> {selected.table?.table_number || 'N/A'}</div>
                <div><strong>Status:</strong> <StatusBadge status={selected.status} /></div>
                <div><strong>Payment:</strong> <StatusBadge status={selected.payment_status} /></div>
              </div>
              <div className="table-responsive mb-3">
                <table className="table mgr-table table-sm">
                  <thead>
                    <tr>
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
                          <div className="fw-semibold">{it.item_name} {it.variation_name ? `(${it.variation_name})` : ''}</div>
                          {it.addons?.length > 0 && (
                            <div className="small" style={{ color: 'var(--mgr-text-muted)' }}>+ {it.addons.map((a) => a.addon_name).join(', ')}</div>
                          )}
                        </td>
                        <td>{it.quantity}</td>
                        <td className="text-end font-mono">{formatCurrency(it.unit_price, sym)}</td>
                        <td className="text-end fw-semibold font-mono">{formatCurrency(it.line_total, sym)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="d-flex flex-column align-items-end small gap-1 pt-2 border-top" style={{ borderColor: 'var(--mgr-border-subtle)' }}>
                <div>Subtotal: <strong className="font-mono">{formatCurrency(selected.subtotal, sym)}</strong></div>
                <div>Discount: <strong className="font-mono">-{formatCurrency(selected.discount_amount, sym)}</strong></div>
                <div>Tax ({selected.tax_rate}%): <strong className="font-mono">{formatCurrency(selected.tax_amount, sym)}</strong></div>
                <div className="fs-6 fw-bold font-mono mt-1" style={{ color: 'var(--mgr-emerald)' }}>
                  Grand Total: {formatCurrency(selected.grand_total, sym)}
                </div>
              </div>
            </div>
          )}
        </MgrModal>

        <MgrModal open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} title={`Cancel Order • ${cancelTarget?.order_number}`} size="sm">
          <form onSubmit={submitCancelOrder}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Cancellation Reason</label>
              <textarea
                className="form-control"
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
              />
            </div>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn mgr-btn-ghost" onClick={() => setCancelTarget(null)}>Close</button>
              <button type="submit" className="btn btn-danger" style={{ borderRadius: 12 }}>Confirm Cancel</button>
            </div>
          </form>
        </MgrModal>
      </MotionPage>
    </ManagerLayout>
  );
}
