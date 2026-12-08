import { useEffect, useMemo, useState } from 'react';
import { Clock, History, ShieldAlert } from 'lucide-react';
import api from '../../api/client';
import { formatDateTime } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import { MotionPage } from '../../components/common/MotionPrimitives';
import { Sa3DStatCard, SaDataTable, SaPageHeader } from './components/SaWidgets';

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
    {
      header: 'Timestamp',
      accessor: 'created_at',
      sortable: true,
      render: (r) => <span className="small font-mono" style={{ color: 'var(--sa-text-muted)' }}>{formatDateTime(r.created_at)}</span>,
    },
    {
      header: 'Actor',
      accessor: (r) => r.user?.name || 'System',
      render: (r) => (
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-2 d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
            style={{
              width: 28,
              height: 28,
              background: 'rgba(115, 87, 246, 0.14)',
              color: 'var(--sa-violet)',
              fontSize: '0.75rem',
            }}
          >
            {(r.user?.name || 'S').charAt(0).toUpperCase()}
          </div>
          <span className="fw-semibold small">{r.user?.name || 'System'}</span>
        </div>
      ),
    },
    {
      header: 'Module',
      accessor: 'module',
      render: (r) => <span className="sa-badge sa-badge-violet text-uppercase">{r.module}</span>,
    },
    {
      header: 'Action',
      accessor: 'action',
      render: (r) => (
        <code className="small px-2 py-1 rounded-2 font-mono" style={{ background: 'var(--sa-surface-alt)', color: 'var(--sa-text-primary)' }}>
          {r.action}
        </code>
      ),
    },
    {
      header: 'Description',
      accessor: 'description',
      render: (r) => <span className="small">{r.description}</span>,
    },
    {
      header: 'IP Address',
      accessor: 'ip_address',
      render: (r) => <span className="font-mono small" style={{ color: 'var(--sa-text-muted)' }}>{r.ip_address || '—'}</span>,
    },
  ];

  return (
    <SuperAdminLayout>
      <MotionPage>
        <SaPageHeader
          title="System Audit Logs"
          subtitle="Immutable governance trail of administrative, financial, and operational actions."
          breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Audit Logs' }]}
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="indigo"
              title="Recorded Events"
              numericValue={logs.length}
              icon={History}
              subtitle="Latest audit entries"
            />
          </div>
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="gold"
              title="Active Modules"
              numericValue={Math.max(0, modules.length - 1)}
              icon={ShieldAlert}
              subtitle="Monitored ERP domains"
            />
          </div>
          <div className="col-md-4">
            <Sa3DStatCard
              loading={loading}
              theme="royal"
              title="Latest Event"
              value={logs[0] ? formatDateTime(logs[0].created_at) : 'No events'}
              icon={Clock}
              subtitle={logs[0]?.module ? `Module: ${logs[0].module}` : 'Awaiting activity'}
            />
          </div>
        </div>

        <SaDataTable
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
                  className={`sa-filter-pill text-uppercase ${moduleFilter === mod ? 'active' : ''}`}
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
