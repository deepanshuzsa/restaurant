import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck2, Plus, UserCheck, Users } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDate, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import StatusBadge from '../../components/common/StatusBadge';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Mgr3DStatCard,
  MgrDataTable,
  MgrEditorialCard,
  MgrModal,
  MgrPageHeader,
} from './components/MgrWidgets';

export default function HrAttendancePage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [tab, setTab] = useState('employees');
  const [employees, setEmployees] = useState([]);
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attRecords, setAttRecords] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empModal, setEmpModal] = useState(false);
  const [empForm, setEmpForm] = useState({
    first_name: '', last_name: '', phone: '', email: '', job_role: '', department: 'Kitchen',
    joining_date: new Date().toISOString().slice(0, 10), salary: 25000, salary_type: 'monthly', employment_status: 'active',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [eRes, aRes, mRes] = await Promise.all([
        api.get('/hr/employees'),
        api.get('/hr/attendance', { params: { date: attDate } }),
        api.get('/hr/attendance/monthly'),
      ]);
      setEmployees(eRes.data.employees || []);
      setAttRecords(aRes.data.records || []);
      setMonthlySummary(mRes.data.summary || []);
    } finally {
      setLoading(false);
    }
  }, [attDate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveEmployee = async (e) => {
    e.preventDefault();
    try {
      await api.post('/hr/employees', empForm);
      addToast('Employee profile created');
      setEmpModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const markAttendance = async (employeeId, status) => {
    try {
      await api.post('/hr/attendance', {
        employee_id: employeeId,
        attendance_date: attDate,
        status,
        check_in: status === 'present' || status === 'late' ? '10:00' : null,
      });
      addToast('Attendance updated');
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const empCols = [
    { header: 'Code', accessor: 'employee_code', render: (r) => <span className="font-mono small fw-bold">{r.employee_code}</span> },
    {
      header: 'Employee',
      accessor: (r) => `${r.first_name} ${r.last_name}`,
      render: (r) => (
        <div>
          <div className="fw-semibold">{r.first_name} {r.last_name}</div>
          <div className="small" style={{ color: 'var(--mgr-text-muted)' }}>{r.phone}</div>
        </div>
      ),
    },
    {
      header: 'Role & Dept',
      render: (r) => (
        <div>
          <div className="fw-medium">{r.job_role}</div>
          <div className="small" style={{ color: 'var(--mgr-text-muted)' }}>{r.department}</div>
        </div>
      ),
    },
    { header: 'Joined', render: (r) => formatDate(r.joining_date) },
    { header: 'Salary', render: (r) => <span className="font-mono fw-semibold">{r.salary !== undefined ? formatCurrency(r.salary, sym) : 'Restricted'}</span> },
    { header: 'Status', render: (r) => <StatusBadge status={r.employment_status} /> },
  ];

  const presentToday = attRecords.filter((r) => r.attendance?.status === 'present').length;

  return (
    <ManagerLayout>
      <MotionPage>
        <MgrPageHeader
          title="Employee & Attendance Management"
          subtitle="Manage restaurant staff profiles, daily check-ins, and monthly attendance."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Staff & Attendance' }]}
          actions={
            <button type="button" className="btn mgr-btn-primary btn-sm d-inline-flex align-items-center gap-1.5" onClick={() => setEmpModal(true)}>
              <Plus size={15} /> Add Employee
            </button>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <Mgr3DStatCard loading={loading} theme="forest" title="Total Staff" numericValue={employees.length} icon={Users} subtitle="Registered employees" />
          </div>
          <div className="col-md-4">
            <Mgr3DStatCard loading={loading} theme="sage" title="Present Today" numericValue={presentToday} icon={UserCheck} subtitle={`For ${attDate}`} />
          </div>
          <div className="col-md-4">
            <Mgr3DStatCard loading={loading} theme="gold" title="Active Workforce" numericValue={employees.filter((e) => e.employment_status === 'active').length} icon={CalendarCheck2} subtitle="On active roster" />
          </div>
        </div>

        <div className="d-flex gap-2 mb-3 flex-wrap">
          <button type="button" className={`mgr-filter-pill ${tab === 'employees' ? 'active' : ''}`} onClick={() => setTab('employees')}>Employees ({employees.length})</button>
          <button type="button" className={`mgr-filter-pill ${tab === 'daily' ? 'active' : ''}`} onClick={() => setTab('daily')}>Daily Attendance</button>
          <button type="button" className={`mgr-filter-pill ${tab === 'monthly' ? 'active' : ''}`} onClick={() => setTab('monthly')}>Monthly Report</button>
        </div>

        {tab === 'employees' && <MgrDataTable columns={empCols} data={employees} loading={loading} />}

        {tab === 'daily' && (
          <MgrDataTable
            columns={[
              { header: 'Code', accessor: 'employee_code', sortable: true, render: (rec) => <span className="font-mono small">{rec.employee_code}</span> },
              { header: 'Staff', accessor: 'name', sortable: true, render: (rec) => <span className="fw-semibold small">{rec.name}</span> },
              { header: 'Role', accessor: 'job_role', sortable: true, render: (rec) => <span className="small" style={{ color: 'var(--mgr-text-muted)' }}>{rec.job_role}</span> },
              { header: 'Status', accessor: (rec) => rec.attendance?.status || 'Not marked', render: (rec) => (rec.attendance ? <StatusBadge status={rec.attendance.status} /> : <span className="small" style={{ color: 'var(--mgr-text-muted)' }}>Not marked</span>) },
              {
                header: 'Mark Attendance',
                render: (rec) => (
                  <div className="d-flex gap-1 flex-wrap">
                    {['present', 'late', 'half_day', 'absent', 'on_leave'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`mgr-filter-pill text-capitalize ${rec.attendance?.status === st ? 'active' : ''}`}
                        style={{ fontSize: '0.72rem', padding: '0.24rem 0.65rem' }}
                        onClick={() => markAttendance(rec.employee_id, st)}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                ),
              },
            ]}
            data={attRecords}
            loading={loading}
            dateFilter={false}
            searchPlaceholder="Search staff or code..."
            filters={
              <div className="d-flex align-items-center gap-2">
                <span className="small fw-semibold" style={{ color: 'var(--mgr-text-muted)' }}>Attendance Date:</span>
                <input type="date" className="form-control form-control-sm" style={{ width: 155 }} value={attDate} onChange={(e) => setAttDate(e.target.value)} />
              </div>
            }
          />
        )}

        {tab === 'monthly' && (
          <MgrDataTable
            columns={[
              { header: 'Code', accessor: 'employee_code', sortable: true, render: (m) => <span className="font-mono small">{m.employee_code}</span> },
              { header: 'Name', accessor: 'name', sortable: true, render: (m) => <span className="fw-semibold small">{m.name}</span> },
              { header: 'Department', accessor: 'department', sortable: true },
              { header: 'Present', accessor: 'present', sortable: true, render: (m) => <span className="mgr-badge mgr-badge-emerald">{m.present}</span> },
              { header: 'Late', accessor: 'late', sortable: true, render: (m) => <span className="mgr-badge mgr-badge-gold">{m.late}</span> },
              { header: 'Half Day', accessor: 'half_day', sortable: true, render: (m) => <span className="mgr-badge mgr-badge-sage">{m.half_day}</span> },
              { header: 'Absent', accessor: 'absent', sortable: true, render: (m) => <span className="mgr-badge mgr-badge-terracotta">{m.absent}</span> },
              { header: 'Leave', accessor: 'on_leave', sortable: true, render: (m) => <span className="mgr-badge mgr-badge-sage">{m.on_leave}</span> },
            ]}
            data={monthlySummary}
            loading={loading}
            searchPlaceholder="Search staff or department..."
          />
        )}

        <MgrModal open={empModal} onClose={() => setEmpModal(false)} title="Add Employee">
          <form onSubmit={saveEmployee}>
            <div className="row g-2 mb-3">
              <div className="col-6"><label className="form-label small fw-semibold">First Name</label><input className="form-control" value={empForm.first_name} onChange={(e) => setEmpForm({ ...empForm, first_name: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Last Name</label><input className="form-control" value={empForm.last_name} onChange={(e) => setEmpForm({ ...empForm, last_name: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Job Role</label><input className="form-control" value={empForm.job_role} onChange={(e) => setEmpForm({ ...empForm, job_role: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Department</label><input className="form-control" value={empForm.department} onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Joining Date</label><input type="date" className="form-control" value={empForm.joining_date} onChange={(e) => setEmpForm({ ...empForm, joining_date: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Salary ({sym})</label><input type="number" className="form-control" value={empForm.salary} onChange={(e) => setEmpForm({ ...empForm, salary: e.target.value })} required /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Salary Type</label><select className="form-select" value={empForm.salary_type} onChange={(e) => setEmpForm({ ...empForm, salary_type: e.target.value })}><option value="monthly">Monthly</option><option value="hourly">Hourly</option><option value="daily">Daily</option></select></div>
            </div>
            <button type="submit" className="btn mgr-btn-primary">Create Employee</button>
          </form>
        </MgrModal>
      </MotionPage>
    </ManagerLayout>
  );
}
