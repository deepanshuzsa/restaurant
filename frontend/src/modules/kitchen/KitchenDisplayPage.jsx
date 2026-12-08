import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChefHat, Clock, Flame, LogOut, RefreshCw, UtensilsCrossed } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime, getApiError } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';

const STATUS_BORDER = {
  pending: '#E6A23C',
  accepted: '#3986D8',
  preparing: '#4169E1',
  ready: '#16A36A',
  completed: '#16866A',
  cancelled: '#DC4545',
};

export default function KitchenDisplayPage() {
  const { user, settings, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({});
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/kitchen/orders');
      setOrders(data.orders || []);
      setCounts(data.counts || {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (order, nextStatus) => {
    try {
      await api.post(`/kitchen/orders/${order.id}/status`, { status: nextStatus });
      addToast(`${order.order_number} → ${nextStatus.toUpperCase()}`);
      loadOrders();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const toggleItemReady = async (item) => {
    const next = item.kitchen_status === 'ready' ? 'preparing' : 'ready';
    try {
      await api.post(`/kitchen/items/${item.id}/status`, { kitchen_status: next });
      loadOrders();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const visibleOrders = orders.filter((o) => {
    if (filter === 'active') return ['pending', 'accepted', 'preparing', 'ready'].includes(o.status);
    return o.status === filter;
  });

  return (
    <div className="panel-kitchen min-vh-100 d-flex flex-column" style={{ background: '#101010', color: '#F8F5EF' }}>
      {/* Dedicated Dark KDS Header */}
      <header className="px-4 py-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3" style={{ background: '#171717', borderColor: '#2A2E37' }}>
        <div className="d-flex align-items-center gap-3">
          <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: 42, height: 42, background: '#4169E1', color: '#fff' }}>
            <ChefHat size={22} />
          </div>
          <div>
            <h4 className="fw-bold font-display mb-0">{settings?.restaurant_name || 'Aurelia'} — Kitchen Display</h4>
            <div className="small text-secondary">Chef: {user?.name} • Auto-syncing every 10s</div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {[
            ['active', `Active Queue (${(counts.pending || 0) + (counts.accepted || 0) + (counts.preparing || 0) + (counts.ready || 0)})`],
            ['pending', `Pending (${counts.pending || 0})`],
            ['preparing', `Preparing (${counts.preparing || 0})`],
            ['ready', `Ready (${counts.ready || 0})`],
            ['completed', `Completed (${counts.completed || 0})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm fw-semibold ${filter === key ? 'btn-primary' : 'btn-outline-secondary text-light'}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
          <button type="button" className="btn btn-sm btn-outline-light d-flex align-items-center gap-1" onClick={loadOrders}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* KDS Order Cards Grid */}
      <div className="container-fluid p-4 flex-grow-1">
        {loading ? (
          <div className="text-center py-5 text-secondary">Loading kitchen queue...</div>
        ) : visibleOrders.length === 0 ? (
          <div className="text-center py-5 text-secondary">
            <UtensilsCrossed size={42} className="mb-2 opacity-50" />
            <h5>No orders in this queue</h5>
          </div>
        ) : (
          <div className="row g-3">
            {visibleOrders.map((order) => (
              <div key={order.id} className="col-md-6 col-lg-4 col-xl-3">
                <div
                  className="rounded-4 p-3 h-100 d-flex flex-column justify-content-between shadow"
                  style={{
                    background: '#171717',
                    border: '1px solid #2A2E37',
                    borderTop: `5px solid ${STATUS_BORDER[order.status] || '#4169E1'}`,
                  }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <div className="fs-5 fw-bold font-mono">{order.order_number}</div>
                        <div className="small text-secondary d-flex align-items-center gap-1">
                          <Clock size={12} /> {formatDateTime(order.created_at)}
                        </div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <div className="d-flex gap-2 mb-3 flex-wrap">
                      <span className="badge bg-dark border border-secondary text-uppercase">
                        {order.order_type?.replace('_', ' ')}
                        {order.table ? ` • ${order.table.table_number}` : ''}
                      </span>
                      {order.priority !== 'normal' && (
                        <span className="badge bg-danger text-uppercase">{order.priority}</span>
                      )}
                    </div>

                    {/* Items List */}
                    <div className="border-top border-bottom py-2 mb-3" style={{ borderColor: '#2A2E37' }}>
                      {(order.items || []).map((item) => (
                        <div
                          key={item.id}
                          onClick={() => toggleItemReady(item)}
                          className="d-flex justify-content-between align-items-start py-1.5 px-1 rounded"
                          style={{ cursor: 'pointer' }}
                        >
                          <div>
                            <div className={`fw-semibold ${item.kitchen_status === 'ready' ? 'text-decoration-line-through text-success' : ''}`} style={{ fontSize: '0.98rem' }}>
                              <span className="text-warning me-2">{item.quantity}×</span>
                              {item.item_name}
                              {item.variation_name ? ` (${item.variation_name})` : ''}
                            </div>
                            {item.addons?.length > 0 && (
                              <div className="small text-info">+ {item.addons.map((a) => a.addon_name).join(', ')}</div>
                            )}
                            {item.notes && <div className="small text-warning">Note: {item.notes}</div>}
                          </div>
                          {item.kitchen_status === 'ready' && <Check size={16} className="text-success flex-shrink-0 mt-1" />}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Kitchen Action Buttons */}
                  <div className="d-flex gap-2">
                    {order.status === 'pending' && (
                      <>
                        <button type="button" className="btn btn-info btn-sm fw-bold flex-grow-1" onClick={() => updateOrderStatus(order, 'accepted')}>
                          Accept Order
                        </button>
                        <button type="button" className="btn btn-primary btn-sm fw-bold flex-grow-1" onClick={() => updateOrderStatus(order, 'preparing')}>
                          <Flame size={14} className="me-1" /> Start Prep
                        </button>
                      </>
                    )}
                    {order.status === 'accepted' && (
                      <button type="button" className="btn btn-primary btn-sm fw-bold w-100" onClick={() => updateOrderStatus(order, 'preparing')}>
                        <Flame size={14} className="me-1" /> Start Preparing
                      </button>
                    )}
                    {order.status === 'preparing' && (
                      <button type="button" className="btn btn-success btn-sm fw-bold w-100" onClick={() => updateOrderStatus(order, 'ready')}>
                        <Check size={15} className="me-1" /> Mark Ready
                      </button>
                    )}
                    {order.status === 'ready' && (
                      <button type="button" className="btn btn-outline-success btn-sm fw-bold w-100" onClick={() => updateOrderStatus(order, 'completed')}>
                        Complete & Serve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
