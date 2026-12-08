import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  Globe,
  Megaphone,
  Send,
  Shield,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime, getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Sa3DStatCard,
  SaConfirmDialog,
  SaDataTable,
  SaGlassCard,
  SaPageHeader,
} from './components/SaWidgets';

const TARGET_TYPES = [
  { key: 'all', label: 'All Staff', icon: Globe },
  { key: 'role', label: 'Panel / Role', icon: Shield },
  { key: 'user', label: 'Specific User', icon: User },
];

const ROLE_OPTIONS = [
  { slug: 'restaurant_manager', label: 'Manager Operations' },
  { slug: 'pos_cashier', label: 'POS Cashiers' },
  { slug: 'kitchen_chef', label: 'Kitchen Chefs (KDS)' },
  { slug: 'super_admin', label: 'Admin Team' },
];

const TYPE_OPTIONS = [
  { key: 'announcement', label: 'Announcement', badge: 'sa-badge-violet' },
  { key: 'info', label: 'Info', badge: 'sa-badge-cyan' },
  { key: 'success', label: 'Success', badge: 'sa-badge-emerald' },
  { key: 'warning', label: 'Warning', badge: 'sa-badge-gold' },
  { key: 'urgent', label: 'Urgent', badge: 'sa-badge-coral' },
];

export default function NotificationsPage() {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, broadcasts: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [form, setForm] = useState({
    target_type: 'all',
    role_slug: 'restaurant_manager',
    user_id: '',
    type: 'announcement',
    title: '',
    message: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [nRes, uRes] = await Promise.all([
        api.get('/admin/notifications'),
        api.get('/admin/users').catch(() => ({ data: { data: [] } })),
      ]);
      setNotifications(nRes.data.notifications || []);
      setStats(nRes.data.stats || { total: 0, unread: 0, broadcasts: 0 });
      const userList = uRes.data?.data || [];
      setUsers(userList);
      setForm((prev) => ({
        ...prev,
        user_id: prev.user_id || (userList[0]?.id ? String(userList[0].id) : ''),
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

      await api.post('/admin/notifications', payload);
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
      await api.delete(`/admin/notifications/${confirmDelete.id}`);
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
    return <span className={`sa-badge ${opt.badge} text-capitalize`}>{opt.label}</span>;
  };

  const columns = [
    {
      header: 'Notification',
      accessor: 'title',
      sortable: true,
      render: (r) => (
        <div style={{ maxWidth: 340 }}>
          <div className="fw-semibold">{r.title}</div>
          <div className="small text-truncate" style={{ color: 'var(--sa-text-muted)', fontSize: '0.77rem' }}>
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
        <span className="sa-badge sa-badge-cyan">
          {r.user_id ? <User size={12} /> : r.role_slug ? <Users size={12} /> : <Globe size={12} />}
          {getTargetLabel(r)}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'is_read',
      render: (r) => (
        <span className={`sa-badge ${r.is_read ? 'sa-badge-emerald' : 'sa-badge-gold'}`}>
          {r.is_read ? 'Read' : 'Unread'}
        </span>
      ),
    },
    {
      header: 'Dispatched',
      accessor: 'created_at',
      sortable: true,
      render: (r) => (
        <span className="small font-mono" style={{ color: 'var(--sa-text-muted)' }}>
          {formatDateTime(r.created_at)}
        </span>
      ),
    },
    {
      header: 'Action',
      render: (r) => (
        <button
          type="button"
          className="sa-icon-btn"
          style={{ width: 32, height: 32, color: '#DC2626' }}
          onClick={() => setConfirmDelete(r)}
          title="Delete notification"
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <MotionPage>
        <SaPageHeader
          title="Notification Center"
          subtitle="Broadcast announcements, operational alerts, and direct messages to any panel or staff member."
          breadcrumbs={[{ label: 'Admin Panel', to: '/admin/dashboard' }, { label: 'Notifications' }]}
        />

        {/* 3D KPI Row */}
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="indigo"
              title="Total Dispatched"
              numericValue={stats.total}
              icon={Bell}
              subtitle="All recorded notifications"
            />
          </div>
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="gold"
              title="Pending Unread"
              numericValue={stats.unread}
              icon={BellRing}
              subtitle="Awaiting recipient read"
            />
          </div>
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="emerald"
              title="Global Broadcasts"
              numericValue={stats.broadcasts}
              icon={Megaphone}
              subtitle="Sent to all panels"
            />
          </div>
        </div>

        <div className="row g-3">
          {/* Compose Notification Form */}
          <div className="col-xl-5">
            <SaGlassCard
              title="Compose Notification"
              subtitle="Delivered instantly to target panel notification bells"
              icon={Send}
              iconColor="#7357F6"
            >
              <form onSubmit={handleSend}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Target Audience</label>
                  <div className="d-flex flex-wrap gap-2">
                    {TARGET_TYPES.map((t) => {
                      const TIcon = t.icon;
                      const active = form.target_type === t.key;
                      return (
                        <button
                          key={t.key}
                          type="button"
                          className={`sa-filter-pill d-inline-flex align-items-center gap-1.5 ${active ? 'active' : ''}`}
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
                    <label className="form-label small fw-semibold">Select Target Panel / Role</label>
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
                    <label className="form-label small fw-semibold">Select Staff Member</label>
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
                  <label className="form-label small fw-semibold">Notification Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Weekend Rush Menu Update"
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
                    placeholder="Write clear instructions or announcement details..."
                    maxLength={1000}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                </div>

                {/* Live Preview */}
                {(form.title || form.message) && (
                  <div
                    className="p-3 rounded-4 mb-3 border"
                    style={{ background: 'var(--sa-surface-alt)', borderColor: 'var(--sa-border-subtle)' }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <span style={{ fontSize: '0.68rem', color: 'var(--sa-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                        Recipient Preview
                      </span>
                      {getTypeBadge(form.type)}
                    </div>
                    <div className="small fw-bold">{form.title || 'Notification Title'}</div>
                    <div className="small mt-0.5" style={{ color: 'var(--sa-text-secondary)' }}>
                      {form.message || 'Your notification message will appear here...'}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="btn sa-btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <Send size={15} /> {sending ? 'Dispatching...' : 'Send Notification'}
                </button>
              </form>
            </SaGlassCard>
          </div>

          {/* Dispatch History Table */}
          <div className="col-xl-7">
            <SaDataTable
              columns={columns}
              data={notifications}
              loading={loading}
              searchPlaceholder="Search sent notifications..."
              pageSize={8}
              emptyTitle="No notifications dispatched yet"
              emptySubtitle="Use the composer on the left to send your first alert."
            />
          </div>
        </div>

        <SaConfirmDialog
          open={Boolean(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
          onConfirm={handleDelete}
          title="Delete Notification"
          message={`Remove "${confirmDelete?.title}" from the notification history?`}
          confirmLabel="Delete"
          variant="danger"
        />
      </MotionPage>
    </SuperAdminLayout>
  );
}
