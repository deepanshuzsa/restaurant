import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Eye,
  Flame,
  Hash,
  MessageSquareWarning,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { formatDateTime } from '../../../utils/format';

export const KDS_STATUS_META = {
  pending: {
    label: 'New Order',
    color: '#FF6B35',
    headerBg: 'linear-gradient(135deg, rgba(255, 107, 53, 0.28) 0%, rgba(255, 122, 26, 0.12) 100%)',
    badgeBg: 'rgba(255, 107, 53, 0.22)',
  },
  accepted: {
    label: 'Accepted',
    color: '#35C6E8',
    headerBg: 'linear-gradient(135deg, rgba(53, 198, 232, 0.24) 0%, rgba(53, 198, 232, 0.08) 100%)',
    badgeBg: 'rgba(53, 198, 232, 0.2)',
  },
  preparing: {
    label: 'Preparing',
    color: '#F5A623',
    headerBg: 'linear-gradient(135deg, rgba(245, 166, 35, 0.28) 0%, rgba(255, 209, 102, 0.1) 100%)',
    badgeBg: 'rgba(245, 166, 35, 0.22)',
  },
  ready: {
    label: 'Ready',
    color: '#20C997',
    headerBg: 'linear-gradient(135deg, rgba(32, 201, 151, 0.28) 0%, rgba(32, 201, 151, 0.1) 100%)',
    badgeBg: 'rgba(32, 201, 151, 0.22)',
  },
  completed: {
    label: 'Completed',
    color: '#35B86B',
    headerBg: 'linear-gradient(135deg, rgba(53, 184, 107, 0.24) 0%, rgba(53, 184, 107, 0.08) 100%)',
    badgeBg: 'rgba(53, 184, 107, 0.2)',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#EF5350',
    headerBg: 'linear-gradient(135deg, rgba(239, 83, 80, 0.24) 0%, rgba(239, 83, 80, 0.08) 100%)',
    badgeBg: 'rgba(239, 83, 80, 0.2)',
  },
};

export function KdsAnimatedNumber({ value, duration = 500 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(target * eased));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return <span>{display}</span>;
}

export function KdsStatWidget({ label, value, total = 0, icon: Icon, color = '#FF7A1A', onClick, active = false }) {
  const pct = total > 0 ? Math.min(100, Math.round((Number(value || 0) / total) * 100)) : 0;

  return (
    <div
      role={onClick ? 'button' : undefined}
      onClick={onClick}
      className="kds-kpi-card h-100 d-flex flex-column justify-content-between"
      style={{
        '--kpi-accent': color,
        '--kpi-glow': `${color}55`,
        borderColor: active ? color : undefined,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
        <span className="text-uppercase fw-bold" style={{ fontSize: '0.67rem', letterSpacing: '0.07em', color: '#9AA4B2' }}>
          {label}
        </span>
        {Icon && (
          <div
            className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 28, height: 28, background: `${color}22`, color }}
          >
            <Icon size={15} />
          </div>
        )}
      </div>

      <div className="d-flex align-items-baseline justify-content-between gap-2">
        <div className="fw-bold font-display" style={{ fontSize: '1.55rem', lineHeight: 1.1, color: '#F5F7FA' }}>
          <KdsAnimatedNumber value={value} />
        </div>
        {total > 0 && (
          <span className="font-mono" style={{ fontSize: '0.7rem', color }}>
            {pct}%
          </span>
        )}
      </div>

      <div className="mt-2 rounded-pill overflow-hidden" style={{ height: 4, background: 'rgba(245, 247, 250, 0.08)' }}>
        <div
          className="h-100 rounded-pill"
          style={{
            width: `${total > 0 ? pct : value > 0 ? 100 : 0}%`,
            background: color,
            transition: 'width 450ms ease',
          }}
        />
      </div>
    </div>
  );
}

