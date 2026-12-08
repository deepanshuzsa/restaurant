import { useEffect, useMemo, useState } from 'react';
import { History, ShieldAlert } from 'lucide-react';
import api from '../../api/client';
import { formatDateTime } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatCard from '../../components/common/StatCard';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('all');

  useEffect(() => {
    api.get('/admin/audit-logs').then((res) => setLogs(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  const modules = useMemo(() => {
    const set = new Set(logs.map((l) => l.module).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    if (moduleFilter === 'all') return logs;
    return logs.filter((l) => l.module === moduleFilter);
  }, [logs, moduleFilter]);

  const columns = [
    { header: 'Timestamp', accessor: 'created_at', sortable: true, render: (r) => <span className="small font-mono text-muted">{formatDateTime(r.created_at)}</span> },
    { header: 'Actor', accessor: (r) => r.user?.name || 'System', render: (r) => <span className="fw-semibold">{r.user?.name || 'System'}</span> },
    { header: 'Module', accessor: 'module', render: (r) => <span className="erp-badge badge-gold text-uppercase">{r.module}</span> },
    { header: 'Action', accessor: 'action', render: (r) => <code className="small px-2 py-0.5 rounded" style={{ background: 'var(--bg-surface-alt)' }}>{r.action}</code> },
    { header: 'Description', accessor: 'description' },
    { header: 'IP Address', accessor: 'ip_address', render: (r) => <span className="font-mono small text-muted">{r.ip_address || '—'}</span> },
  ];

  return (
    <SuperAdminLayout>
      <MotionPage>
        <PageHeader
          title="System Audit Logs"
          subtitle="Immutable trail of administrative, financial, and operational actions."
          breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Audit Logs' }]}
        />

        <div className="row g-3 mb-4">
          <div className="col-6 col-md-4">
            <StatCard variant="compact" loading={loading} title="Recorded Events" value={logs.length} icon={History} subtitle="Latest audit entries" />
          </div>
          <div className="col-6 col-md-4">
            <StatCard variant="compact" loading={loading} title="Active Modules" value={Math.max(0, modules.length - 1)} icon={ShieldAlert} accentColor="#C6A15B" subtitle="Monitored domains" />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredLogs}
          loading={loading}
          searchPlaceholder="Search audit trail..."
          pageSize={15}
          filters={
            <div className="d-flex align-items-center gap-1 flex-wrap">
              {modules.map((mod) => (
                <button
                  key={mod}
                  type="button"
                  className={`erp-filter-pill text-uppercase ${moduleFilter === mod ? 'active' : ''}`}
                  onClick={() => setModuleFilter(mod)}
                >
                  {mod}
                </button>
              ))}
            </div>
          }
        />
      </MotionPage>
    </SuperAdminLayout>
  );
}
