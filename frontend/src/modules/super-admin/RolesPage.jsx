import { useEffect, useState } from 'react';
import { Plus, Shield, Check } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';

export default function RolesPage() {
  const { addToast } = useToast();
  const [roles, setRoles] = useState([]);
  const [permsByModule, setPermsByModule] = useState({});
  const [selectedRole, setSelectedRole] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '' });

  const loadRoles = async () => {
    const { data } = await api.get('/admin/roles');
    setRoles(data.roles || []);
    setPermsByModule(data.permissions_by_module || {});
    if (data.roles?.length && !selectedRole) {
      selectRole(data.roles[0]);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const selectRole = (role) => {
    setSelectedRole(role);
    setCheckedIds((role.permissions || []).map((p) => p.id));
  };

  const togglePerm = (id) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const savePermissions = async () => {
    try {
      await api.put(`/admin/roles/${selectedRole.id}`, {
        name: selectedRole.name,
        description: selectedRole.description,
        permission_ids: checkedIds,
      });
      addToast(`Permissions updated for ${selectedRole.name}`);
      loadRoles();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const createRole = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/roles', { ...newRole, permission_ids: [] });
      addToast('Role created');
      setCreateOpen(false);
      setNewRole({ name: '', description: '' });
      await loadRoles();
      selectRole(data.role);
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  return (
    <SuperAdminLayout>
      <PageHeader
        title="Roles & Permissions"
        subtitle="Configure role-based access control across all ERP modules."
        breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Roles' }]}
        actions={
          <button type="button" className="btn btn-erp-primary d-flex align-items-center gap-2" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> Create Role
          </button>
        }
      />

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="erp-card p-3">
            <h6 className="fw-bold font-display mb-3">System & Custom Roles</h6>
            <div className="d-flex flex-column gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRole(r)}
                  className={`text-start p-3 rounded-3 border transition-all ${
                    selectedRole?.id === r.id ? 'border-warning' : ''
                  }`}
                  style={{
                    background: selectedRole?.id === r.id ? 'var(--panel-accent-soft)' : 'transparent',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold d-flex align-items-center gap-2">
                      <Shield size={15} style={{ color: 'var(--panel-accent)' }} />
                      {r.name}
                    </span>
                    <span className="erp-badge badge-slate">{r.users_count} users</span>
                  </div>
                  <div className="small text-muted mt-1">{r.description || r.slug}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          {selectedRole && (
            <div className="erp-card p-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <div>
                  <h5 className="fw-bold mb-0 font-display">{selectedRole.name} Permissions</h5>
                  <div className="small text-muted">{checkedIds.length} permissions assigned</div>
                </div>
                <button type="button" className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1" onClick={savePermissions}>
                  <Check size={15} /> Save Permissions
                </button>
              </div>

              <div className="row g-3">
                {Object.entries(permsByModule).map(([mod, perms]) => (
                  <div key={mod} className="col-md-6">
                    <div className="p-3 rounded-3 border h-100" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="small fw-bold text-uppercase mb-2" style={{ color: 'var(--panel-accent)' }}>
                        {mod}
                      </div>
                      {perms.map((p) => (
                        <label key={p.id} className="d-flex align-items-center gap-2 small py-1" style={{ cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            className="form-check-input mt-0"
                            checked={checkedIds.includes(p.id)}
                            onChange={() => togglePerm(p.id)}
                          />
                          <span>{p.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Custom Role">
        <form onSubmit={createRole}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Role Name</label>
            <input className="form-control" value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Description</label>
            <input className="form-control" value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-erp-primary">Create Role</button>
        </form>
      </Modal>
    </SuperAdminLayout>
  );
}
