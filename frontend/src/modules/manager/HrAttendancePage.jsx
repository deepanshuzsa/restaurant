import { useEffect, useState } from 'react';
import { CalendarCheck2, Plus, UserCheck, Users } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDate, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function HrAttendancePage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [tab, setTab] = useState('employees');
  const [employees, setEmployees] = useState([]);
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attRecords, setAttRecords] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empModal, setEmpModal] = useState(false);
  const [empForm, setEmpForm] = useState({
    first_name: '', last_name: '', phone: '', email: '', job_role: '', department: 'Kitchen',
    joining_date: new Date().toISOString().slice(0, 10), salary: 25000, salary_type: 'monthly', employment_status: 'active',
  });

  const loadAll = async () => {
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
  };

  useEffect(() => {
    loadAll();
  }, [attDate]);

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
    { header: 'Code', accessor: 'employee_code', render: (r) => <span className="font-mono small fw-semibold">{r.employee_code}</span> },
    { header: 'Employee', render: (r) => <div><div className="fw-semibold">{r.first_name} {r.last_name}</div><div className="small text-muted">{r.phone}</div></div> },
    { header: 'Role & Dept', render: (r) => <div><div className="fw-medium">{r.job_role}</div><div className="small text-muted">{r.department}</div></div> },
    { header: 'Joined', render: (r) => formatDate(r.joining_date) },
    { header: 'Salary', render: (r) => <span className="font-mono fw-semibold">{r.salary !== undefined ? formatCurrency(r.salary, sym) : 'Restricted'}</span> },
    { header: 'Status', render: (r) => <StatusBadge status={r.employment_status} /> },
  ];

  const presentToday = attRecords.filter((r) => r.attendance?.status === 'present').length;

  return (
    <ManagerLayout>
      <MotionPage>
        <PageHeader
          title="Employee & Attendance Management"
          subtitle="Manage restaurant staff profiles, daily check-ins, and monthly attendance."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Staff & Attendance' }]}
          actions={
            <button type="button" className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1.5" onClick={() => setEmpModal(true)}>
              <Plus size={15} /> Add Employee
            </button>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <StatCard variant="compact" title="Total Staff" value={employees.length} icon={Users} subtitle="Registered employees" />
          </div>
          <div className="col-md-4">
            <StatCard variant="compact" title="Present Today" value={presentToday} icon={UserCheck} accentColor="#16A36A" subtitle={`For ${attDate}`} />
          </div>
          <div className="col-md-4">
            <StatCard variant="compact" title="Active Workforce" value={employees.filter((e) => e.employment_status === 'active').length} icon={CalendarCheck2} subtitle="On active roster" />
          </div>
        </div>

        <div className="d-flex gap-2 mb-3 flex-wrap">
          <button type="button" className={`btn btn-sm fw-semibold ${tab === 'employees' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setTab('employees')}>Employees ({employees.length})</button>
          <button type="button" className={`btn btn-sm fw-semibold ${tab === 'daily' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setTab('daily')}>Daily Attendance</button>
          <button type="button" className={`btn btn-sm fw-semibold ${tab === 'monthly' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setTab('monthly')}>Monthly Report</button>
        </div>

        {tab === 'employees' && <DataTable columns={empCols} data={employees} loading={loading} />}

        {tab === 'daily' && (
          <div className="erp-card p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h6 className="fw-bold font-display mb-0">Daily Attendance Sheet</h6>
              <input type="date" className="form-control form-control-sm" style={{ width: 165 }} value={attDate} onChange={(e) => setAttDate(e.target.value)} />
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr><th>Code</th><th>Staff</th><th>Role</th><th>Status</th><th>Mark Attendance</th></tr></thead>
                <tbody>
                  {attRecords.map((rec) => (
                    <tr key={rec.employee_id}>
                      <td className="font-mono small">{rec.employee_code}</td>
                      <td className="fw-semibold small">{rec.name}</td>
                      <td className="small text-muted">{rec.job_role}</td>
                      <td>{rec.attendance ? <StatusBadge status={rec.attendance.status} /> : <span className="small text-muted">Not marked</span>}</td>
                      <td>
                        <div className="d-flex gap-1 flex-wrap">
                          {['present', 'late', 'half_day', 'absent', 'on_leave'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              className={`btn btn-sm text-capitalize ${rec.attendance?.status === st ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => markAttendance(rec.employee_id, st)}
                            >
                              {st.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'monthly' && (
          <div className="erp-card p-3 p-md-4">
            <h6 className="fw-bold font-display mb-3">Current Month Attendance Summary</h6>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr><th>Code</th><th>Name</th><th>Department</th><th>Present</th><th>Late</th><th>Half Day</th><th>Absent</th><th>Leave</th></tr></thead>
                <tbody>
                  {monthlySummary.map((m) => (
                    <tr key={m.employee_id}>
                      <td className="font-mono small">{m.employee_code}</td>
                      <td className="fw-semibold small">{m.name}</td>
                      <td className="small">{m.department}</td>
                      <td><span className="erp-badge badge-success">{m.present}</span></td>
                      <td><span className="erp-badge badge-warning">{m.late}</span></td>
                      <td><span className="erp-badge badge-info">{m.half_day}</span></td>
                      <td><span className="erp-badge badge-danger">{m.absent}</span></td>
                      <td><span className="erp-badge badge-slate">{m.on_leave}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Modal open={empModal} onClose={() => setEmpModal(false)} title="Add Employee">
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
            <button type="submit" className="btn btn-erp-primary">Create Employee</button>
          </form>
        </Modal>
      </MotionPage>
    </ManagerLayout>
  );
}
