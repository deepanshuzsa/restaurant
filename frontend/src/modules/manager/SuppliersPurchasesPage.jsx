import { useEffect, useState } from 'react';
import { PackageCheck, Plus, Truck } from 'lucide-react';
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
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function SuppliersPurchasesPage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [tab, setTab] = useState('po');
  const [suppliers, setSuppliers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [invItems, setInvItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [supModal, setSupModal] = useState(false);
  const [poModal, setPoModal] = useState(false);
  const [confirmReceivePo, setConfirmReceivePo] = useState(null);
  const [supForm, setSupForm] = useState({ name: '', contact_person: '', phone: '', email: '', address: '' });
  const [poForm, setPoForm] = useState({
    supplier_id: '', order_date: new Date().toISOString().slice(0, 10),
    expected_date: '', notes: '', items: [{ inventory_item_id: '', quantity: 10, unit_price: 100 }],
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, poRes, iRes] = await Promise.all([
        api.get('/purchases/suppliers'),
        api.get('/purchases/orders'),
        api.get('/inventory/items'),
      ]);
      setSuppliers(sRes.data.suppliers || []);
      setOrders(poRes.data.purchase_orders || []);
      setInvItems(iRes.data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveSupplier = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchases/suppliers', supForm);
      addToast('Supplier added');
      setSupModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const savePo = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchases/orders', poForm);
      addToast('Purchase order created');
      setPoModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const receivePo = async () => {
    if (!confirmReceivePo) return;
    try {
      await api.post(`/purchases/orders/${confirmReceivePo.id}/receive`);
      addToast(`Stock received for ${confirmReceivePo.po_number}`);
      setConfirmReceivePo(null);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const poCols = [
    { header: 'PO #', accessor: 'po_number', render: (r) => <span className="font-mono fw-semibold">{r.po_number}</span> },
    { header: 'Supplier', render: (r) => <span className="fw-medium">{r.supplier?.name}</span> },
    { header: 'Order Date', render: (r) => formatDate(r.order_date) },
    { header: 'Items', render: (r) => <span className="erp-badge badge-slate">{r.items?.length || 0} items</span> },
    { header: 'Total', render: (r) => <span className="fw-bold font-mono">{formatCurrency(r.total_amount, sym)}</span> },
    { header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Action',
      render: (r) => r.status !== 'received' && r.status !== 'cancelled' ? (
        <button type="button" className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1" onClick={() => setConfirmReceivePo(r)}>
          <PackageCheck size={14} /> Receive Stock
        </button>
      ) : (
        <span className="small text-muted">Received {formatDate(r.received_date)}</span>
      ),
    },
  ];

  const supCols = [
    { header: 'Supplier', accessor: 'name', render: (r) => <span className="fw-semibold">{r.name}</span> },
    { header: 'Contact Person', accessor: 'contact_person' },
    { header: 'Phone', accessor: 'phone', render: (r) => <span className="font-mono small">{r.phone}</span> },
    { header: 'Email', accessor: 'email' },
    { header: 'POs', accessor: 'purchase_orders_count', render: (r) => <span className="erp-badge badge-slate">{r.purchase_orders_count ?? 0}</span> },
  ];

  return (
    <ManagerLayout>
      <MotionPage>
        <PageHeader
          title="Suppliers & Purchase Orders"
          subtitle="Manage vendor relationships, procurement orders, and automated stock receiving."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Purchases' }]}
          actions={
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-erp-ghost btn-sm" onClick={() => { setSupForm({ name: '', contact_person: '', phone: '', email: '', address: '' }); setSupModal(true); }}>
                + Add Supplier
              </button>
              <button
                type="button"
                className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1.5"
                onClick={() => {
                  setPoForm({
                    supplier_id: suppliers[0]?.id || '',
                    order_date: new Date().toISOString().slice(0, 10),
                    expected_date: '',
                    notes: '',
                    items: [{ inventory_item_id: invItems[0]?.id || '', quantity: 10, unit_price: invItems[0]?.unit_cost || 100 }],
                  });
                  setPoModal(true);
                }}
              >
                <Plus size={15} /> Create Purchase Order
              </button>
            </div>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <StatCard variant="compact" title="Purchase Orders" value={orders.length} icon={Truck} subtitle="Total procurement" />
          </div>
          <div className="col-md-4">
            <StatCard variant="compact" title="Pending Receipt" value={orders.filter((o) => o.status !== 'received' && o.status !== 'cancelled').length} icon={PackageCheck} accentColor="#E6A23C" subtitle="Awaiting delivery" />
          </div>
          <div className="col-md-4">
            <StatCard variant="compact" title="Active Suppliers" value={suppliers.length} icon={Plus} subtitle="Registered vendors" />
          </div>
        </div>

        <div className="d-flex gap-2 mb-3">
          <button type="button" className={`btn btn-sm fw-semibold ${tab === 'po' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setTab('po')}>Purchase Orders ({orders.length})</button>
          <button type="button" className={`btn btn-sm fw-semibold ${tab === 'suppliers' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setTab('suppliers')}>Suppliers ({suppliers.length})</button>
        </div>

        {tab === 'po' ? <DataTable columns={poCols} data={orders} loading={loading} /> : <DataTable columns={supCols} data={suppliers} loading={loading} />}

        <Modal open={supModal} onClose={() => setSupModal(false)} title="Add Supplier">
          <form onSubmit={saveSupplier}>
            <div className="mb-2"><label className="form-label small fw-semibold">Supplier Name</label><input className="form-control" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} required /></div>
            <div className="row g-2 mb-2">
              <div className="col-6"><label className="form-label small fw-semibold">Contact Person</label><input className="form-control" value={supForm.contact_person} onChange={(e) => setSupForm({ ...supForm, contact_person: e.target.value })} /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} required /></div>
            </div>
            <div className="mb-2"><label className="form-label small fw-semibold">Email</label><input type="email" className="form-control" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} /></div>
            <div className="mb-3"><label className="form-label small fw-semibold">Address</label><textarea className="form-control" rows={2} value={supForm.address} onChange={(e) => setSupForm({ ...supForm, address: e.target.value })} /></div>
            <button type="submit" className="btn btn-erp-primary">Save Supplier</button>
          </form>
        </Modal>

        <Modal open={poModal} onClose={() => setPoModal(false)} title="Create Purchase Order" size="lg">
          <form onSubmit={savePo}>
            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Supplier</label>
                <select className="form-select" value={poForm.supplier_id} onChange={(e) => setPoForm({ ...poForm, supplier_id: e.target.value })} required>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Order Date</label>
                <input type="date" className="form-control" value={poForm.order_date} onChange={(e) => setPoForm({ ...poForm, order_date: e.target.value })} required />
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between mb-2">
                <span className="small fw-semibold">Order Items</span>
                <button type="button" className="btn btn-sm btn-erp-ghost" onClick={() => setPoForm({ ...poForm, items: [...poForm.items, { inventory_item_id: invItems[0]?.id || '', quantity: 5, unit_price: 100 }] })}>+ Add Item</button>
              </div>
              {poForm.items.map((it, idx) => (
                <div key={idx} className="row g-2 mb-2">
                  <div className="col-5">
                    <select className="form-select form-select-sm" value={it.inventory_item_id} onChange={(e) => {
                      const next = [...poForm.items];
                      next[idx].inventory_item_id = e.target.value;
                      setPoForm({ ...poForm, items: next });
                    }}>
                      {invItems.map((inv) => <option key={inv.id} value={inv.id}>{inv.name} ({inv.unit})</option>)}
                    </select>
                  </div>
                  <div className="col-3"><input type="number" step="0.001" className="form-control form-control-sm" placeholder="Qty" value={it.quantity} onChange={(e) => { const next = [...poForm.items]; next[idx].quantity = e.target.value; setPoForm({ ...poForm, items: next }); }} required /></div>
                  <div className="col-2"><input type="number" step="0.01" className="form-control form-control-sm" placeholder="Price" value={it.unit_price} onChange={(e) => { const next = [...poForm.items]; next[idx].unit_price = e.target.value; setPoForm({ ...poForm, items: next }); }} required /></div>
                  <div className="col-2"><button type="button" className="btn btn-sm btn-outline-danger w-100" onClick={() => setPoForm({ ...poForm, items: poForm.items.filter((_, i) => i !== idx) })}>X</button></div>
                </div>
              ))}
            </div>
            <button type="submit" className="btn btn-erp-primary">Submit Purchase Order</button>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(confirmReceivePo)}
          onClose={() => setConfirmReceivePo(null)}
          onConfirm={receivePo}
          title="Receive Purchase Order Stock"
          message={`Confirm receiving all items for ${confirmReceivePo?.po_number}? Inventory stock levels will be updated immediately.`}
          confirmLabel="Confirm & Receive Stock"
          variant="primary"
        />
      </MotionPage>
    </ManagerLayout>
  );
}
