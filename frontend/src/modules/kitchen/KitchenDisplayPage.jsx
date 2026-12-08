import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ChefHat, Clock, Flame, LogOut, RefreshCw, UtensilsCrossed } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime, getApiError } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';
import NotificationBell from '../../components/common/NotificationBell';

const STATUS_STYLE = {
  pending: { border: '#E6A23C', bg: 'rgba(230, 162, 60, 0.08)' },
  accepted: { border: '#3986D8', bg: 'rgba(57, 134, 216, 0.08)' },
  preparing: { border: '#4169E1', bg: 'rgba(65, 105, 225, 0.1)' },
  ready: { border: '#16A36A', bg: 'rgba(22, 163, 106, 0.1)' },
  completed: { border: '#087F5B', bg: 'rgba(8, 127, 91, 0.06)' },
  cancelled: { border: '#F97360', bg: 'rgba(249, 115, 96, 0.08)' },
};

export default function KitchenDisplayPage() {
  const { user, settings, logout, roleSlug } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({});
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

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
    const clock = setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      clearInterval(interval);
      clearInterval(clock);
    };
  }, []);

  const getElapsed = (createdAt) => {
    if (!createdAt) return { mins: 0, color: '#16A36A', bg: 'rgba(22, 163, 106, 0.16)' };
    const mins = Math.max(0, Math.floor((nowMs - new Date(createdAt).getTime()) / 60000));
    if (mins >= 20) return { mins, color: '#F97360', bg: 'rgba(249, 115, 96, 0.18)' };
    if (mins >= 10) return { mins, color: '#E6A23C', bg: 'rgba(230, 162, 60, 0.18)' };
    return { mins, color: '#4ADE80', bg: 'rgba(22, 163, 106, 0.16)' };
  };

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

  const activeTotal = (counts.pending || 0) + (counts.accepted || 0) + (counts.preparing || 0) + (counts.ready || 0);

  return (
    <div className="panel-kitchen min-vh-100 d-flex flex-column" style={{ background: '#0B0D12', color: '#FAF8F3' }}>
      {/* Dark Kitchen Command Header */}
      <header
        className="px-3 px-md-4 py-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3 sticky-top"
        style={{ background: '#14171F', borderColor: 'rgba(250, 248, 243, 0.09)', zIndex: 1020 }}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center shadow"
            style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #4169E1 0%, #6366F1 100%)', color: '#fff' }}
          >
            <ChefHat size={23} />
          </div>
          <div>
            <h4 className="fw-bold font-display mb-0" style={{ color: '#FAF8F3' }}>
              {settings?.restaurant_name || 'Aurelia'} — Kitchen Command
            </h4>
            <div className="small d-flex align-items-center gap-2" style={{ color: '#9CA3AF' }}>
              <span>Chef: {user?.name}</span>
              <span>•</span>
              <span className="d-inline-flex align-items-center gap-1.5" style={{ color: '#4ADE80' }}>
                <span className="rounded-circle pulse-live" style={{ width: 8, height: 8, backgroundColor: '#16A36A' }} /> Live 10s Sync
              </span>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {[
            ['active', `Active Queue (${activeTotal})`],
            ['pending', `Pending (${counts.pending || 0})`],
            ['preparing', `Preparing (${counts.preparing || 0})`],
            ['ready', `Ready (${counts.ready || 0})`],
            ['completed', `Completed (${counts.completed || 0})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className="btn btn-sm fw-semibold px-3 py-1.5 rounded-pill"
              style={{
                background: filter === key ? '#4169E1' : 'rgba(255,255,255,0.06)',
                color: filter === key ? '#FFFFFF' : '#D1D5DB',
                border: `1px solid ${filter === key ? '#4169E1' : 'rgba(255,255,255,0.1)'}`,
              }}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
          {['super_admin', 'restaurant_manager'].includes(roleSlug) && (
            <Link
              to={roleSlug === 'super_admin' ? '/admin/dashboard' : '/manager/dashboard'}
              className="btn btn-sm d-none d-md-inline-flex align-items-center gap-1.5 text-light"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)' }}
            >
              <ArrowLeft size={14} /> Dashboard
            </Link>
          )}
          <NotificationBell accentColor="#818CF8" />
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1.5 text-light"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)' }}
            onClick={loadOrders}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1.5"
            style={{ background: 'rgba(220, 69, 69, 0.2)', border: '1px solid rgba(220, 69, 69, 0.35)', color: '#FCA5A5' }}
            onClick={() => { logout(); navigate('/kitchen'); }}
            title="Sign Out"
          >
            <LogOut size={14} /> <span className="d-none d-sm-inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* KDS Order Cards Grid */}
      <div className="container-fluid p-3 p-md-4 flex-grow-1">
        {loading ? (
          <div className="row g-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="col-md-6 col-lg-4 col-xl-3">
                <div className="rounded-4 p-4" style={{ background: '#14171F', border: '1px solid rgba(255,255,255,0.08)', height: 280 }} />
              </div>
            ))}
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="text-center py-5 my-5" style={{ color: '#9CA3AF' }}>
            <UtensilsCrossed size={48} className="mb-3 opacity-50" />
            <h4 className="font-display fw-bold text-light">No orders in this queue</h4>
            <p className="small">New POS orders will appear here automatically.</p>
          </div>
        ) : (
          <div className="row g-3">
            {visibleOrders.map((order) => {
              const st = STATUS_STYLE[order.status] || STATUS_STYLE.preparing;
              const sla = getElapsed(order.created_at);
              const totalItems = order.items?.length || 0;
              const readyItems = (order.items || []).filter((i) => i.kitchen_status === 'ready').length;
              const pct = totalItems > 0 ? Math.round((readyItems / totalItems) * 100) : 0;
              return (
                <div key={order.id} className="col-md-6 col-lg-4 col-xl-3">
                  <div
                    className="rounded-4 p-3 p-md-4 h-100 d-flex flex-column justify-content-between shadow-lg"
                    style={{
                      background: '#14171F',
                      border: '1px solid rgba(250, 248, 243, 0.1)',
                      borderTop: `6px solid ${st.border}`,
                    }}
                  >
                    <div>
                      {/* Card Header */}
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <div className="fs-4 fw-bold font-mono lh-1" style={{ color: '#FAF8F3' }}>
                            {order.order_number}
                          </div>
                          <div className="small d-flex align-items-center gap-2 mt-1" style={{ color: '#9CA3AF', fontSize: '0.76rem' }}>
                            <span className="d-inline-flex align-items-center gap-1">
                              <Clock size={12} /> {formatDateTime(order.created_at)}
                            </span>
                            {order.status !== 'completed' && (
                              <span
                                className="px-2 py-0.5 rounded-pill font-mono fw-bold"
                                style={{ background: sla.bg, color: sla.color, fontSize: '0.7rem' }}
                              >
                                {sla.mins}m
                              </span>
                            )}
                          </div>
                        </div>
                        <StatusBadge status={order.status} />
                      </div>

                      {totalItems > 0 && (
                        <div className="mb-2">
                          <div className="d-flex justify-content-between small mb-1" style={{ fontSize: '0.7rem', color: '#9CA3AF' }}>
                            <span>Prep Progress</span>
                            <span className="font-mono fw-semibold">{readyItems}/{totalItems}</span>
                          </div>
                          <div className="progress" style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 999 }}>
                            <div className="progress-bar" style={{ width: `${pct}%`, backgroundColor: pct === 100 ? '#16A36A' : '#4169E1', borderRadius: 999 }} />
                          </div>
                        </div>
                      )}

                      {/* Order Type & Priority */}
                      <div className="d-flex gap-2 mb-3 flex-wrap">
                        <span
                          className="badge text-uppercase px-2.5 py-1.5"
                          style={{ background: st.bg, color: '#FAF8F3', border: `1px solid ${st.border}` }}
                        >
                          {order.order_type?.replace('_', ' ')}
                          {order.table ? ` • Table ${order.table.table_number}` : ''}
                        </span>
                        {order.priority !== 'normal' && (
                          <span className="badge text-uppercase px-2.5 py-1.5" style={{ background: '#F97360', color: '#111827' }}>
                            {order.priority} PRIORITY
                          </span>
                        )}
                      </div>

                      {/* Items List */}
                      <div className="border-top border-bottom py-2 mb-3" style={{ borderColor: 'rgba(255,255,255,0.09)' }}>
                        {(order.items || []).map((item) => {
                          const isReady = item.kitchen_status === 'ready';
                          return (
                            <div
                              key={item.id}
                              onClick={() => toggleItemReady(item)}
                              className="d-flex justify-content-between align-items-start py-2 px-2 rounded-3 mb-1"
                              style={{
                                cursor: 'pointer',
                                background: isReady ? 'rgba(22, 163, 106, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                                transition: 'background 150ms ease',
                              }}
                            >
                              <div>
                                <div
                                  className={`fw-semibold ${isReady ? 'text-decoration-line-through' : ''}`}
                                  style={{ fontSize: '1.02rem', color: isReady ? '#4ADE80' : '#FAF8F3' }}
                                >
                                  <span className="fw-bold font-mono me-2" style={{ color: '#E6A23C' }}>{item.quantity}×</span>
                                  {item.item_name}
                                  {item.variation_name ? ` (${item.variation_name})` : ''}
                                </div>
                                {item.addons?.length > 0 && (
                                  <div className="small mt-0.5" style={{ color: '#93C5FD' }}>
                                    + {item.addons.map((a) => a.addon_name).join(', ')}
                                  </div>
                                )}
                                {item.notes && (
                                  <div className="small mt-0.5 fw-medium" style={{ color: '#FBBF24' }}>
                                    Note: {item.notes}
                                  </div>
                                )}
                              </div>
                              {isReady && <Check size={18} className="text-success flex-shrink-0 mt-1" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* High-Contrast Action Buttons */}
                    <div className="d-flex gap-2">
                      {order.status === 'pending' && (
                        <>
                          <button type="button" className="btn btn-info fw-bold flex-grow-1 py-2" onClick={() => updateOrderStatus(order, 'accepted')}>
                            Accept
                          </button>
                          <button type="button" className="btn btn-primary fw-bold flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1" onClick={() => updateOrderStatus(order, 'preparing')}>
                            <Flame size={15} /> Start Prep
                          </button>
                        </>
                      )}
                      {order.status === 'accepted' && (
                        <button type="button" className="btn btn-primary fw-bold w-100 py-2 d-flex align-items-center justify-content-center gap-1.5" onClick={() => updateOrderStatus(order, 'preparing')}>
                          <Flame size={16} /> Start Preparing
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button type="button" className="btn btn-success fw-bold w-100 py-2 d-flex align-items-center justify-content-center gap-1.5" onClick={() => updateOrderStatus(order, 'ready')}>
                          <Check size={16} /> Mark Ready
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button type="button" className="btn btn-outline-success fw-bold w-100 py-2" onClick={() => updateOrderStatus(order, 'completed')}>
                          Complete &amp; Serve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
