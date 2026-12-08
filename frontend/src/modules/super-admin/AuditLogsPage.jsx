import { useEffect, useState } from 'react';
import api from '../../api/client';
import { formatDateTime } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/audit-logs').then((res) => setLogs(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Timestamp', accessor: 'created_at', render: (r) => <span className="small text-muted">{formatDateTime(r.created_at)}</span> },
    { header: 'Actor', accessor: (r) => r.user?.name || 'System', render: (r) => <span className="fw-medium">{r.user?.name || 'System'}</span> },
    { header: 'Module', accessor: 'module', render: (r) => <span className="erp-badge badge-gold text-uppercase">{r.module}</span> },
    { header: 'Action', accessor: 'action', render: (r) => <code className="small">{r.action}</code> },
    { header: 'Description', accessor: 'description' },
    { header: 'IP', accessor: 'ip_address', render: (r) => <span className="font-mono small">{r.ip_address || '—'}</span> },
  ];

  return (
    <SuperAdminLayout>
      <PageHeader
        title="System Audit Logs"
        subtitle="Immutable trail of administrative, financial, and operational actions."
        breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Audit Logs' }]}
      />
      <DataTable columns={columns} data={logs} loading={loading} searchPlaceholder="Search audit trail..." pageSize={15} />
    </SuperAdminLayout>
  );
}
