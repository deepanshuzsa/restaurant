import { useEffect, useState } from 'react';
import { Edit2, KeyRound, Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime, getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export default function UsersPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pwdModal, setPwdModal] = useState(null);
  const [newPwd, setNewPwd] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', status: 'active', role_id: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([api.get('/admin/users'), api.get('/admin/roles')]);
      setUsers(uRes.data.data || []);
      setRoles((rRes.data.roles || []).filter((r) => !['customer', 'delivery_partner'].includes(r.slug)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

  const handleDeactivate = async (u) => {
    if (!window.confirm(`Deactivate user ${u.name}?`)) return;
    try {
      await api.delete(`/admin/users/${u.id}`);
      addToast('User deactivated');
      loadData();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const columns = [
    { header: 'Name', accessor: 'name', sortable: true, render: (r) => <span className="fw-semibold">{r.name}</span> },
    { header: 'Email', accessor: 'email', sortable: true },
    { header: 'Phone', accessor: 'phone', render: (r) => r.phone || '—' },
    {
      header: 'Role',
      accessor: (r) => r.roles?.[0]?.name || '—',
      render: (r) => <span className="erp-badge badge-gold">{r.roles?.[0]?.name || 'Unassigned'}</span>,
    },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Last Login', accessor: 'last_login_at', render: (r) => formatDateTime(r.last_login_at) },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(r)} title="Edit">
            <Edit2 size={14} />
          </button>
          <button type="button" className="btn btn-sm btn-outline-warning" onClick={() => setPwdModal(r)} title="Reset Password">
            <KeyRound size={14} />
          </button>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDeactivate(r)} title="Deactivate">
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <PageHeader
        title="User Management"
        subtitle="Manage internal restaurant staff accounts, roles, and access status."
        breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Users' }]}
        actions={
          <button type="button" className="btn btn-erp-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <Plus size={16} /> Add Staff User
          </button>
        }
      />

      <DataTable columns={columns} data={users} loading={loading} searchPlaceholder="Search by name, email, or phone..." />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit User' : 'Create User'}>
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
          <div className="row g-2 mb-3">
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
                <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
              </div>
            )}
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-erp-primary">{editing ? 'Update User' : 'Create User'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(pwdModal)} onClose={() => setPwdModal(null)} title={`Reset Password: ${pwdModal?.name}`}>
        <form onSubmit={handleResetPwd}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">New Password (min 8 chars)</label>
            <input type="password" className="form-control" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required minLength={8} />
          </div>
          <button type="submit" className="btn btn-erp-primary">Reset Password</button>
        </form>
      </Modal>
    </SuperAdminLayout>
  );
}
