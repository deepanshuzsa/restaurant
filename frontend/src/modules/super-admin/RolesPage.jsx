import { useCallback, useEffect, useState } from 'react';
import { Check, KeyRound, Plus, Search, Shield } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import { MotionPage } from '../../components/common/MotionPrimitives';
import { SaGlassCard, SaModal, SaPageHeader } from './components/SaWidgets';

export default function RolesPage() {
  const { addToast } = useToast();
  const [roles, setRoles] = useState([]);
  const [permsByModule, setPermsByModule] = useState({});
  const [selectedRole, setSelectedRole] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '' });
  const [permSearch, setPermSearch] = useState('');

  const selectRole = (role) => {
    setSelectedRole(role);
    setCheckedIds((role.permissions || []).map((p) => p.id));
  };

  const loadRoles = useCallback(async () => {
    const { data } = await api.get('/admin/roles');
    setRoles(data.roles || []);
    setPermsByModule(data.permissions_by_module || {});
    if (data.roles?.length) {
      setSelectedRole((prev) => {
        if (!prev) {
          const first = data.roles[0];
          setCheckedIds((first.permissions || []).map((p) => p.id));
          return first;
        }
        const updated = data.roles.find((r) => r.id === prev.id) || data.roles[0];
        setCheckedIds((updated.permissions || []).map((p) => p.id));
        return updated;
      });
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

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

  const totalPermissions = Object.values(permsByModule).reduce((sum, list) => sum + list.length, 0);

  return (
    <SuperAdminLayout>
      <MotionPage>
        <SaPageHeader
          title="Roles & Permissions"
          subtitle="Configure granular role-based access control across all restaurant ERP modules."
          breadcrumbs={[{ label: 'Admin Panel', to: '/admin/dashboard' }, { label: 'Roles & Permissions' }]}
          actions={
            <button type="button" className="btn sa-btn-primary d-inline-flex align-items-center gap-2" onClick={() => setCreateOpen(true)}>
              <Plus size={16} /> Create Role
            </button>
          }
        />

        <div className="row g-3">
          {/* Left Panel: Roles Directory */}
          <div className="col-lg-4">
            <SaGlassCard
              title="System & Custom Roles"
              subtitle={`${roles.length} configured profiles`}
              icon={Shield}
              iconColor="#7357F6"
            >
              <div className="d-flex flex-column gap-2.5">
                {roles.map((r) => {
                  const active = selectedRole?.id === r.id;
                  const permCount = r.permissions?.length || 0;
                  const pct = totalPermissions > 0 ? Math.round((permCount / totalPermissions) * 100) : 0;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => selectRole(r)}
                      className="text-start p-3 rounded-4 border"
                      style={{
                        background: active
                          ? 'linear-gradient(135deg, rgba(115, 87, 246, 0.16) 0%, rgba(65, 105, 225, 0.1) 100%)'
                          : 'var(--sa-surface-alt)',
                        borderColor: active ? 'var(--sa-violet)' : 'var(--sa-border-subtle)',
                        color: 'var(--sa-text-primary)',
                        boxShadow: active ? '0 10px 24px -10px rgba(115, 87, 246, 0.45)' : 'none',
                        transition: 'all 180ms ease',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-bold d-flex align-items-center gap-2">
                          <Shield size={15} style={{ color: active ? 'var(--sa-violet)' : 'var(--sa-text-muted)' }} />
                          {r.name}
                        </span>
                        <span className="sa-badge sa-badge-violet">{r.users_count} users</span>
                      </div>
                      <div className="small mb-2" style={{ color: 'var(--sa-text-muted)', fontSize: '0.77rem' }}>
                        {r.description || r.slug}
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <div className="flex-grow-1 rounded-pill overflow-hidden" style={{ height: 5, background: 'var(--sa-border)' }}>
                          <div
                            className="h-100 rounded-pill"
                            style={{
                              width: `${pct}%`,
                              background: 'linear-gradient(90deg, #7357F6 0%, #35C6E8 100%)',
                            }}
                          />
                        </div>
                        <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--sa-text-muted)' }}>
                          {permCount}/{totalPermissions}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </SaGlassCard>
          </div>

          {/* Right Panel: Permission Matrix */}
          <div className="col-lg-8">
            {selectedRole && (
              <SaGlassCard
                title={`${selectedRole.name} Permissions`}
                subtitle={`${checkedIds.length} of ${totalPermissions} permissions assigned to this role`}
                icon={KeyRound}
                iconColor="#35C6E8"
                action={
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <div className="position-relative" style={{ width: 210 }}>
                      <Search size={14} className="position-absolute top-50 translate-middle-y" style={{ left: 11, color: 'var(--sa-text-muted)' }} />
                      <input
                        type="text"
                        className="form-control form-control-sm ps-4"
                        placeholder="Filter permissions..."
                        value={permSearch}
                        onChange={(e) => setPermSearch(e.target.value)}
                      />
                    </div>
                    <button type="button" className="btn sa-btn-primary btn-sm d-inline-flex align-items-center gap-1.5" onClick={savePermissions}>
                      <Check size={15} /> Save Permissions
                    </button>
                  </div>
                }
              >
                <div className="row g-3">
                  {Object.entries(permsByModule).map(([mod, perms]) => {
                    const q = permSearch.trim().toLowerCase();
                    const visiblePerms = q ? perms.filter((p) => p.name.toLowerCase().includes(q) || mod.toLowerCase().includes(q)) : perms;
                    if (visiblePerms.length === 0) return null;
                    const allModChecked = perms.every((p) => checkedIds.includes(p.id));
                    return (
                      <div key={mod} className="col-md-6">
                        <div
                          className="p-3 rounded-4 border h-100"
                          style={{ borderColor: 'var(--sa-border-subtle)', background: 'var(--sa-surface-alt)' }}
                        >
                          <div className="d-flex align-items-center justify-content-between mb-2.5 pb-2 border-bottom" style={{ borderColor: 'var(--sa-border-subtle)' }}>
                            <span className="sa-badge sa-badge-violet text-uppercase" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                              {mod}
                            </span>
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                              style={{ fontSize: '0.75rem', color: 'var(--sa-violet)' }}
                              onClick={() => toggleModuleAll(perms)}
                            >
                              {allModChecked ? 'Clear All' : 'Select All'}
                            </button>
                          </div>
                          <div className="d-flex flex-column gap-2">
                            {visiblePerms.map((p) => (
                              <label key={p.id} className="d-flex align-items-center gap-2.5 small" style={{ cursor: 'pointer' }}>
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
              </SaGlassCard>
            )}
          </div>
        </div>

        <SaModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          title="Create Custom Role"
          subtitle="Define a new RBAC role and configure its permissions."
          size="sm"
        >
          <form onSubmit={createRole}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Role Name</label>
              <input className="form-control" value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} required />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-semibold">Description</label>
              <input className="form-control" value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} />
            </div>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn sa-btn-ghost" onClick={() => setCreateOpen(false)}>Cancel</button>
              <button type="submit" className="btn sa-btn-primary">Create Role</button>
            </div>
          </form>
        </SaModal>
      </MotionPage>
    </SuperAdminLayout>
  );
}
