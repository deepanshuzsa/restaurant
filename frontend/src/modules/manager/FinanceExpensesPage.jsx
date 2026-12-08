import { useEffect, useState } from 'react';
import { DollarSign, Plus, Receipt, TrendingUp, Trash2, Wallet } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDate, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import { MotionPage } from '../../components/common/MotionPrimitives';
import {
  Mgr3DStatCard,
  MgrConfirmDialog,
  MgrDataTable,
  MgrModal,
  MgrPageHeader,
} from './components/MgrWidgets';

export default function FinanceExpensesPage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [overview, setOverview] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expModal, setExpModal] = useState(false);
  const [confirmDeleteExp, setConfirmDeleteExp] = useState(null);
  const [expForm, setExpForm] = useState({
    expense_category_id: '', title: '', amount: '', expense_date: new Date().toISOString().slice(0, 10), payment_method: 'cash', description: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ovRes, exRes] = await Promise.all([api.get('/finance/overview'), api.get('/finance/expenses')]);
      setOverview(ovRes.data);
      setExpenses(exRes.data.expenses || []);
      setCategories(exRes.data.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveExpense = async (e) => {
    e.preventDefault();
    try {
      await api.post('/finance/expenses', expForm);
      addToast('Expense recorded');
      setExpModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const deleteExpense = async () => {
    if (!confirmDeleteExp) return;
    try {
      await api.delete(`/finance/expenses/${confirmDeleteExp.id}`);
      addToast('Expense deleted');
      setConfirmDeleteExp(null);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const expCols = [
    { header: 'Date', render: (r) => <span className="small" style={{ color: 'var(--mgr-text-muted)' }}>{formatDate(r.expense_date)}</span> },
    { header: 'Title', accessor: 'title', render: (r) => <span className="fw-semibold">{r.title}</span> },
    { header: 'Category', render: (r) => <span className="mgr-badge mgr-badge-sage">{r.category?.name}</span> },
    { header: 'Method', render: (r) => <span className="text-uppercase small font-mono">{r.payment_method}</span> },
    { header: 'Amount', render: (r) => <span className="fw-bold font-mono" style={{ color: '#C25838' }}>{formatCurrency(r.amount, sym)}</span> },
    {
      header: 'Action',
      render: (r) => (
        <button type="button" className="mgr-icon-btn" style={{ width: 32, height: 32, color: '#C25838' }} onClick={() => setConfirmDeleteExp(r)}>
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <ManagerLayout>
      <MotionPage>
        <MgrPageHeader
          title="Financial Overview & Expenses"
          subtitle="Accurate revenue, tax-adjusted net sales, operating profit, and expense tracking."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Finance & Expenses' }]}
          actions={
            <button
              type="button"
              className="btn mgr-btn-primary btn-sm d-inline-flex align-items-center gap-1.5"
              onClick={() => {
                setExpForm({ expense_category_id: categories[0]?.id || '', title: '', amount: '', expense_date: new Date().toISOString().slice(0, 10), payment_method: 'cash', description: '' });
                setExpModal(true);
              }}
            >
              <Plus size={15} /> Record Expense
            </button>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <Mgr3DStatCard loading={loading} theme="forest" title="Daily Sales" numericValue={overview?.daily_sales || 0} prefix={sym} decimals={2} icon={DollarSign} />
          </div>
          <div className="col-6 col-md-3">
            <Mgr3DStatCard loading={loading} theme="gold" title="Monthly Gross Sales" numericValue={overview?.monthly_sales || 0} prefix={sym} decimals={2} icon={TrendingUp} subtitle={`Net Excl. Tax: ${formatCurrency(overview?.net_sales, sym)}`} />
          </div>
          <div className="col-6 col-md-3">
            <Mgr3DStatCard loading={loading} theme="terracotta" title="Monthly Expenses" numericValue={overview?.monthly_expenses || 0} prefix={sym} decimals={2} icon={Receipt} />
          </div>
          <div className="col-6 col-md-3">
            <Mgr3DStatCard loading={loading} theme="sage" title="Operating Profit" numericValue={overview?.operating_profit || 0} prefix={sym} decimals={2} icon={Wallet} subtitle="Net Sales minus Expenses" />
          </div>
        </div>

        <MgrDataTable columns={expCols} data={expenses} loading={loading} searchPlaceholder="Search expenses..." />

        <MgrModal open={expModal} onClose={() => setExpModal(false)} title="Record Expense">
          <form onSubmit={saveExpense}>
            <div className="mb-2"><label className="form-label small fw-semibold">Title</label><input className="form-control" value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} required /></div>
            <div className="row g-2 mb-2">
              <div className="col-6">
                <label className="form-label small fw-semibold">Category</label>
                <select className="form-select" value={expForm.expense_category_id} onChange={(e) => setExpForm({ ...expForm, expense_category_id: e.target.value })} required>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-6"><label className="form-label small fw-semibold">Amount ({sym})</label><input type="number" step="0.01" className="form-control" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} required /></div>
            </div>
            <div className="row g-2 mb-2">
              <div className="col-6"><label className="form-label small fw-semibold">Date</label><input type="date" className="form-control" value={expForm.expense_date} onChange={(e) => setExpForm({ ...expForm, expense_date: e.target.value })} required /></div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Payment Method</label>
                <select className="form-select" value={expForm.payment_method} onChange={(e) => setExpForm({ ...expForm, payment_method: e.target.value })}>
                  <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
            </div>
            <div className="mb-3"><label className="form-label small fw-semibold">Description</label><textarea className="form-control" rows={2} value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} /></div>
            <button type="submit" className="btn mgr-btn-primary">Save Expense</button>
          </form>
        </MgrModal>

        <MgrConfirmDialog
          open={Boolean(confirmDeleteExp)}
          onClose={() => setConfirmDeleteExp(null)}
          onConfirm={deleteExpense}
          title="Delete Expense Record"
          message={`Are you sure you want to delete "${confirmDeleteExp?.title}"? This will update financial profit calculations.`}
          confirmLabel="Delete Expense"
          variant="danger"
        />
      </MotionPage>
    </ManagerLayout>
  );
}
