import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock,
  Columns3,
  Flame,
  LayoutGrid,
  LogOut,
  Maximize2,
  Minimize2,
  RefreshCw,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import NotificationBell from '../../components/common/NotificationBell';
import {
  getElapsedInfo,
  KdsOrderCard,
  KdsOrderDetailsModal,
  KdsStatWidget,
} from './components/KdsWidgets';
import './kitchen.css';

function playKitchenChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Browser autoplay policy may block before first user interaction
  }
}

export default function KitchenDisplayPage() {
  const { user, settings, logout, roleSlug } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({});
  const [viewMode, setViewMode] = useState('kanban');
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [soundOn, setSoundOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const knownPendingIdsRef = useRef(null);
  const soundOnRef = useRef(soundOn);
  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  const loadOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/kitchen/orders');
      const list = data.orders || [];
      const currentPending = new Set(list.filter((o) => o.status === 'pending').map((o) => o.id));
      if (knownPendingIdsRef.current !== null) {
        const hasNew = Array.from(currentPending).some((id) => !knownPendingIdsRef.current.has(id));
        if (hasNew && soundOnRef.current) {
          playKitchenChime();
        }
      }
      knownPendingIdsRef.current = currentPending;
      setOrders(list);
      setCounts(data.counts || {});
      setConnected(true);
    } catch {
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 10000);
    const clock = setInterval(() => setNowMs(Date.now()), 30000);
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      clearInterval(interval);
      clearInterval(clock);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, [loadOrders]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if unsupported
    }
  };

  const updateOrderStatus = async (order, nextStatus) => {
    setBusyId(order.id);
    try {
      await api.post(`/kitchen/orders/${order.id}/status`, { status: nextStatus });
      addToast(`${order.order_number} → ${nextStatus.toUpperCase()}`);
      await loadOrders();
    } catch (err) {
      addToast(getApiError(err), 'error');
    } finally {
      setBusyId(null);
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

  const newOrdersList = useMemo(
    () => orders.filter((o) => ['pending', 'accepted'].includes(o.status)),
    [orders]
  );
  const preparingList = useMemo(
    () => orders.filter((o) => o.status === 'preparing'),
    [orders]
  );
  const readyList = useMemo(
    () => orders.filter((o) => o.status === 'ready'),
    [orders]
  );
  const completedList = useMemo(
    () => orders.filter((o) => o.status === 'completed'),
    [orders]
  );
  const delayedList = useMemo(
    () =>
      orders.filter(
        (o) => !['completed', 'cancelled'].includes(o.status) && getElapsedInfo(o.created_at, nowMs).delayed
      ),
    [orders, nowMs]
  );

  const activeTotal = (counts.pending || 0) + (counts.accepted || 0) + (counts.preparing || 0) + (counts.ready || 0);
  const totalDay = activeTotal + (counts.completed || 0);

  const visibleGridOrders = useMemo(() => {
    if (filter === 'active') return orders.filter((o) => ['pending', 'accepted', 'preparing', 'ready'].includes(o.status));
    if (filter === 'new') return newOrdersList;
    if (filter === 'delayed') return delayedList;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter, newOrdersList, delayedList]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const nowDate = new Date(nowMs);
  const formattedTime = nowDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const formattedDate = nowDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  const kanbanColumns = [
    {
      key: 'new',
      title: 'New Orders',
      icon: BellRing,
      color: '#FF6B35',
      items: newOrdersList,
      emptyText: 'No incoming orders',
    },
    {
      key: 'preparing',
      title: 'Preparing',
      icon: Flame,
      color: '#F5A623',
      items: preparingList,
      emptyText: 'Nothing on the stove',
    },
    {
      key: 'ready',
      title: 'Ready to Serve',
      icon: UtensilsCrossed,
      color: '#20C997',
      items: readyList,
      emptyText: 'No dishes waiting',
    },
    {
      key: 'completed',
      title: 'Completed',
      icon: CheckCircle2,
      color: '#35B86B',
      items: completedList,
      emptyText: 'No completed tickets',
    },
  ];

  return (
    <div className="kds-shell">
      {/* Top Industrial KDS Header */}
      <header className="kds-header px-3 px-md-4 py-2.5 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <div className="kds-brand-badge">
            <ChefHat size={23} />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="fw-bold font-display mb-0" style={{ color: '#F5F7FA', letterSpacing: '-0.02em' }}>
                {settings?.restaurant_name || 'Aurelia'} — Kitchen Display
              </h5>
              <span
                className="d-inline-flex align-items-center gap-1.5 px-2.5 py-0.5 rounded-pill fw-semibold"
                style={{
                  background: connected ? 'rgba(32, 201, 151, 0.14)' : 'rgba(239, 83, 80, 0.16)',
                  color: connected ? '#20C997' : '#EF5350',
                  border: `1px solid ${connected ? 'rgba(32, 201, 151, 0.35)' : 'rgba(239, 83, 80, 0.4)'}`,
                  fontSize: '0.7rem',
                }}
              >
                {connected ? (
                  <>
                    <span className="kds-live-dot" style={{ background: '#20C997' }} />
                    <Wifi size={11} /> Live 10s Sync
                  </>
                ) : (
                  <>
                    <WifiOff size={11} /> Reconnecting...
                  </>
                )}
              </span>
            </div>
            <div className="d-flex align-items-center gap-2 mt-0.5" style={{ fontSize: '0.75rem', color: '#9AA4B2' }}>
              <span>Chef: <strong style={{ color: '#FFD166' }}>{user?.name}</strong></span>
              <span>•</span>
              <span className="font-mono">{formattedDate} • {formattedTime}</span>
            </div>
          </div>
        </div>

        {/* Header Controls */}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className="d-inline-flex p-1 rounded-3" style={{ background: '#1B222B', border: '1px solid rgba(245,247,250,0.1)' }}>
            <button
              type="button"
              className={`kds-ctrl-btn border-0 ${viewMode === 'kanban' ? 'active' : ''}`}
              style={{ height: 30, padding: '0 0.75rem' }}
              onClick={() => setViewMode('kanban')}
            >
              <Columns3 size={14} /> Kanban
            </button>
            <button
              type="button"
              className={`kds-ctrl-btn border-0 ${viewMode === 'grid' ? 'active' : ''}`}
              style={{ height: 30, padding: '0 0.75rem' }}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={14} /> Queue
            </button>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            className={`kds-ctrl-btn ${soundOn ? 'active' : ''}`}
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (next) playKitchenChime();
            }}
            title={soundOn ? 'Mute order chime' : 'Enable new order chime'}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="d-none d-xl-inline">{soundOn ? 'Sound On' : 'Muted'}</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            className="kds-ctrl-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen KDS'}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          {/* Notifications */}
          <NotificationBell accentColor="#FFB020" />

          {/* Back to Dashboard (Admin/Manager) */}
          {['super_admin', 'restaurant_manager'].includes(roleSlug) && (
            <Link
              to={roleSlug === 'super_admin' ? '/admin/dashboard' : '/manager/dashboard'}
              className="kds-ctrl-btn text-decoration-none d-none d-md-inline-flex"
            >
              <ArrowLeft size={14} /> Dashboard
            </Link>
          )}

          <button type="button" className="kds-ctrl-btn" onClick={loadOrders} title="Refresh Queue">
            <RefreshCw size={14} />
            <span className="d-none d-sm-inline">Refresh</span>
          </button>

          <button
            type="button"
            className="kds-ctrl-btn"
            style={{ background: 'rgba(239, 83, 80, 0.16)', borderColor: 'rgba(239, 83, 80, 0.35)', color: '#FCA5A5' }}
            onClick={() => {
              logout();
              navigate('/kitchen');
            }}
          >
            <LogOut size={14} />
            <span className="d-none d-sm-inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main KDS Workspace */}
      <div className="container-fluid p-3 p-md-4 flex-grow-1">
        {/* Compact Kitchen KPI Strip */}
        <div className="row g-2.5 mb-3">
          <div className="col-6 col-md-4 col-xl-2">
            <KdsStatWidget
              label="Active Orders"
              value={activeTotal}
              total={totalDay}
              icon={UtensilsCrossed}
              color="#35C6E8"
              active={viewMode === 'grid' && filter === 'active'}
              onClick={() => { setViewMode('grid'); setFilter('active'); }}
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <KdsStatWidget
              label="New Orders"
              value={newOrdersList.length}
              total={totalDay}
              icon={BellRing}
              color="#FF6B35"
              active={viewMode === 'grid' && filter === 'new'}
              onClick={() => { setViewMode('grid'); setFilter('new'); }}
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <KdsStatWidget
              label="Preparing"
              value={preparingList.length}
              total={totalDay}
              icon={Flame}
              color="#F5A623"
              active={viewMode === 'grid' && filter === 'preparing'}
              onClick={() => { setViewMode('grid'); setFilter('preparing'); }}
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <KdsStatWidget
              label="Ready"
              value={readyList.length}
              total={totalDay}
              icon={Clock}
              color="#20C997"
              active={viewMode === 'grid' && filter === 'ready'}
              onClick={() => { setViewMode('grid'); setFilter('ready'); }}
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <KdsStatWidget
              label="Completed"
              value={completedList.length}
              total={totalDay}
              icon={CheckCircle2}
              color="#35B86B"
              active={viewMode === 'grid' && filter === 'completed'}
              onClick={() => { setViewMode('grid'); setFilter('completed'); }}
            />
          </div>
          <div className="col-6 col-md-4 col-xl-2">
            <KdsStatWidget
              label="Delayed (≥20m)"
              value={delayedList.length}
              total={activeTotal}
              icon={AlertTriangle}
              color="#EF5350"
              active={viewMode === 'grid' && filter === 'delayed'}
              onClick={() => { setViewMode('grid'); setFilter('delayed'); }}
            />
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="row g-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="col-md-6 col-xl-3">
                <div className="rounded-4" style={{ background: '#1B222B', border: '1px solid rgba(245,247,250,0.08)', height: 340 }} />
              </div>
            ))}
          </div>
        ) : viewMode === 'kanban' ? (
          /* Kanban 4-Column Kitchen Workflow */
          <div className="kds-kanban-grid">
            {kanbanColumns.map((col) => {
              const ColIcon = col.icon;
              return (
                <section key={col.key} className="kds-column" style={{ borderTop: `3px solid ${col.color}` }}>
                  <div className="kds-column-head">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="rounded-2 d-inline-flex align-items-center justify-content-center"
                        style={{ width: 28, height: 28, background: `${col.color}22`, color: col.color }}
                      >
                        <ColIcon size={15} />
                      </span>
                      <span className="fw-bold font-display text-uppercase" style={{ fontSize: '0.84rem', letterSpacing: '0.05em' }}>
                        {col.title}
                      </span>
                    </div>
                    <span
                      className="badge rounded-pill font-mono fw-bold px-2.5 py-1"
                      style={{ background: `${col.color}26`, color: col.color, fontSize: '0.78rem' }}
                    >
                      {col.items.length}
                    </span>
                  </div>

                  <div className="kds-column-body">
                    {col.items.length === 0 ? (
                      <div className="text-center py-5 small" style={{ color: '#9AA4B2' }}>
                        <ColIcon size={26} className="mb-2 opacity-50" />
                        <div>{col.emptyText}</div>
                      </div>
                    ) : (
                      <AnimatePresence>
                        {col.items.map((order) => (
                          <KdsOrderCard
                            key={order.id}
                            order={order}
                            nowMs={nowMs}
                            busyId={busyId}
                            onUpdateStatus={updateOrderStatus}
                            onToggleItem={toggleItemReady}
                            onViewDetails={(o) => setSelectedOrderId(o.id)}
                          />
                        ))}
                      </AnimatePresence>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          /* Focus Queue Grid View */
          <>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              {[
                ['active', `Active Queue (${activeTotal})`],
                ['new', `New (${newOrdersList.length})`],
                ['preparing', `Preparing (${preparingList.length})`],
                ['ready', `Ready (${readyList.length})`],
                ['completed', `Completed (${completedList.length})`],
                ['delayed', `Delayed (${delayedList.length})`],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`kds-ctrl-btn rounded-pill ${filter === key ? 'active' : ''}`}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {visibleGridOrders.length === 0 ? (
              <div className="text-center py-5 my-5" style={{ color: '#9AA4B2' }}>
                <UtensilsCrossed size={48} className="mb-3 opacity-50" />
                <h4 className="font-display fw-bold text-light">No orders in this queue</h4>
                <p className="small">New POS orders will appear here automatically.</p>
              </div>
            ) : (
              <div className="row g-3">
                <AnimatePresence>
                  {visibleGridOrders.map((order) => (
                    <div key={order.id} className="col-md-6 col-lg-4 col-xl-3">
                      <KdsOrderCard
                        order={order}
                        nowMs={nowMs}
                        busyId={busyId}
                        onUpdateStatus={updateOrderStatus}
                        onToggleItem={toggleItemReady}
                        onViewDetails={(o) => setSelectedOrderId(o.id)}
                      />
                    </div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>

      {/* Order Details Modal */}
      <KdsOrderDetailsModal
        order={selectedOrder}
        nowMs={nowMs}
        onClose={() => setSelectedOrderId(null)}
        onToggleItem={toggleItemReady}
        onUpdateStatus={updateOrderStatus}
      />
    </div>
  );
}
