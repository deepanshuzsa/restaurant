import { useEffect, useState } from 'react';
import { Plus, Shield, Check, Search } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function RolesPage() {
  const { addToast } = useToast();
  const [roles, setRoles] = useState([]);
  const [permsByModule, setPermsByModule] = useState({});
  const [selectedRole, setSelectedRole] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '' });
  const [permSearch, setPermSearch] = useState('');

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

  const toggleModuleAll = (perms) => {
    const ids = perms.map((p) => p.id);
    const allSelected = ids.every((id) => checkedIds.includes(id));
    if (allSelected) {
      setCheckedIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setCheckedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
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
      <MotionPage>
        <PageHeader
          title="Roles & Permissions"
          subtitle="Configure granular role-based access control across all ERP modules."
          breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Roles' }]}
          actions={
            <button type="button" className="btn btn-erp-primary d-flex align-items-center gap-2" onClick={() => setCreateOpen(true)}>
              <Plus size={16} /> Create Role
            </button>
          }
        />

        <div className="row g-3">
          <div className="col-lg-4">
            <div className="erp-card p-3 p-md-4">
              <h6 className="fw-bold font-display mb-3">System &amp; Custom Roles</h6>
              <div className="d-flex flex-column gap-2">
                {roles.map((r) => {
                  const active = selectedRole?.id === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => selectRole(r)}
                      className="text-start p-3 rounded-3 border"
                      style={{
                        background: active ? 'var(--panel-accent-soft)' : 'var(--bg-surface-alt)',
                        borderColor: active ? 'var(--panel-accent)' : 'var(--border-color)',
                        color: 'var(--text-primary)',
                        transition: 'all 160ms ease',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold d-flex align-items-center gap-2">
                          <Shield size={15} style={{ color: 'var(--panel-accent)' }} />
                          {r.name}
                        </span>
                        <span className="erp-badge badge-gold">{r.users_count} users</span>
                      </div>
                      <div className="small mt-1" style={{ color: 'var(--text-muted)' }}>{r.description || r.slug}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            {selectedRole && (
              <div className="erp-card p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                  <div>
                    <h5 className="fw-bold mb-0 font-display">{selectedRole.name} Permissions</h5>
                    <div className="small" style={{ color: 'var(--text-muted)' }}>
                      {checkedIds.length} permissions assigned to this role
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <div className="position-relative" style={{ width: 200 }}>
                      <Search size={13} className="position-absolute top-50 translate-middle-y" style={{ left: 10, color: 'var(--text-muted)' }} />
                      <input
                        type="text"
                        className="form-control form-control-sm ps-4"
                        placeholder="Filter permissions..."
                        value={permSearch}
                        onChange={(e) => setPermSearch(e.target.value)}
                      />
                    </div>
                    <button type="button" className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1.5" onClick={savePermissions}>
                      <Check size={15} /> Save Permissions
                    </button>
                  </div>
                </div>

                <div className="row g-3">
                  {Object.entries(permsByModule).map(([mod, perms]) => {
                    const q = permSearch.trim().toLowerCase();
                    const visiblePerms = q ? perms.filter((p) => p.name.toLowerCase().includes(q) || mod.toLowerCase().includes(q)) : perms;
                    if (visiblePerms.length === 0) return null;
                    const allModChecked = perms.every((p) => checkedIds.includes(p.id));
                    return (
                      <div key={mod} className="col-md-6">
                        <div
                          className="p-3 rounded-3 border h-100"
                          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface-alt)' }}
                        >
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="small fw-bold text-uppercase" style={{ color: 'var(--panel-accent)', letterSpacing: '0.06em', fontSize: '0.72rem' }}>
                              {mod}
                            </span>
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                              style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}
                              onClick={() => toggleModuleAll(perms)}
                            >
                              {allModChecked ? 'Clear' : 'Select All'}
                            </button>
                          </div>
                          <div className="d-flex flex-column gap-1.5">
                            {visiblePerms.map((p) => (
                              <label key={p.id} className="d-flex align-items-center gap-2 small py-0.5" style={{ cursor: 'pointer' }}>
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
                      </div>
                    );
                  })}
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
      </MotionPage>
    </SuperAdminLayout>
  );
}
