import { useEffect, useState } from 'react';
import { Clock, Edit2, FolderPlus, LayoutGrid, List, Plus, Sparkles, Trash2, UtensilsCrossed } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, getApiError } from '../../utils/format';
import ManagerLayout from './ManagerLayout';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { MotionPage } from '../../components/common/MotionPrimitives';

export default function MenuPage() {
  const { settings } = useAuth();
  const { addToast } = useToast();
  const sym = settings?.currency_symbol || '₹';

  const [tab, setTab] = useState('items');
  const [viewMode, setViewMode] = useState('grid');
  const [catFilter, setCatFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [addons, setAddons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [itemModal, setItemModal] = useState(false);
  const [catModal, setCatModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editingCat, setEditingCat] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);

  const [itemForm, setItemForm] = useState({
    food_category_id: '', name: '', price: '', cost_price: '', dietary_type: 'veg',
    is_available: true, is_featured: false, prep_time_minutes: 15, description: '',
    variations: [], addon_ids: [],
  });
  const [catForm, setCatForm] = useState({ name: '', description: '', sort_order: 0, is_active: true });

  const loadMenu = async () => {
    setLoading(true);
    try {
      const [cRes, iRes] = await Promise.all([api.get('/menu/categories'), api.get('/menu/items')]);
      setCategories(cRes.data.categories || []);
      setItems(iRes.data.items || []);
      setAddons(iRes.data.addons || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const openNewItem = () => {
    setEditingItem(null);
    setImageFile(null);
    setItemForm({
      food_category_id: categories[0]?.id || '', name: '', price: '', cost_price: '',
      dietary_type: 'veg', is_available: true, is_featured: false, prep_time_minutes: 15,
      description: '', variations: [], addon_ids: [],
    });
    setItemModal(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setImageFile(null);
    setItemForm({
      food_category_id: item.food_category_id,
      name: item.name,
      price: item.price,
      cost_price: item.cost_price || 0,
      dietary_type: item.dietary_type,
      is_available: Boolean(item.is_available),
      is_featured: Boolean(item.is_featured),
      prep_time_minutes: item.prep_time_minutes || 15,
      description: item.description || '',
      variations: (item.variations || []).map((v) => ({ name: v.name, price: v.price })),
      addon_ids: (item.addons || []).map((a) => a.id),
    });
    setItemModal(true);
  };

  const saveItem = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('food_category_id', itemForm.food_category_id);
      fd.append('name', itemForm.name);
      fd.append('price', itemForm.price);
      fd.append('cost_price', itemForm.cost_price || 0);
      fd.append('dietary_type', itemForm.dietary_type);
      fd.append('is_available', itemForm.is_available ? '1' : '0');
      fd.append('is_featured', itemForm.is_featured ? '1' : '0');
      fd.append('prep_time_minutes', itemForm.prep_time_minutes || 15);
      fd.append('description', itemForm.description || '');
      itemForm.variations.forEach((v, idx) => {
        fd.append(`variations[${idx}][name]`, v.name);
        fd.append(`variations[${idx}][price]`, v.price);
      });
      itemForm.addon_ids.forEach((id, idx) => fd.append(`addon_ids[${idx}]`, id));
      if (imageFile) fd.append('image', imageFile);

      if (editingItem) {
        await api.post(`/menu/items/${editingItem.id}`, fd);
        addToast('Menu item updated');
      } else {
        await api.post('/menu/items', fd);
        addToast('Menu item created');
      }
      setItemModal(false);
      loadMenu();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const deleteItem = async () => {
    if (!confirmDeleteItem) return;
    try {
      await api.delete(`/menu/items/${confirmDeleteItem.id}`);
      addToast('Menu item deleted');
      setConfirmDeleteItem(null);
      loadMenu();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCat) {
        await api.put(`/menu/categories/${editingCat.id}`, catForm);
        addToast('Category updated');
      } else {
        await api.post('/menu/categories', catForm);
        addToast('Category created');
      }
      setCatModal(false);
      loadMenu();
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  const filteredItems = catFilter === 'all' ? items : items.filter((i) => String(i.food_category_id) === catFilter);

  const itemCols = [
    {
      header: 'Dish',
      accessor: 'name',
      sortable: true,
      render: (r) => (
        <div className="d-flex align-items-center gap-2.5">
          {r.image ? (
            <img src={r.image} alt={r.name} className="rounded-3 object-fit-cover flex-shrink-0" style={{ width: 42, height: 42 }} />
          ) : (
            <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 42, height: 42, background: 'var(--panel-accent-soft)', color: 'var(--panel-accent)' }}>
              <UtensilsCrossed size={16} />
            </div>
          )}
          <div>
            <div className="fw-semibold">{r.name}</div>
            <div className="small" style={{ color: 'var(--text-muted)' }}>{r.category?.name}</div>
          </div>
        </div>
      ),
    },
    { header: 'Type', accessor: 'dietary_type', render: (r) => <StatusBadge status={r.dietary_type} /> },
    { header: 'Price', accessor: 'price', sortable: true, render: (r) => <span className="fw-bold font-mono">{formatCurrency(r.price, sym)}</span> },
    { header: 'Variations', render: (r) => (r.variations?.length ? <span className="erp-badge badge-slate">{r.variations.length} sizes</span> : 'Standard') },
    { header: 'Status', accessor: 'is_available', render: (r) => <StatusBadge status={r.is_available ? 'active' : 'inactive'} label={r.is_available ? 'Available' : 'Out of Stock'} /> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <button type="button" className="btn btn-sm btn-erp-ghost px-2" onClick={() => openEditItem(r)}><Edit2 size={14} /></button>
          <button type="button" className="btn btn-sm btn-erp-ghost px-2 text-danger" onClick={() => setConfirmDeleteItem(r)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  const catCols = [
    { header: 'Category Name', accessor: 'name', sortable: true, render: (r) => <span className="fw-semibold">{r.name}</span> },
    { header: 'Description', accessor: 'description' },
    { header: 'Dishes', accessor: 'menu_items_count', render: (r) => <span className="erp-badge badge-slate">{r.menu_items_count ?? 0}</span> },
    { header: 'Status', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} /> },
    {
      header: 'Actions',
      render: (r) => (
        <button
          type="button"
          className="btn btn-sm btn-erp-ghost px-2"
          onClick={() => {
            setEditingCat(r);
            setCatForm({ name: r.name, description: r.description || '', sort_order: r.sort_order || 0, is_active: r.is_active });
            setCatModal(true);
          }}
        >
          <Edit2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <ManagerLayout>
      <MotionPage>
        <PageHeader
          title="Menu & Category Management"
          subtitle="Configure food categories, dishes, variations, add-ons, and live POS availability."
          breadcrumbs={[{ label: 'Manager', to: '/manager/dashboard' }, { label: 'Menu' }]}
          actions={
            <div className="d-flex gap-2 flex-wrap">
              <button
                type="button"
                className="btn btn-erp-ghost btn-sm d-flex align-items-center gap-1.5"
                onClick={() => {
                  setEditingCat(null);
                  setCatForm({ name: '', description: '', sort_order: 0, is_active: true });
                  setCatModal(true);
                }}
              >
                <FolderPlus size={15} /> Add Category
              </button>
              <button type="button" className="btn btn-erp-primary btn-sm d-flex align-items-center gap-1.5" onClick={openNewItem}>
                <Plus size={15} /> Add Food Item
              </button>
            </div>
          }
        />

        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Total Dishes" value={items.length} icon={UtensilsCrossed} subtitle="Menu catalog" />
          </div>
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Available" value={items.filter((i) => i.is_available).length} icon={Sparkles} accentColor="#16A36A" subtitle="Live in POS" />
          </div>
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Categories" value={categories.length} icon={FolderPlus} subtitle="Menu sections" />
          </div>
          <div className="col-6 col-md-3">
            <StatCard variant="compact" title="Add-ons" value={addons.length} icon={Plus} accentColor="#C6A15B" subtitle="Modifiers" />
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex gap-2">
            <button
              type="button"
              className={`btn btn-sm fw-semibold ${tab === 'items' ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
              onClick={() => setTab('items')}
            >
              Food Items ({items.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm fw-semibold ${tab === 'categories' ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
              onClick={() => setTab('categories')}
            >
              Categories ({categories.length})
            </button>
          </div>

          {tab === 'items' && (
            <div className="d-flex align-items-center gap-2">
              <select
                className="form-select form-select-sm"
                style={{ width: 170 }}
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
              </select>
              <div className="btn-group btn-group-sm">
                <button type="button" className={`btn ${viewMode === 'grid' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setViewMode('grid')} title="Card Grid">
                  <LayoutGrid size={14} />
                </button>
                <button type="button" className={`btn ${viewMode === 'table' ? 'btn-erp-primary' : 'btn-erp-ghost'}`} onClick={() => setViewMode('table')} title="Table View">
                  <List size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {tab === 'items' ? (
          viewMode === 'grid' ? (
            <div className="row g-3">
              {filteredItems.map((item) => (
                <div key={item.id} className="col-sm-6 col-md-4 col-xl-3">
                  <div className="erp-card erp-card-hover h-100 d-flex flex-column overflow-hidden">
                    <div className="position-relative" style={{ height: 150, backgroundColor: 'var(--bg-surface-alt)' }}>
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-100 h-100 object-fit-cover" />
                      ) : (
                        <div className="w-100 h-100 d-flex align-items-center justify-content-center" style={{ color: 'var(--panel-accent)', opacity: 0.45 }}>
                          <UtensilsCrossed size={38} />
                        </div>
                      )}
                      <div className="position-absolute top-0 start-0 p-2">
                        <StatusBadge status={item.dietary_type} />
                      </div>
                      <div className="position-absolute top-0 end-0 p-2">
                        <StatusBadge status={item.is_available ? 'active' : 'inactive'} label={item.is_available ? 'In Stock' : 'Out'} />
                      </div>
                    </div>
                    <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
                      <div>
                        <div className="small fw-semibold text-uppercase" style={{ color: 'var(--panel-accent)', fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                          {item.category?.name || 'Menu'}
                        </div>
                        <h6 className="fw-bold font-display mt-1 mb-1">{item.name}</h6>
                        {item.description && (
                          <p className="small mb-2 text-truncate" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="pt-2 border-top d-flex align-items-center justify-content-between" style={{ borderColor: 'var(--border-subtle)' }}>
                        <div>
                          <div className="fw-bold font-mono" style={{ color: 'var(--text-primary)' }}>
                            {formatCurrency(item.price, sym)}
                          </div>
                          <div className="d-flex align-items-center gap-1" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                            <Clock size={11} /> {item.prep_time_minutes || 15}m
                            {item.variations?.length > 0 && ` • ${item.variations.length} sizes`}
                          </div>
                        </div>
                        <div className="d-flex gap-1">
                          <button type="button" className="btn btn-sm btn-erp-ghost px-2" onClick={() => openEditItem(item)}><Edit2 size={14} /></button>
                          <button type="button" className="btn btn-sm btn-erp-ghost px-2 text-danger" onClick={() => setConfirmDeleteItem(item)}><Trash2 size={14} /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <DataTable columns={itemCols} data={filteredItems} loading={loading} searchPlaceholder="Search menu items..." />
          )
        ) : (
          <DataTable columns={catCols} data={categories} loading={loading} searchPlaceholder="Search categories..." />
        )}

        {/* Food Item Modal */}
        <Modal open={itemModal} onClose={() => setItemModal(false)} title={editingItem ? 'Edit Food Item' : 'Add Food Item'} size="lg">
          <form onSubmit={saveItem}>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Item Name</label>
                <input className="form-control" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Category</label>
                <select className="form-select" value={itemForm.food_category_id} onChange={(e) => setItemForm({ ...itemForm, food_category_id: e.target.value })} required>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Price ({sym})</label>
                <input type="number" step="0.01" className="form-control" value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} required />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Cost Price ({sym})</label>
                <input type="number" step="0.01" className="form-control" value={itemForm.cost_price} onChange={(e) => setItemForm({ ...itemForm, cost_price: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Dietary</label>
                <select className="form-select" value={itemForm.dietary_type} onChange={(e) => setItemForm({ ...itemForm, dietary_type: e.target.value })}>
                  <option value="veg">Veg</option>
                  <option value="non_veg">Non-Veg</option>
                  <option value="vegan">Vegan</option>
                  <option value="egg">Egg</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Prep Time (min)</label>
                <input type="number" className="form-control" value={itemForm.prep_time_minutes} onChange={(e) => setItemForm({ ...itemForm, prep_time_minutes: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Description</label>
                <textarea className="form-control" rows={2} value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Dish Image</label>
                <div className="d-flex align-items-center gap-2.5">
                  {(imageFile || editingItem?.image) && (
                    <img
                      src={imageFile ? URL.createObjectURL(imageFile) : editingItem.image}
                      alt="Dish preview"
                      className="rounded-3 object-fit-cover flex-shrink-0 border"
                      style={{ width: 44, height: 44, borderColor: 'var(--border-color)' }}
                    />
                  )}
                  <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                </div>
              </div>
              <div className="col-md-6 d-flex align-items-end gap-4">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" checked={itemForm.is_available} onChange={(e) => setItemForm({ ...itemForm, is_available: e.target.checked })} id="availCheck" />
                  <label className="form-check-label small" htmlFor="availCheck">Available in POS</label>
                </div>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" checked={itemForm.is_featured} onChange={(e) => setItemForm({ ...itemForm, is_featured: e.target.checked })} id="featCheck" />
                  <label className="form-check-label small" htmlFor="featCheck">Featured</label>
                </div>
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small fw-semibold">Variations (Sizes / Portions)</span>
                <button
                  type="button"
                  className="btn btn-sm btn-erp-ghost"
                  onClick={() => setItemForm({ ...itemForm, variations: [...itemForm.variations, { name: '', price: itemForm.price || 0 }] })}
                >
                  + Add Variation
                </button>
              </div>
              {itemForm.variations.map((v, idx) => (
                <div key={idx} className="row g-2 mb-2">
                  <div className="col-6">
                    <input className="form-control form-control-sm" placeholder="e.g. 12 inch / Large" value={v.name} onChange={(e) => {
                      const next = [...itemForm.variations];
                      next[idx].name = e.target.value;
                      setItemForm({ ...itemForm, variations: next });
                    }} required />
                  </div>
                  <div className="col-4">
                    <input type="number" step="0.01" className="form-control form-control-sm" value={v.price} onChange={(e) => {
                      const next = [...itemForm.variations];
                      next[idx].price = e.target.value;
                      setItemForm({ ...itemForm, variations: next });
                    }} required />
                  </div>
                  <div className="col-2">
                    <button type="button" className="btn btn-sm btn-outline-danger w-100" onClick={() => setItemForm({ ...itemForm, variations: itemForm.variations.filter((_, i) => i !== idx) })}>Remove</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-3">
              <div className="small fw-semibold mb-2">Applicable Add-ons</div>
              <div className="d-flex flex-wrap gap-3">
                {addons.map((a) => (
                  <label key={a.id} className="small d-flex align-items-center gap-1.5">
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={itemForm.addon_ids.includes(a.id)}
                      onChange={() => {
                        const next = itemForm.addon_ids.includes(a.id)
                          ? itemForm.addon_ids.filter((x) => x !== a.id)
                          : [...itemForm.addon_ids, a.id];
                        setItemForm({ ...itemForm, addon_ids: next });
                      }}
                    />
                    {a.name} (+{sym}{a.price})
                  </label>
                ))}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-erp-ghost" onClick={() => setItemModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-erp-primary">Save Food Item</button>
            </div>
          </form>
        </Modal>

        {/* Category Modal */}
        <Modal open={catModal} onClose={() => setCatModal(false)} title={editingCat ? 'Edit Category' : 'Add Category'}>
          <form onSubmit={saveCategory}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Category Name</label>
              <input className="form-control" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Description</label>
              <textarea className="form-control" rows={2} value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
            </div>
            <div className="form-check form-switch mb-3">
              <input className="form-check-input" type="checkbox" checked={catForm.is_active} onChange={(e) => setCatForm({ ...catForm, is_active: e.target.checked })} id="catAct" />
              <label className="form-check-label small" htmlFor="catAct">Active</label>
            </div>
            <button type="submit" className="btn btn-erp-primary">Save Category</button>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(confirmDeleteItem)}
          onClose={() => setConfirmDeleteItem(null)}
          onConfirm={deleteItem}
          title="Delete Menu Item"
          message={`Are you sure you want to remove "${confirmDeleteItem?.name}" from the menu?`}
          confirmLabel="Delete Item"
          variant="danger"
        />
      </MotionPage>
    </ManagerLayout>
  );
}
