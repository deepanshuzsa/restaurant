import { useCallback, useEffect, useState } from 'react';
import { Edit2, KeyRound, Plus, ShieldCheck, Trash2, UserCheck, Users } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime, getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import StatusBadge from '../../components/common/StatusBadge';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Sa3DStatCard,
  SaConfirmDialog,
  SaDataTable,
  SaModal,
  SaPageHeader,
} from './components/SaWidgets';

export default function UsersPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pwdModal, setPwdModal] = useState(null);
  const [newPwd, setNewPwd] = useState('');
  const [editing, setEditing] = useState(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', status: 'active', role_id: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([api.get('/admin/users'), api.get('/admin/roles')]);
      setUsers(uRes.data.data || []);
      setRoles((rRes.data.roles || []).filter((r) => !['customer', 'delivery_partner'].includes(r.slug)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', phone: '', password: '', status: 'active', role_id: roles[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      password: '',
      status: u.status,
      role_id: u.roles?.[0]?.id || roles[0]?.id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/users/${editing.id}`, form);
        addToast('User updated');
      } else {
        await api.post('/admin/users', form);
        addToast('User created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const handleResetPwd = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/users/${pwdModal.id}/reset-password`, { password: newPwd });
      addToast('Password reset successfully');
      setPwdModal(null);
      setNewPwd('');
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const handleDeactivate = async () => {
    if (!confirmDeactivate) return;
    try {
      await api.delete(`/admin/users/${confirmDeactivate.id}`);
      addToast('User deactivated');
      setConfirmDeactivate(null);
      loadData();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && String(u.roles?.[0]?.id) !== roleFilter) return false;
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;
    return true;
  });

  const activeCount = users.filter((u) => u.status === 'active').length;
  const activePct = users.length > 0 ? (activeCount / users.length) * 100 : 0;

  const columns = [
    {
      header: 'Staff Member',
      accessor: 'name',
      sortable: true,
      render: (r) => (
        <div className="d-flex align-items-center gap-2.5">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
            style={{
              width: 38,
              height: 38,
              background: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)',
              color: '#FFFFFF',
              fontSize: '0.86rem',
            }}
          >
            {r.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <div className="fw-semibold">{r.name}</div>
            <div className="small" style={{ color: 'var(--sa-text-muted)', fontSize: '0.75rem' }}>{r.email}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (r) => <span className="font-mono small">{r.phone || '—'}</span>,
    },
    {
      header: 'Assigned Role',
      accessor: (r) => r.roles?.[0]?.name || '—',
      render: (r) => <span className="sa-badge sa-badge-violet">{r.roles?.[0]?.name || 'Unassigned'}</span>,
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      header: 'Last Login',
      accessor: 'last_login_at',
      render: (r) => <span className="small" style={{ color: 'var(--sa-text-muted)' }}>{formatDateTime(r.last_login_at)}</span>,
    },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1.5">
          <button
            type="button"
            className="sa-icon-btn"
            style={{ width: 32, height: 32 }}
            onClick={() => openEdit(r)}
            title="Edit User"
          >
            <Edit2 size={14} />
          </button>
          <button
            type="button"
            className="sa-icon-btn"
            style={{ width: 32, height: 32, color: '#D97706' }}
            onClick={() => setPwdModal(r)}
            title="Reset Password"
          >
            <KeyRound size={14} />
          </button>
          <button
            type="button"
            className="sa-icon-btn"
            style={{ width: 32, height: 32, color: '#DC2626' }}
            onClick={() => setConfirmDeactivate(r)}
            title="Deactivate"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <MotionPage>
        <SaPageHeader
          title="User Management"
          subtitle="Manage internal restaurant staff accounts, role assignments, and access status."
          breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Users' }]}
          actions={
            <button type="button" className="btn sa-btn-primary d-inline-flex align-items-center gap-2" onClick={openCreate}>
              <Plus size={16} /> Add Staff User
            </button>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="indigo"
              title="Total Staff Accounts"
              numericValue={users.length}
              icon={Users}
              subtitle="Registered internal operators"
            />
          </div>
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="emerald"
              title="Active Users"
              numericValue={activeCount}
              icon={UserCheck}
              trend={activePct}
              trendLabel="active directory rate"
            />
          </div>
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="royal"
              title="Configured Roles"
              numericValue={roles.length}
              icon={ShieldCheck}
              subtitle="RBAC security profiles"
            />
          </div>
        </div>

        <SaDataTable
          columns={columns}
          data={filteredUsers}
          loading={loading}
          searchPlaceholder="Search by name, email, or phone..."
          filters={
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <div className="d-flex align-items-center gap-1 flex-wrap">
                {['all', 'active', 'inactive', 'suspended'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`sa-filter-pill text-capitalize ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <select
                className="form-select form-select-sm"
                style={{ width: 185 }}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                {roles.map((r) => (
                  <option key={r.id} value={String(r.id)}>{r.name}</option>
                ))}
              </select>
            </div>
          }
        />

        <SaModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? 'Edit Staff User' : 'Create Staff User'}
          subtitle={editing ? `Updating account for ${editing.name}` : 'Provision a new internal ERP operator'}
        >
          <form onSubmit={handleSave}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Full Name</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email</label>
              <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Role</label>
                <select className="form-select" value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })} required>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="row g-2 mb-4">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Status</label>
                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              {!editing && (
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Initial Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={8}
                  />
                </div>
              )}
            </div>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn sa-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn sa-btn-primary">{editing ? 'Update User' : 'Create User'}</button>
            </div>
          </form>
        </SaModal>

        <SaModal
          open={Boolean(pwdModal)}
          onClose={() => setPwdModal(null)}
          title={`Reset Password`}
          subtitle={`Set a new credential for ${pwdModal?.name || ''}`}
          size="sm"
        >
          <form onSubmit={handleResetPwd}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">New Password (min 8 chars)</label>
              <input
                type="password"
                className="form-control"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                required
                minLength={8}
              />
            </div>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn sa-btn-ghost" onClick={() => setPwdModal(null)}>Cancel</button>
              <button type="submit" className="btn sa-btn-primary">Reset Password</button>
            </div>
          </form>
        </SaModal>

        <SaConfirmDialog
          open={Boolean(confirmDeactivate)}
          onClose={() => setConfirmDeactivate(null)}
          onConfirm={handleDeactivate}
          title="Deactivate Staff Account"
          message={`Are you sure you want to deactivate ${confirmDeactivate?.name}? They will lose access to all ERP panels immediately.`}
          confirmLabel="Deactivate User"
          variant="danger"
        />
      </MotionPage>
    </SuperAdminLayout>
  );
}
