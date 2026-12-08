import { useCallback, useEffect, useState } from 'react';
import { Bell, BellRing, Globe, Megaphone, Send, Shield, Trash2, User, Users } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { MotionPage } from '../../components/common/MotionPrimitives';

const TARGET_TYPES = [
  { key: 'all', label: 'All Staff', icon: Globe },
  { key: 'role', label: 'Panel / Role', icon: Shield },
  { key: 'user', label: 'Specific User', icon: User },
];

const ROLE_OPTIONS = [
  { slug: 'pos_cashier', label: 'POS Cashiers' },
  { slug: 'kitchen_chef', label: 'Kitchen Chefs (KDS)' },
  { slug: 'restaurant_manager', label: 'Manager Team' },
  { slug: 'super_admin', label: 'Admin Panel' },
];

const TYPE_OPTIONS = [
  { key: 'announcement', label: 'Announcement', badge: 'badge-gold' },
  { key: 'info', label: 'Info', badge: 'badge-info' },
  { key: 'success', label: 'Success', badge: 'badge-success' },
  { key: 'warning', label: 'Warning', badge: 'badge-warning' },
  { key: 'urgent', label: 'Urgent', badge: 'badge-danger' },
];

export default function ManagerNotificationsPage() {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, broadcasts: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [form, setForm] = useState({
    target_type: 'all',
    role_slug: 'pos_cashier',
    user_id: '',
    type: 'announcement',
    title: '',
    message: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/manager/notifications');
      setNotifications(data.notifications || []);
      setStats(data.stats || { total: 0, unread: 0, broadcasts: 0 });
      const staffList = data.staff_users || [];
      setUsers(staffList);
      setForm((prev) => ({
        ...prev,
        user_id: prev.user_id || (staffList[0]?.id ? String(staffList[0].id) : ''),
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const payload = {
        target_type: form.target_type,
        type: form.type,
        title: form.title.trim(),
        message: form.message.trim(),
      };
      if (form.target_type === 'role') payload.role_slug = form.role_slug;
      if (form.target_type === 'user') payload.user_id = Number(form.user_id);

      await api.post('/manager/notifications', payload);
      addToast('Notification dispatched successfully');
      setForm((prev) => ({ ...prev, title: '', message: '' }));
      loadData();
    } catch (err) {
      addToast(getApiError(err), 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await api.delete(`/manager/notifications/${confirmDelete.id}`);
      addToast('Notification removed');
      setConfirmDelete(null);
      loadData();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const getTargetLabel = (r) => {
    if (r.user_id) return `User: ${r.user?.name || `#${r.user_id}`}`;
    if (r.role_slug) {
      const found = ROLE_OPTIONS.find((ro) => ro.slug === r.role_slug);
      return found ? found.label : r.role_slug;
    }
    return 'All Staff (Broadcast)';
  };

  const getTypeBadge = (type) => {
    const opt = TYPE_OPTIONS.find((t) => t.key === type) || TYPE_OPTIONS[0];
    return <span className={`erp-badge ${opt.badge} text-capitalize`}>{opt.label}</span>;
  };

  const columns = [
    {
      header: 'Notification',
      accessor: 'title',
      sortable: true,
      render: (r) => (
        <div style={{ maxWidth: 320 }}>
          <div className="fw-semibold">{r.title}</div>
          <div className="small text-truncate" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
            {r.message}
          </div>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: 'type',
      render: (r) => getTypeBadge(r.type),
    },
    {
      header: 'Target Audience',
      accessor: (r) => getTargetLabel(r),
      render: (r) => (
        <span className="erp-badge badge-gold d-inline-flex align-items-center gap-1">
          {r.user_id ? <User size={12} /> : r.role_slug ? <Users size={12} /> : <Globe size={12} />}
          {getTargetLabel(r)}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'is_read',
      render: (r) => (
        <span className={`erp-badge ${r.is_read ? 'badge-success' : 'badge-warning'}`}>
          {r.is_read ? 'Read' : 'Unread'}
        </span>
      ),
    },
    {
      header: 'Dispatched',
      accessor: 'created_at',
      sortable: true,
      render: (r) => <span className="small font-mono text-muted">{formatDateTime(r.created_at)}</span>,
    },
    {
      header: 'Action',
      render: (r) => (
        <button
          type="button"
          className="btn btn-sm btn-erp-ghost px-2 text-danger"
          onClick={() => setConfirmDelete(r)}
          title="Delete notification"
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <ManagerLayout>
      <MotionPage>
        <PageHeader
          title="Staff Notifications"
          subtitle="Send announcements, shift updates, and urgent operational alerts to POS, Kitchen, or staff."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Notifications' }]}
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <StatCard variant="compact" loading={loading} title="Total Dispatched" value={stats.total} icon={Bell} subtitle="All notifications" />
          </div>
          <div className="col-md-4">
            <StatCard variant="compact" loading={loading} title="Pending Unread" value={stats.unread} icon={BellRing} accentColor="#E6A23C" subtitle="Awaiting read" />
          </div>
          <div className="col-md-4">
            <StatCard variant="compact" loading={loading} title="Global Broadcasts" value={stats.broadcasts} icon={Megaphone} accentColor="#087F5B" subtitle="Sent to all staff" />
          </div>
        </div>

        <div className="row g-3">
          <div className="col-xl-5">
            <div className="erp-card p-3 p-md-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
                <Send size={17} style={{ color: 'var(--panel-accent)' }} />
                <h6 className="fw-bold font-display mb-0">Compose Staff Notification</h6>
              </div>

              <form onSubmit={handleSend}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Target Audience</label>
                  <div className="d-flex flex-wrap gap-1.5">
                    {TARGET_TYPES.map((t) => {
                      const TIcon = t.icon;
                      return (
                        <button
                          key={t.key}
                          type="button"
                          className={`erp-filter-pill d-inline-flex align-items-center gap-1.5 ${form.target_type === t.key ? 'active' : ''}`}
                          onClick={() => setForm({ ...form, target_type: t.key })}
                        >
                          <TIcon size={13} /> {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {form.target_type === 'role' && (
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Target Panel / Role</label>
                    <select
                      className="form-select"
                      value={form.role_slug}
                      onChange={(e) => setForm({ ...form, role_slug: e.target.value })}
                    >
                      {ROLE_OPTIONS.map((ro) => (
                        <option key={ro.slug} value={ro.slug}>
                          {ro.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {form.target_type === 'user' && (
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Staff Member</label>
                    <select
                      className="form-select"
                      value={form.user_id}
                      onChange={(e) => setForm({ ...form, user_id: e.target.value })}
                      required
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.roles?.[0]?.name || u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Priority / Type</label>
                  <select
                    className="form-select"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    {TYPE_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Today's Special Sold Out"
                    maxLength={150}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Message</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Write message for staff..."
                    maxLength={1000}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="btn btn-erp-primary w-100 d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <Send size={15} /> {sending ? 'Sending...' : 'Send Notification'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-xl-7">
            <DataTable
              columns={columns}
              data={notifications}
              loading={loading}
              searchPlaceholder="Search notifications..."
              pageSize={8}
            />
          </div>
        </div>

        <ConfirmDialog
          open={Boolean(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
          onConfirm={handleDelete}
          title="Delete Notification"
          message={`Remove "${confirmDelete?.title}" from notification history?`}
          confirmLabel="Delete"
          variant="danger"
        />
      </MotionPage>
    </ManagerLayout>
  );
}