export function getElapsedInfo(createdAt, nowMs) {
  if (!createdAt) return { mins: 0, delayed: false, warning: false, color: '#20C997', bg: 'rgba(32, 201, 151, 0.18)' };
  const mins = Math.max(0, Math.floor((nowMs - new Date(createdAt).getTime()) / 60000));
  if (mins >= 20) {
    return { mins, delayed: true, warning: false, color: '#EF5350', bg: 'rgba(239, 83, 80, 0.22)' };
  }
  if (mins >= 10) {
    return { mins, delayed: false, warning: true, color: '#FFB020', bg: 'rgba(255, 176, 32, 0.22)' };
  }
  return { mins, delayed: false, warning: false, color: '#20C997', bg: 'rgba(32, 201, 151, 0.18)' };
}

export function KdsOrderCard({
  order,
  nowMs,
  onUpdateStatus,
  onToggleItem,
  onViewDetails,
  busyId,
}) {
  const reduce = useReducedMotion();
  const meta = KDS_STATUS_META[order.status] || KDS_STATUS_META.preparing;
  const sla = getElapsedInfo(order.created_at, nowMs);
  const isActive = !['completed', 'cancelled'].includes(order.status);
  const isDelayed = isActive && sla.delayed;

  const totalItems = order.items?.length || 0;
  const readyItems = (order.items || []).filter((i) => i.kitchen_status === 'ready').length;
  const pct = totalItems > 0 ? Math.round((readyItems / totalItems) * 100) : 0;
  const isBusy = busyId === order.id;

  return (
    <motion.div
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="kds-ticket-wrap"
    >
      <div
        className={`kds-ticket-card ${isDelayed ? 'delayed' : ''}`}
        style={{ '--ticket-accent': meta.color }}
      >
        {/* Colored Status Header */}
        <div
          className="kds-ticket-header"
          style={{ background: meta.headerBg, borderBottom: `2px solid ${meta.color}` }}
        >
          <div>
            <div className="d-flex align-items-center gap-2">
              <span className="fs-5 fw-bold font-mono" style={{ color: '#F5F7FA', letterSpacing: '-0.02em' }}>
                {order.order_number}
              </span>
              {order.priority && order.priority !== 'normal' && (
                <span
                  className="badge text-uppercase fw-bold"
                  style={{
                    background: order.priority === 'urgent' ? '#EF5350' : '#FF7A1A',
                    color: '#FFFFFF',
                    fontSize: '0.65rem',
                  }}
                >
                  {order.priority}
                </span>
              )}
            </div>
            <div className="d-flex align-items-center gap-2 mt-0.5" style={{ fontSize: '0.73rem', color: '#CBD5E1' }}>
              <span className="d-inline-flex align-items-center gap-1">
                <Clock size={11} /> {formatDateTime(order.created_at)}
              </span>
            </div>
          </div>

          <div className="text-end">
            <span
              className="d-inline-flex align-items-center gap-1 px-2 py-0.5 rounded-pill fw-bold text-uppercase"
              style={{ background: meta.badgeBg, color: meta.color, fontSize: '0.68rem', border: `1px solid ${meta.color}55` }}
            >
              {meta.label}
            </span>
            {isActive && (
              <div className="mt-1">
                <span
                  className="d-inline-flex align-items-center gap-1 px-2 py-0.5 rounded-pill font-mono fw-bold"
                  style={{ background: sla.bg, color: sla.color, fontSize: '0.7rem' }}
                >
                  {isDelayed && <AlertTriangle size={11} />}
                  {sla.mins}m {isDelayed ? 'DELAYED' : ''}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Delayed Alert Strip */}
        {isDelayed && (
          <div
            className="px-3 py-1.5 d-flex align-items-center gap-2 small fw-semibold"
            style={{ background: 'rgba(255, 176, 32, 0.16)', color: '#FFD166', fontSize: '0.74rem' }}
          >
            <AlertTriangle size={13} /> Order waiting {sla.mins} min — prioritize station prep
          </div>
        )}

        {/* Body */}
        <div className="p-3">
          {/* Metadata pills */}
          <div className="d-flex flex-wrap align-items-center gap-1.5 mb-2.5">
            <span
              className="badge text-uppercase px-2 py-1"
              style={{ background: 'rgba(245, 247, 250, 0.08)', color: '#F5F7FA', border: '1px solid rgba(245,247,250,0.14)', fontSize: '0.7rem' }}
            >
              {order.order_type?.replace('_', ' ')}
              {order.table ? ` • T-${order.table.table_number}` : ''}
            </span>
            {order.customer_name && (
              <span
                className="badge d-inline-flex align-items-center gap-1 px-2 py-1"
                style={{ background: 'rgba(53, 198, 232, 0.14)', color: '#35C6E8', fontSize: '0.7rem' }}
              >
                <User size={11} /> {order.customer_name}
              </span>
            )}
            {order.chef?.name && (
              <span
                className="badge d-inline-flex align-items-center gap-1 px-2 py-1"
                style={{ background: 'rgba(255, 209, 102, 0.14)', color: '#FFD166', fontSize: '0.7rem' }}
              >
                <ChefHat size={11} /> {order.chef.name}
              </span>
            )}
          </div>

          {/* Prep Progress */}
          {totalItems > 0 && (
            <div className="mb-2.5">
              <div className="d-flex justify-content-between mb-1" style={{ fontSize: '0.71rem', color: '#9AA4B2' }}>
                <span>Station Progress</span>
                <span className="font-mono fw-bold" style={{ color: pct === 100 ? '#20C997' : '#FFD166' }}>
                  {readyItems}/{totalItems} items
                </span>
              </div>
              <div className="rounded-pill overflow-hidden" style={{ height: 5, background: 'rgba(245, 247, 250, 0.08)' }}>
                <div
                  className="h-100 rounded-pill"
                  style={{
                    width: `${pct}%`,
                    background: pct === 100 ? '#20C997' : 'linear-gradient(90deg, #FF7A1A 0%, #FFD166 100%)',
                    transition: 'width 350ms ease',
                  }}
                />
              </div>
            </div>
          )}

          {/* Order-level notes */}
          {order.notes && (
            <div className="kds-note-box mb-2.5 d-flex align-items-start gap-1.5">
              <MessageSquareWarning size={14} className="flex-shrink-0 mt-0.5" />
              <span>Order Note: {order.notes}</span>
            </div>
          )}

          {/* Items Checklist */}
          <div className="d-flex flex-column gap-1.5 mb-3">
            {(order.items || []).map((item) => {
              const isReady = item.kitchen_status === 'ready';
              return (
                <div
                  key={item.id}
                  onClick={() => onToggleItem(item)}
                  className={`kds-item-row d-flex justify-content-between align-items-start gap-2 ${isReady ? 'ready' : ''}`}
                >
                  <div className="min-w-0">
                    <div
                      className={`fw-semibold ${isReady ? 'text-decoration-line-through' : ''}`}
                      style={{ fontSize: '0.94rem', color: isReady ? '#20C997' : '#F5F7FA', lineHeight: 1.3 }}
                    >
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-2 font-mono fw-bold me-2 px-1.5"
                        style={{
                          background: isReady ? 'rgba(32, 201, 151, 0.2)' : 'rgba(255, 122, 26, 0.2)',
                          color: isReady ? '#20C997' : '#FFB020',
                          fontSize: '0.84rem',
                        }}
                      >
                        {item.quantity}×
                      </span>
                      {item.item_name}
                      {item.variation_name && (
                        <span className="ms-1 small" style={{ color: '#9AA4B2', fontWeight: 500 }}>
                          ({item.variation_name})
                        </span>
                      )}
                    </div>

                    {item.addons?.length > 0 && (
                      <div className="mt-1" style={{ fontSize: '0.75rem', color: '#35C6E8' }}>
                        + {item.addons.map((a) => a.addon_name).join(', ')}
                      </div>
                    )}

                    {item.notes && (
                      <div className="kds-note-box">
                        Note: {item.notes}
                      </div>
                    )}
                  </div>

                  <div className="flex-shrink-0 mt-0.5">
                    {isReady ? (
                      <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center"
                        style={{ width: 22, height: 22, background: '#20C997', color: '#091714' }}
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                    ) : (
                      <span
                        className="rounded-circle d-inline-block"
                        style={{ width: 20, height: 20, border: '2px solid rgba(245, 247, 250, 0.25)' }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Workflow Action Buttons */}
          <div className="d-flex gap-2">
            {order.status === 'pending' && (
              <>
                <button
                  type="button"
                  disabled={isBusy}
                  className="kds-action-btn kds-btn-accept flex-grow-1"
                  onClick={() => onUpdateStatus(order, 'accepted')}
                >
                  Accept
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  className="kds-action-btn kds-btn-prep flex-grow-1"
                  onClick={() => onUpdateStatus(order, 'preparing')}
                >
                  <Flame size={15} /> Start Prep
                </button>
              </>
            )}
            {order.status === 'accepted' && (
              <button
                type="button"
                disabled={isBusy}
                className="kds-action-btn kds-btn-prep flex-grow-1"
                onClick={() => onUpdateStatus(order, 'preparing')}
              >
                <Flame size={15} /> Start Preparing
              </button>
            )}
            {order.status === 'preparing' && (
              <button
                type="button"
                disabled={isBusy}
                className="kds-action-btn kds-btn-ready flex-grow-1"
                onClick={() => onUpdateStatus(order, 'ready')}
              >
                <Check size={15} /> Mark Ready
              </button>
            )}
            {order.status === 'ready' && (
              <button
                type="button"
                disabled={isBusy}
                className="kds-action-btn kds-btn-complete flex-grow-1"
                onClick={() => onUpdateStatus(order, 'completed')}
              >
                <CheckCircle2 size={15} /> Complete &amp; Serve
              </button>
            )}

            <button
              type="button"
              className="kds-action-btn kds-btn-details px-2.5"
              onClick={() => onViewDetails(order)}
              title="View Full Order Details"
            >
              <Eye size={15} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function KdsOrderDetailsModal({ order, onClose, onToggleItem, onUpdateStatus, nowMs }) {
  const reduce = useReducedMotion();
  if (!order) return null;

  const meta = KDS_STATUS_META[order.status] || KDS_STATUS_META.preparing;
  const sla = getElapsedInfo(order.created_at, nowMs);

  const timeline = [
    { label: 'Order Placed', time: order.created_at, color: '#FF6B35' },
    { label: 'Accepted by Kitchen', time: order.accepted_at, color: '#35C6E8' },
    { label: 'Marked Ready', time: order.ready_at, color: '#20C997' },
    { label: 'Completed & Served', time: order.completed_at, color: '#35B86B' },
  ].filter((t) => Boolean(t.time));

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
        style={{ background: 'rgba(10, 12, 16, 0.78)', backdropFilter: 'blur(8px)', zIndex: 1060 }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-100 overflow-hidden d-flex flex-column"
          style={{
            maxWidth: 680,
            maxHeight: '90vh',
            background: '#1B222B',
            border: `1px solid ${meta.color}66`,
            borderRadius: 20,
            color: '#F5F7FA',
            boxShadow: '0 26px 64px rgba(0, 0, 0, 0.7)',
          }}
          initial={reduce ? false : { opacity: 0, scale: 0.95, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div
            className="px-4 py-3 d-flex align-items-center justify-content-between"
            style={{ background: meta.headerBg, borderBottom: `2px solid ${meta.color}` }}
          >
            <div>
              <div className="d-flex align-items-center gap-2">
                <Hash size={18} style={{ color: meta.color }} />
                <h5 className="mb-0 fw-bold font-mono">{order.order_number}</h5>
                <span className="badge text-uppercase" style={{ background: meta.badgeBg, color: meta.color }}>
                  {meta.label}
                </span>
              </div>
              <div className="small mt-0.5" style={{ color: '#CBD5E1', fontSize: '0.78rem' }}>
                {order.order_type?.replace('_', ' ').toUpperCase()}
                {order.table ? ` • Table ${order.table.table_number}` : ''}
                {` • Elapsed ${sla.mins}m`}
              </div>
            </div>
            <button type="button" className="kds-ctrl-btn px-2" onClick={onClose} aria-label="Close">
              <X size={16} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 overflow-auto">
            {/* Customer / Chef Strip */}
            <div className="row g-2 mb-3">
              <div className="col-sm-6">
                <div className="p-2.5 rounded-3" style={{ background: '#252D37' }}>
                  <div style={{ fontSize: '0.7rem', color: '#9AA4B2' }}>Customer / Guest</div>
                  <div className="fw-semibold small mt-0.5">{order.customer_name || 'Walk-in Guest'}</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-2.5 rounded-3" style={{ background: '#252D37' }}>
                  <div style={{ fontSize: '0.7rem', color: '#9AA4B2' }}>Assigned Chef / Priority</div>
                  <div className="fw-semibold small mt-0.5 text-capitalize">
                    {order.chef?.name || 'Kitchen Line'} • {order.priority || 'normal'} priority
                  </div>
                </div>
              </div>
            </div>

            {order.notes && (
              <div className="kds-note-box mb-3">
                <strong>Order Instructions:</strong> {order.notes}
              </div>
            )}

            {/* Items */}
            <h6 className="fw-bold small text-uppercase mb-2 d-flex align-items-center gap-1.5" style={{ color: '#FFB020', letterSpacing: '0.06em' }}>
              <Utensils size={14} /> Ordered Items (Tap to toggle ready)
            </h6>
            <div className="d-flex flex-column gap-2 mb-4">
              {(order.items || []).map((item) => {
                const isReady = item.kitchen_status === 'ready';
                return (
                  <div
                    key={item.id}
                    onClick={() => onToggleItem(item)}
                    className={`kds-item-row d-flex justify-content-between align-items-start ${isReady ? 'ready' : ''}`}
                  >
                    <div>
                      <div className={`fw-semibold ${isReady ? 'text-decoration-line-through' : ''}`} style={{ color: isReady ? '#20C997' : '#F5F7FA' }}>
                        <span className="font-mono fw-bold me-2" style={{ color: '#FFB020' }}>{item.quantity}×</span>
                        {item.item_name}
                        {item.variation_name ? ` (${item.variation_name})` : ''}
                      </div>
                      {item.addons?.length > 0 && (
                        <div className="small mt-0.5" style={{ color: '#35C6E8' }}>
                          + {item.addons.map((a) => a.addon_name).join(', ')}
                        </div>
                      )}
                      {item.notes && <div className="kds-note-box">Note: {item.notes}</div>}
                    </div>
                    <span className="badge text-uppercase" style={{ background: isReady ? 'rgba(32,201,151,0.2)' : 'rgba(245,247,250,0.08)', color: isReady ? '#20C997' : '#9AA4B2' }}>
                      {isReady ? 'Ready' : item.kitchen_status || 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Order Timeline */}
            <h6 className="fw-bold small text-uppercase mb-2" style={{ color: '#9AA4B2', letterSpacing: '0.06em' }}>
              Order Timeline
            </h6>
            <div className="d-flex flex-column gap-2">
              {timeline.map((t) => (
                <div key={t.label} className="d-flex align-items-center justify-content-between small p-2 rounded-3" style={{ background: '#252D37' }}>
                  <span className="d-flex align-items-center gap-2">
                    <span className="rounded-circle" style={{ width: 8, height: 8, background: t.color }} />
                    <span className="fw-semibold">{t.label}</span>
                  </span>
                  <span className="font-mono" style={{ color: '#9AA4B2' }}>{formatDateTime(t.time)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="px-4 py-3 border-top d-flex justify-content-end gap-2" style={{ borderColor: 'rgba(245,247,250,0.1)', background: '#14181F' }}>
            {order.status === 'pending' && (
              <button type="button" className="kds-action-btn kds-btn-prep" onClick={() => { onUpdateStatus(order, 'preparing'); onClose(); }}>
                <Flame size={15} /> Start Preparing
              </button>
            )}
            {order.status === 'accepted' && (
              <button type="button" className="kds-action-btn kds-btn-prep" onClick={() => { onUpdateStatus(order, 'preparing'); onClose(); }}>
                <Flame size={15} /> Start Preparing
              </button>
            )}
            {order.status === 'preparing' && (
              <button type="button" className="kds-action-btn kds-btn-ready" onClick={() => { onUpdateStatus(order, 'ready'); onClose(); }}>
                <Check size={15} /> Mark Ready
              </button>
            )}
            {order.status === 'ready' && (
              <button type="button" className="kds-action-btn kds-btn-complete" onClick={() => { onUpdateStatus(order, 'completed'); onClose(); }}>
                <CheckCircle2 size={15} /> Complete &amp; Serve
              </button>
            )}
            <button type="button" className="kds-ctrl-btn" onClick={onClose}>Close</button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
