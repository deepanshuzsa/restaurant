import { useEffect, useState } from 'react';
import { ArrowDownUp, BookOpen, Plus } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export default function InventoryRecipesPage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [tab, setTab] = useState('stock');
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [itemModal, setItemModal] = useState(false);
  const [adjustModal, setAdjustModal] = useState(null);
  const [recipeModal, setRecipeModal] = useState(false);

  const [itemForm, setItemForm] = useState({ inventory_category_id: '', name: '', sku: '', unit: 'kg', current_stock: 0, minimum_stock: 5, unit_cost: 0 });
  const [adjustForm, setAdjustForm] = useState({ type: 'stock_in', quantity: 1, notes: '' });
  const [recipeForm, setRecipeForm] = useState({ menu_item_id: '', yield_quantity: 1, auto_deduct: true, instructions: '', ingredients: [{ inventory_item_id: '', quantity: 0.1, unit: 'kg' }] });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [invRes, txRes, recRes, menuRes] = await Promise.all([
        api.get('/inventory/items'),
        api.get('/inventory/transactions'),
        api.get('/inventory/recipes'),
        api.get('/menu/items'),
      ]);
      setItems(invRes.data.items || []);
      setCategories(invRes.data.categories || []);
      setTransactions(txRes.data.data || []);
      setRecipes(recRes.data.recipes || []);
      setMenuItems(menuRes.data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveItem = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory/items', itemForm);
      addToast('Inventory item added');
      setItemModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const saveAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/inventory/items/${adjustModal.id}/adjust`, adjustForm);
      addToast('Stock adjusted');
      setAdjustModal(null);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const saveRecipe = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory/recipes', recipeForm);
      addToast('Recipe & ingredient mapping saved');
      setRecipeModal(false);
      loadAll();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const stockCols = [
    { header: 'SKU', accessor: 'sku', render: (r) => <span className="font-mono small">{r.sku}</span> },
    { header: 'Ingredient / Item', accessor: 'name', sortable: true, render: (r) => <div><div className="fw-semibold">{r.name}</div><div className="small text-muted">{r.category?.name}</div></div> },
    { header: 'Current Stock', accessor: 'current_stock', render: (r) => <span className="fw-bold">{r.current_stock} {r.unit}</span> },
    { header: 'Min Stock', render: (r) => `${r.minimum_stock} ${r.unit}` },
    { header: 'Unit Cost', render: (r) => formatCurrency(r.unit_cost, sym) },
    {
      header: 'Status',
      render: (r) => Number(r.current_stock) <= Number(r.minimum_stock)
        ? <StatusBadge status="absent" label="Low Stock" />
        : <StatusBadge status="active" label="Healthy" />,
    },
    {
      header: 'Action',
      render: (r) => (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
          onClick={() => {
            setAdjustModal(r);
            setAdjustForm({ type: 'stock_in', quantity: 1, notes: '' });
          }}
        >
          <ArrowDownUp size={13} /> Stock In/Out
        </button>
      ),
    },
  ];

  const txCols = [
    { header: 'Date', render: (r) => formatDateTime(r.created_at) },
    { header: 'Item', render: (r) => <span className="fw-semibold">{r.item?.name}</span> },
    { header: 'Type', render: (r) => <StatusBadge status={r.type === 'stock_in' || r.type === 'purchase' ? 'active' : 'warning'} label={r.type} /> },
    { header: 'Qty', render: (r) => `${r.quantity} ${r.item?.unit || ''}` },
    { header: 'Before → After', render: (r) => `${r.stock_before} → ${r.stock_after}` },
    { header: 'Notes', accessor: 'notes' },
  ];

  return (
    <ManagerLayout>
      <PageHeader
        title="Inventory & Recipe Costing"
        subtitle="Track raw ingredients, low-stock alerts, stock movements, and dish recipes."
        breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Inventory & Recipes' }]}
        actions={
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
              onClick={() => {
                setRecipeForm({
                  menu_item_id: menuItems[0]?.id || '',
                  yield_quantity: 1,
                  auto_deduct: true,
                  instructions: '',
                  ingredients: [{ inventory_item_id: items[0]?.id || '', quantity: 0.1, unit: items[0]?.unit || 'kg' }],
                });
                setRecipeModal(true);
              }}
            >
              <BookOpen size={15} /> Add / Edit Recipe
            </button>
            <button
              type="button"
              className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1"
              onClick={() => {
                setItemForm({ inventory_category_id: categories[0]?.id || '', name: '', sku: '', unit: 'kg', current_stock: 0, minimum_stock: 5, unit_cost: 0 });
                setItemModal(true);
              }}
            >
              <Plus size={15} /> Add Stock Item
            </button>
          </div>
        }
      />

      <ul className="nav nav-pills mb-3 gap-2">
        <li className="nav-item"><button type="button" className={`nav-link ${tab === 'stock' ? 'active' : ''}`} onClick={() => setTab('stock')}>Stock Items ({items.length})</button></li>
        <li className="nav-item"><button type="button" className={`nav-link ${tab === 'recipes' ? 'active' : ''}`} onClick={() => setTab('recipes')}>Recipes ({recipes.length})</button></li>
        <li className="nav-item"><button type="button" className={`nav-link ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>Stock History</button></li>
      </ul>

      {tab === 'stock' && <DataTable columns={stockCols} data={items} loading={loading} />}
      {tab === 'history' && <DataTable columns={txCols} data={transactions} loading={loading} />}
      {tab === 'recipes' && (
        <div className="row g-3">
          {recipes.map((rec) => (
            <div key={rec.id} className="col-md-6 col-lg-4">
              <div className="erp-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h6 className="fw-bold mb-0">{rec.menu_item?.name}</h6>
                    <div className="small text-muted">Est. Cost: {formatCurrency(rec.estimated_cost, sym)}</div>
                  </div>
                  <StatusBadge status={rec.auto_deduct ? 'active' : 'inactive'} label={rec.auto_deduct ? 'Auto-Deduct' : 'Manual'} />
                </div>
                <div className="small mt-2">
                  {(rec.ingredients || []).map((ing) => (
                    <div key={ing.id} className="d-flex justify-content-between py-1 border-bottom">
                      <span>{ing.inventory_item?.name}</span>
                      <span className="fw-semibold">{ing.quantity} {ing.unit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={itemModal} onClose={() => setItemModal(false)} title="Add Inventory Item">
        <form onSubmit={saveItem}>
          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Item Name</label>
              <input className="form-control" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">SKU</label>
              <input className="form-control" value={itemForm.sku} onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Category</label>
              <select className="form-select" value={itemForm.inventory_category_id} onChange={(e) => setItemForm({ ...itemForm, inventory_category_id: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Unit (kg, l, pcs)</label>
              <input className="form-control" value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} required />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Opening Stock</label>
              <input type="number" step="0.001" className="form-control" value={itemForm.current_stock} onChange={(e) => setItemForm({ ...itemForm, current_stock: e.target.value })} required />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Min Stock</label>
              <input type="number" step="0.001" className="form-control" value={itemForm.minimum_stock} onChange={(e) => setItemForm({ ...itemForm, minimum_stock: e.target.value })} required />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Unit Cost ({sym})</label>
              <input type="number" step="0.01" className="form-control" value={itemForm.unit_cost} onChange={(e) => setItemForm({ ...itemForm, unit_cost: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="btn btn-erp-primary">Save Inventory Item</button>
        </form>
      </Modal>

      <Modal open={Boolean(adjustModal)} onClose={() => setAdjustModal(null)} title={`Adjust Stock: ${adjustModal?.name}`}>
        <form onSubmit={saveAdjust}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Transaction Type</label>
            <select className="form-select" value={adjustForm.type} onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value })}>
              <option value="stock_in">Stock In (+)</option>
              <option value="stock_out">Stock Out (-)</option>
              <option value="waste">Waste (-)</option>
              <option value="adjustment">Set Exact Stock</option>
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Quantity ({adjustModal?.unit})</label>
            <input type="number" step="0.001" className="form-control" value={adjustForm.quantity} onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Notes</label>
            <input className="form-control" value={adjustForm.notes} onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-erp-primary">Apply Adjustment</button>
        </form>
      </Modal>

      <Modal open={recipeModal} onClose={() => setRecipeModal(false)} title="Configure Dish Recipe" size="lg">
        <form onSubmit={saveRecipe}>
          <div className="row g-2 mb-3">
            <div className="col-md-8">
              <label className="form-label small fw-semibold">Menu Item</label>
              <select className="form-select" value={recipeForm.menu_item_id} onChange={(e) => setRecipeForm({ ...recipeForm, menu_item_id: e.target.value })} required>
                {menuItems.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" checked={recipeForm.auto_deduct} onChange={(e) => setRecipeForm({ ...recipeForm, auto_deduct: e.target.checked })} id="autoDed" />
                <label className="form-check-label small" htmlFor="autoDed">Auto-deduct on POS order</label>
              </div>
            </div>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small fw-semibold">Ingredients</span>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setRecipeForm({ ...recipeForm, ingredients: [...recipeForm.ingredients, { inventory_item_id: items[0]?.id || '', quantity: 0.1, unit: 'kg' }] })}>+ Add Ingredient</button>
            </div>
            {recipeForm.ingredients.map((ing, idx) => (
              <div key={idx} className="row g-2 mb-2">
                <div className="col-5">
                  <select className="form-select form-select-sm" value={ing.inventory_item_id} onChange={(e) => {
                    const next = [...recipeForm.ingredients];
                    next[idx].inventory_item_id = e.target.value;
                    setRecipeForm({ ...recipeForm, ingredients: next });
                  }}>
                    {items.map((it) => <option key={it.id} value={it.id}>{it.name} ({it.unit})</option>)}
                  </select>
                </div>
                <div className="col-3">
                  <input type="number" step="0.001" className="form-control form-control-sm" value={ing.quantity} onChange={(e) => {
                    const next = [...recipeForm.ingredients];
                    next[idx].quantity = e.target.value;
                    setRecipeForm({ ...recipeForm, ingredients: next });
                  }} required />
                </div>
                <div className="col-2">
                  <input className="form-control form-control-sm" value={ing.unit} onChange={(e) => {
                    const next = [...recipeForm.ingredients];
                    next[idx].unit = e.target.value;
                    setRecipeForm({ ...recipeForm, ingredients: next });
                  }} required />
                </div>
                <div className="col-2">
                  <button type="button" className="btn btn-sm btn-outline-danger w-100" onClick={() => setRecipeForm({ ...recipeForm, ingredients: recipeForm.ingredients.filter((_, i) => i !== idx) })}>X</button>
                </div>
              </div>
            ))}
          </div>
          <button type="submit" className="btn btn-erp-primary">Save Recipe</button>
        </form>
      </Modal>
    </ManagerLayout>
  );
}
