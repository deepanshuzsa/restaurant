const STATUS_MAP = {
  active: 'badge-success',
  completed: 'badge-success',
  paid: 'badge-success',
  available: 'badge-success',
  present: 'badge-success',
  received: 'badge-success',
  ready: 'badge-success',
  veg: 'badge-success',
  vegan: 'badge-success',

  pending: 'badge-warning',
  partial: 'badge-warning',
  reserved: 'badge-warning',
  late: 'badge-warning',
  ordered: 'badge-warning',
  half_day: 'badge-warning',
  egg: 'badge-warning',

  preparing: 'badge-info',
  accepted: 'badge-info',
  confirmed: 'badge-info',
  seated: 'badge-info',
  on_leave: 'badge-info',

  occupied: 'badge-gold',
  high: 'badge-warning',
  urgent: 'badge-danger',

  cancelled: 'badge-danger',
  inactive: 'badge-danger',
  suspended: 'badge-danger',
  unpaid: 'badge-danger',
  absent: 'badge-danger',
  terminated: 'badge-danger',
  non_veg: 'badge-danger',
  maintenance: 'badge-slate',
  refunded: 'badge-slate',
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const cls = STATUS_MAP[key] || 'badge-slate';
  const text = label || String(status || '—').replace(/_/g, ' ');

  return (
    <span className={`erp-badge ${cls} text-capitalize`}>
      <span
        className="rounded-circle flex-shrink-0"
        style={{ width: 6, height: 6, backgroundColor: 'currentColor' }}
      />
      {text}
    </span>
  );
}
