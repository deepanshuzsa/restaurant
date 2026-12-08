import { useEffect, useState } from 'react';
import { CalendarClock, CalendarPlus, CheckCircle2, Grid2x2, MapPin, Plus, Users } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { MotionPage } from '../../components/common/MotionPrimitives';

const TABLE_ACCENT = {
  available: '#16A36A',
  occupied: '#C6A15B',
  reserved: '#E6A23C',
  maintenance: '#6B7280',
};

export default function TablesReservationsPage() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('tables');
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [tableModal, setTableModal] = useState(false);
  const [resModal, setResModal] = useState(false);
  const [tableForm, setTableForm] = useState({ table_number: '', name: '', seating_capacity: 4, location: 'Main Hall', status: 'available' });
  const [resForm, setResForm] = useState({
    customer_name: '', customer_phone: '', restaurant_table_id: '',
    reservation_date: new Date().toISOString().slice(0, 10), reservation_time: '19:30', guest_count: 2, status: 'confirmed', special_requests: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [tRes, rRes] = await Promise.all([api.get('/tables'), api.get('/reservations')]);
      setTables(tRes.data.tables || []);
      setReservations(rRes.data.reservations || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveTable = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', tableForm);
      addToast('Table added');
      setTableModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const changeTableStatus = async (table, status) => {
    try {
      await api.put(`/tables/${table.id}`, { ...table, status });
      addToast(`Table ${table.table_number} marked ${status}`);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const saveReservation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reservations', resForm);
      addToast('Reservation created');
      setResModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const updateResStatus = async (res, status) => {
    try {
      await api.put(`/reservations/${res.id}`, { ...res, status });
      addToast(`Reservation ${res.reservation_code} marked ${status}`);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const availCount = tables.filter((t) => t.status === 'available').length;
  const occCount = tables.filter((t) => t.status === 'occupied').length;
  const totalSeats = tables.reduce((acc, t) => acc + Number(t.seating_capacity || 0), 0);

  const resCols = [
    { header: 'Code', accessor: 'reservation_code', render: (r) => <span className="font-mono fw-semibold">{r.reservation_code}</span> },
    { header: 'Guest', accessor: 'customer_name', render: (r) => <div><div className="fw-semibold">{r.customer_name}</div><div className="small text-muted">{r.customer_phone}</div></div> },
    { header: 'Date & Time', render: (r) => `${formatDate(r.reservation_date)} • ${r.reservation_time?.slice(0, 5)}` },
    { header: 'Guests', accessor: 'guest_count', render: (r) => <span className="erp-badge badge-slate">{r.guest_count} guests</span> },
    { header: 'Table', render: (r) => r.table?.table_number || 'Unassigned' },
    { header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          {r.status !== 'seated' && r.status !== 'completed' && (
            <button type="button" className="btn btn-sm btn-outline-success" onClick={() => updateResStatus(r, 'seated')}>Seat</button>
          )}
          {r.status !== 'cancelled' && r.status !== 'completed' && (
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => updateResStatus(r, 'cancelled')}>Cancel</button>
          )}
        </div>
      ),
    },
  ];

  return (
    <ManagerLayout>
      <MotionPage>
        <PageHeader
          title="Tables & Reservations"
          subtitle="Live dining floor table statuses and guest reservation scheduling."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Tables & Reservations' }]}
          actions={
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-erp-ghost btn-sm d-flex align-items-center gap-1.5" onClick={() => setTableModal(true)}>
                <Plus size={15} /> Add Table
              </button>
              <button type="button" className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1.5" onClick={() => setResModal(true)}>
                <CalendarPlus size={15} /> New Reservation
              </button>
            </div>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Total Tables" value={tables.length} icon={Grid2x2} subtitle={`${totalSeats} total seats`} />
          </div>
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Available Now" value={availCount} icon={CheckCircle2} accentColor="#16A36A" subtitle="Ready to seat" />
          </div>
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Occupied" value={occCount} icon={Users} accentColor="#C6A15B" subtitle="Active dining" />
          </div>
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Reservations" value={reservations.length} icon={CalendarClock} subtitle="Scheduled bookings" />
          </div>
        </div>

        <div className="d-flex gap-2 mb-3">
          <button
            type="button"
            className={`btn btn-sm fw-semibold ${tab === 'tables' ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
            onClick={() => setTab('tables')}
          >
            Floor Overview ({tables.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-semibold ${tab === 'reservations' ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
            onClick={() => setTab('reservations')}
          >
            Reservations ({reservations.length})
          </button>
        </div>

        {tab === 'tables' ? (
          <div className="row g-3">
            {tables.map((t) => {
              const accent = TABLE_ACCENT[t.status] || '#6B7280';
              return (
                <div key={t.id} className="col-6 col-md-4 col-lg-3">
                  <div
                    className="erp-card erp-card-hover p-3 h-100 d-flex flex-column justify-content-between"
                    style={{ borderTop: `4px solid ${accent}` }}
                  >
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fs-4 fw-bold font-display">{t.table_number}</span>
                        <StatusBadge status={t.status} />
                      </div>
                      <div className="small fw-semibold">{t.name || t.location}</div>
                      <div className="small mt-1 d-flex align-items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <span className="d-inline-flex align-items-center gap-1"><Users size={13} /> {t.seating_capacity} Seats</span>
                        <span>•</span>
                        <span className="d-inline-flex align-items-center gap-1"><MapPin size={13} /> {t.location}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-top d-flex gap-1 flex-wrap" style={{ borderColor: 'var(--border-subtle)' }}>
                      {['available', 'occupied', 'reserved'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={t.status === st}
                          className={`btn btn-sm text-capitalize flex-grow-1 ${t.status === st ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
                          style={{ fontSize: '0.72rem' }}
                          onClick={() => changeTableStatus(t, st)}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <DataTable columns={resCols} data={reservations} loading={loading} searchPlaceholder="Search reservations..." />
        )}

        <Modal open={tableModal} onClose={() => setTableModal(false)} title="Add Restaurant Table">
          <form onSubmit={saveTable}>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label small fw-semibold">Table Number</label>
                <input className="form-control" placeholder="T-11" value={tableForm.table_number} onChange={(e) => setTableForm({ ...tableForm, table_number: e.target.value })} required />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Seating Capacity</label>
                <input type="number" className="form-control" value={tableForm.seating_capacity} onChange={(e) => setTableForm({ ...tableForm, seating_capacity: e.target.value })} required />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Display Name</label>
              <input className="form-control" placeholder="Garden Corner 1" value={tableForm.name} onChange={(e) => setTableForm({ ...tableForm, name: e.target.value })} />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Location</label>
              <input className="form-control" value={tableForm.location} onChange={(e) => setTableForm({ ...tableForm, location: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-erp-primary">Save Table</button>
          </form>
        </Modal>

        <Modal open={resModal} onClose={() => setResModal(false)} title="New Table Reservation">
          <form onSubmit={saveReservation}>
            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Guest Name</label>
                <input className="form-control" value={resForm.customer_name} onChange={(e) => setResForm({ ...resForm, customer_name: e.target.value })} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input className="form-control" value={resForm.customer_phone} onChange={(e) => setResForm({ ...resForm, customer_phone: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Date</label>
                <input type="date" className="form-control" value={resForm.reservation_date} onChange={(e) => setResForm({ ...resForm, reservation_date: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Time</label>
                <input type="time" className="form-control" value={resForm.reservation_time} onChange={(e) => setResForm({ ...resForm, reservation_time: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Guests</label>
                <input type="number" className="form-control" value={resForm.guest_count} onChange={(e) => setResForm({ ...resForm, guest_count: e.target.value })} required />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Assign Table</label>
                <select className="form-select" value={resForm.restaurant_table_id} onChange={(e) => setResForm({ ...resForm, restaurant_table_id: e.target.value })}>
                  <option value="">Auto / Unassigned</option>
                  {tables.map((t) => <option key={t.id} value={t.id}>{t.table_number} ({t.seating_capacity} seats)</option>)}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Special Requests</label>
                <textarea className="form-control" rows={2} value={resForm.special_requests} onChange={(e) => setResForm({ ...resForm, special_requests: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-erp-primary">Confirm Reservation</button>
          </form>
        </Modal>
      </MotionPage>
    </ManagerLayout>
  );
}
