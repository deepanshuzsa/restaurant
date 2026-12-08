import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  History,
  LogOut,
  Minus,
  Moon,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Sun,
  Trash2,
  UserPlus,
  UtensilsCrossed,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency, formatDateTime, getApiError } from '../../utils/format';
import Modal from '../../components/common/Modal';

export default function PosTerminalPage() {
  const { user, settings, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const sym = settings?.currency_symbol || '₹';

  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');

  // Cart & Order state
  const [orderType, setOrderType] = useState('dine_in');
  const [tableId, setTableId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('Walk-in Guest');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [cart, setCart] = useState([]);
  const [discountType, setDiscountType] = useState('none');
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [payNow, setPayNow] = useState(true);
  const [paidInput, setPaidInput] = useState('');
  const [txRef, setTxRef] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Modals
  const [configItem, setConfigItem] = useState(null);
  const [selVar, setSelVar] = useState(null);
  const [selAddons, setSelAddons] = useState([]);
  const [itemNote, setItemNote] = useState('');
  const [custModal, setCustModal] = useState(false);
  const [newCust, setNewCust] = useState({ name: '', phone: '', email: '' });
  const [receiptOrder, setReceiptOrder] = useState(null);

  const loadPosData = async () => {
    const [cRes, mRes, tRes, cuRes] = await Promise.all([
      api.get('/menu/categories', { params: { active_only: true } }),
      api.get('/menu/items'),
      api.get('/tables', { params: { active_only: true } }),
      api.get('/orders/customers'),
    ]);
    setCategories(cRes.data.categories || []);
    setMenuItems(mRes.data.items || []);
    setTables(tRes.data.tables || []);
    setCustomers(cuRes.data.customers || []);
  };

  useEffect(() => {
    loadPosData();
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (activeCat !== 'all' && item.food_category_id !== activeCat) return false;
      if (search.trim() && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [menuItems, activeCat, search]);

  const handleItemClick = (item) => {
    if (!item.is_available) {
      addToast(`${item.name} is out of stock`, 'warning');
      return;
    }
    if ((item.variations && item.variations.length > 0) || (item.addons && item.addons.length > 0)) {
      setConfigItem(item);
      setSelVar(item.variations?.find((v) => v.is_default) || item.variations?.[0] || null);
      setSelAddons([]);
      setItemNote('');
    } else {
      addToCart(item, null, [], '');
    }
  };

  const addToCart = (item, variation, addons, notes) => {
    const unitPrice = Number(variation ? variation.price : item.price);
    const addonsTotal = addons.reduce((acc, a) => acc + Number(a.price), 0);
    const key = `${item.id}-${variation?.id || 'base'}-${addons.map((a) => a.id).sort().join(',')}-${notes}`;

    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) => (c.key === key ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [
        ...prev,
        {
          key,
          menu_item_id: item.id,
          name: item.name,
          menu_item_variation_id: variation?.id || null,
          variation_name: variation?.name || null,
          unit_price: unitPrice,
          addons,
          addons_total: addonsTotal,
          quantity: 1,
          notes,
        },
      ];
    });
    setConfigItem(null);
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, c) => sum + (c.unit_price + c.addons_total) * c.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const val = Number(discountValue || 0);
    if (discountType === 'percentage') return Math.round((subtotal * Math.min(100, Math.max(0, val))) / 100 * 100) / 100;
    if (discountType === 'fixed') return Math.min(subtotal, Math.max(0, val));
    return 0;
  }, [subtotal, discountType, discountValue]);

  const taxRate = settings?.tax_enabled ? Number(settings?.tax_rate || 0) : 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round((taxable * taxRate) / 100 * 100) / 100;
  const grandTotal = Math.round((taxable + taxAmount) * 100) / 100;

  const clearCart = () => {
    if (cart.length === 0) return;
    if (window.confirm('Clear all items from the current order cart?')) {
      setCart([]);
      setDiscountType('none');
      setDiscountValue(0);
    }
  };

  const submitOrder = async () => {
    if (cart.length === 0) {
      addToast('Add at least one item to the cart', 'warning');
      return;
    }
    if (orderType === 'dine_in' && !tableId) {
      addToast('Please select a table for Dine-In order', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payAmount = paidInput ? Number(paidInput) : grandTotal;
      const payload = {
        order_type: orderType,
        order_source: 'pos',
        restaurant_table_id: orderType === 'dine_in' ? Number(tableId) : null,
        customer_id: customerId ? Number(customerId) : null,
        customer_name: customerName || 'Walk-in Guest',
        customer_phone: customerPhone || null,
        delivery_address: orderType === 'delivery' ? deliveryAddress : null,
        discount_type: discountType,
        discount_value: Number(discountValue || 0),
        items: cart.map((c) => ({
          menu_item_id: c.menu_item_id,
          menu_item_variation_id: c.menu_item_variation_id,
          quantity: c.quantity,
          notes: c.notes || null,
          addons: c.addons.map((a) => ({ menu_addon_id: a.id, quantity: 1 })),
        })),
        payment: payNow
          ? {
              payment_method: paymentMethod,
              amount: payAmount,
              transaction_reference: txRef || null,
            }
          : null,
      };

      const { data } = await api.post('/orders', payload);
      addToast(`Order ${data.order.order_number} placed!`);
      setReceiptOrder(data.order);
      setCart([]);
      setTableId('');
      setDiscountType('none');
      setDiscountValue(0);
      setPaidInput('');
      setTxRef('');
      loadPosData();
    } catch (err) {
      addToast(getApiError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const createCustomer = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/orders/customers', newCust);
      setCustomers((prev) => [...prev, data.customer]);
      setCustomerId(data.customer.id);
      setCustomerName(data.customer.name);
      setCustomerPhone(data.customer.phone);
      setCustModal(false);
      setNewCust({ name: '', phone: '', email: '' });
      addToast('Customer added');
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  return (
    <div className="panel-pos min-vh-100 d-flex flex-column" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      {/* Dedicated POS Top Bar */}
      <header className="erp-topbar px-3">
        <div className="d-flex align-items-center gap-3">
          <div className="d-flex align-items-center gap-2">
            <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36, background: '#E98A36', color: '#fff' }}>
              <UtensilsCrossed size={18} />
            </div>
            <div>
              <div className="fw-bold font-display lh-1">{settings?.restaurant_name || 'Aurelia Bistro'}</div>
              <span className="small text-muted" style={{ fontSize: '0.72rem' }}>POS Terminal • {user?.name}</span>
            </div>
          </div>
          <Link to="/pos/orders" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
            <History size={15} /> Order History
          </Link>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button type="button" className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </header>

      {/* Split Workspace */}
      <div className="container-fluid flex-grow-1 p-3">
        <div className="row g-3 h-100">
          {/* LEFT: Menu & Categories */}
          <div className="col-lg-7 col-xl-8 d-flex flex-column">
            <div className="erp-card p-3 mb-3">
              <div className="row g-2 align-items-center">
                <div className="col-md-5">
                  <div className="position-relative">
                    <Search size={16} className="position-absolute top-50 translate-middle-y text-muted" style={{ left: 12 }} />
                    <input
                      ref={searchRef}
                      type="text"
                      className="form-control ps-5"
                      placeholder="Search menu items... (Press /)"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-7 d-flex gap-2 overflow-auto pb-1">
                  <button
                    type="button"
                    className={`btn btn-sm flex-shrink-0 fw-semibold px-3 ${activeCat === 'all' ? 'btn-erp-primary' : 'btn-outline-secondary'}`}
                    onClick={() => setActiveCat('all')}
                  >
                    All Items
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`btn btn-sm flex-shrink-0 fw-semibold px-3 ${activeCat === c.id ? 'btn-erp-primary' : 'btn-outline-secondary'}`}
                      onClick={() => setActiveCat(c.id)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="row g-3 overflow-auto" style={{ maxHeight: 'calc(100vh - 190px)' }}>
              {filteredItems.map((item) => (
                <div key={item.id} className="col-6 col-sm-4 col-xl-3">
                  <button
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`erp-card erp-card-hover w-100 text-start p-3 h-100 d-flex flex-column justify-content-between border ${!item.is_available ? 'opacity-50' : ''}`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span
                          className="rounded-circle d-inline-block"
                          style={{
                            width: 10,
                            height: 10,
                            backgroundColor: item.dietary_type === 'non_veg' ? '#DC4545' : '#16A36A',
                          }}
                          title={item.dietary_type}
                        />
                        <span className="small text-muted">{item.prep_time_minutes}m</span>
                      </div>
                      <div className="fw-bold mb-1" style={{ fontSize: '0.94rem' }}>{item.name}</div>
                      <div className="small text-muted text-truncate">{item.category?.name}</div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="fw-bold fs-6" style={{ color: '#E98A36' }}>{formatCurrency(item.price, sym)}</span>
                      {!item.is_available ? (
                        <span className="badge bg-danger">Sold Out</span>
                      ) : (
                        <span className="badge rounded-pill" style={{ background: 'var(--panel-accent-soft)', color: '#E98A36' }}>+ Add</span>
                      )}
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Cart & Billing Dock */}
          <div className="col-lg-5 col-xl-4">
            <div className="erp-card p-3 d-flex flex-column h-100" style={{ minHeight: 'calc(100vh - 105px)' }}>
              {/* Order Type Tabs */}
              <div className="btn-group w-100 mb-3">
                {[
                  ['dine_in', 'Dine-In'],
                  ['takeaway', 'Takeaway'],
                  ['delivery', 'Delivery'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`btn btn-sm fw-semibold ${orderType === val ? 'btn-erp-primary' : 'btn-outline-secondary'}`}
                    onClick={() => setOrderType(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Table & Customer */}
              <div className="row g-2 mb-3">
                {orderType === 'dine_in' && (
                  <div className="col-6">
                    <select className="form-select form-select-sm" value={tableId} onChange={(e) => setTableId(e.target.value)}>
                      <option value="">Select Table *</option>
                      {tables.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.table_number} ({t.status})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className={orderType === 'dine_in' ? 'col-6' : 'col-12'}>
                  <div className="input-group input-group-sm">
                    <select
                      className="form-select form-select-sm"
                      value={customerId}
                      onChange={(e) => {
                        const c = customers.find((x) => String(x.id) === e.target.value);
                        setCustomerId(e.target.value);
                        setCustomerName(c ? c.name : 'Walk-in Guest');
                        setCustomerPhone(c ? c.phone : '');
                      }}
                    >
                      <option value="">Walk-in Guest</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                      ))}
                    </select>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => setCustModal(true)} title="Quick Add Customer">
                      <UserPlus size={14} />
                    </button>
                  </div>
                </div>
                {orderType === 'delivery' && (
                  <div className="col-12">
                    <input className="form-control form-control-sm" placeholder="Delivery Address (Phase 2 ready)" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
                  </div>
                )}
              </div>

              {/* Cart Items */}
              <div className="flex-grow-1 overflow-auto border-top border-bottom py-2 mb-3" style={{ borderColor: 'var(--border-color)', maxHeight: 280 }}>
                {cart.length === 0 ? (
                  <div className="text-center py-5 text-muted small">
                    <ShoppingCart size={28} className="mb-2 opacity-50" />
                    <div>Tap food items on the left to build order</div>
                  </div>
                ) : (
                  cart.map((c) => (
                    <div key={c.key} className="d-flex justify-content-between align-items-center py-2 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="me-2" style={{ minWidth: 0 }}>
                        <div className="fw-semibold small text-truncate">
                          {c.name} {c.variation_name ? `(${c.variation_name})` : ''}
                        </div>
                        {c.addons.length > 0 && (
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>+ {c.addons.map((a) => a.name).join(', ')}</div>
                        )}
                        {c.notes && <div className="text-warning" style={{ fontSize: '0.72rem' }}>Note: {c.notes}</div>}
                        <div className="small fw-medium">{formatCurrency((c.unit_price + c.addons_total) * c.quantity, sym)}</div>
                      </div>
                      <div className="d-flex align-items-center gap-1 flex-shrink-0">
                        <button type="button" className="btn btn-sm btn-outline-secondary p-1" onClick={() => updateQty(c.key, -1)}><Minus size={13} /></button>
                        <span className="px-2 fw-bold small">{c.quantity}</span>
                        <button type="button" className="btn btn-sm btn-outline-secondary p-1" onClick={() => updateQty(c.key, 1)}><Plus size={13} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Totals & Discount */}
              <div className="row g-2 mb-2 align-items-center">
                <div className="col-6">
                  <select className="form-select form-select-sm" value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                    <option value="none">No Discount</option>
                    <option value="percentage">Discount %</option>
                    <option value="fixed">Discount {sym}</option>
                  </select>
                </div>
                <div className="col-6">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    disabled={discountType === 'none'}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="Value"
                  />
                </div>
              </div>

              <div className="small mb-3">
                <div className="d-flex justify-content-between"><span>Subtotal</span><span>{formatCurrency(subtotal, sym)}</span></div>
                {discountAmount > 0 && <div className="d-flex justify-content-between text-success"><span>Discount</span><span>-{formatCurrency(discountAmount, sym)}</span></div>}
                <div className="d-flex justify-content-between"><span>{settings?.tax_name || 'Tax'} ({taxRate}%)</span><span>{formatCurrency(taxAmount, sym)}</span></div>
                <div className="d-flex justify-content-between fs-5 fw-bold mt-1 pt-1 border-top">
                  <span>Grand Total</span>
                  <span style={{ color: '#E98A36' }}>{formatCurrency(grandTotal, sym)}</span>
                </div>
              </div>

              {/* Payment Controls */}
              <div className="p-2 rounded-3 border mb-3" style={{ borderColor: 'var(--border-color)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold">Payment Method</span>
                  <div className="form-check form-switch mb-0">
                    <input className="form-check-input" type="checkbox" checked={payNow} onChange={(e) => setPayNow(e.target.checked)} id="payNowSwitch" />
                    <label className="form-check-label small" htmlFor="payNowSwitch">Collect Now</label>
                  </div>
                </div>
                {payNow && (
                  <>
                    <div className="btn-group w-100 mb-2">
                      {['cash', 'upi', 'card', 'other'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`btn btn-sm text-uppercase fw-semibold ${paymentMethod === m ? 'btn-dark' : 'btn-outline-secondary'}`}
                          onClick={() => setPaymentMethod(m)}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <div className="row g-2">
                      <div className="col-6">
                        <input type="number" step="0.01" className="form-control form-control-sm" placeholder={`Amount (${grandTotal})`} value={paidInput} onChange={(e) => setPaidInput(e.target.value)} />
                      </div>
                      <div className="col-6">
                        <input className="form-control form-control-sm" placeholder="Ref / UPI ID (opt)" value={txRef} onChange={(e) => setTxRef(e.target.value)} />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-danger" onClick={clearCart} title="Clear Cart">
                  <Trash2 size={18} />
                </button>
                <button
                  type="button"
                  disabled={submitting || cart.length === 0}
                  className="btn btn-erp-primary flex-grow-1 py-2 fw-bold d-flex align-items-center justify-content-center gap-2"
                  onClick={submitOrder}
                >
                  <CreditCard size={18} />
                  {submitting ? 'Processing...' : `Place Order • ${formatCurrency(grandTotal, sym)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Item Variation / Addons Modal */}
      <Modal open={Boolean(configItem)} onClose={() => setConfigItem(null)} title={configItem?.name}>
        {configItem && (
          <div>
            {configItem.variations?.length > 0 && (
              <div className="mb-3">
                <div className="small fw-bold mb-2">Select Portion / Size</div>
                <div className="d-flex flex-wrap gap-2">
                  {configItem.variations.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`btn btn-sm ${selVar?.id === v.id ? 'btn-erp-primary' : 'btn-outline-secondary'}`}
                      onClick={() => setSelVar(v)}
                    >
                      {v.name} — {formatCurrency(v.price, sym)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {configItem.addons?.length > 0 && (
              <div className="mb-3">
                <div className="small fw-bold mb-2">Add-ons</div>
                {configItem.addons.map((a) => (
                  <label key={a.id} className="d-flex justify-content-between py-1 small">
                    <span>
                      <input
                        type="checkbox"
                        className="form-check-input me-2"
                        checked={selAddons.some((x) => x.id === a.id)}
                        onChange={() =>
                          setSelAddons((prev) =>
                            prev.some((x) => x.id === a.id) ? prev.filter((x) => x.id !== a.id) : [...prev, a]
                          )
                        }
                      />
                      {a.name}
                    </span>
                    <span className="fw-semibold">+{formatCurrency(a.price, sym)}</span>
                  </label>
                ))}
              </div>
            )}
            <div className="mb-3">
              <label className="form-label small fw-bold">Kitchen Notes</label>
              <input className="form-control form-control-sm" placeholder="e.g., Extra spicy, no onion" value={itemNote} onChange={(e) => setItemNote(e.target.value)} />
            </div>
            <button type="button" className="btn btn-erp-primary w-100" onClick={() => addToCart(configItem, selVar, selAddons, itemNote)}>
              Add to Order
            </button>
          </div>
        )}
      </Modal>

      {/* Quick Customer Modal */}
      <Modal open={custModal} onClose={() => setCustModal(false)} title="Quick Add Customer">
        <form onSubmit={createCustomer}>
          <div className="mb-2"><label className="form-label small fw-semibold">Name</label><input className="form-control" value={newCust.name} onChange={(e) => setNewCust({ ...newCust, name: e.target.value })} required /></div>
          <div className="mb-2"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={newCust.phone} onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })} required /></div>
          <div className="mb-3"><label className="form-label small fw-semibold">Email (optional)</label><input type="email" className="form-control" value={newCust.email} onChange={(e) => setNewCust({ ...newCust, email: e.target.value })} /></div>
          <button type="submit" className="btn btn-erp-primary">Save Customer</button>
        </form>
      </Modal>

      {/* Print-Friendly Receipt Modal */}
      <Modal open={Boolean(receiptOrder)} onClose={() => setReceiptOrder(null)} title="Order Receipt & Invoice">
        {receiptOrder && (
          <div>
            <div id="printable-receipt" className="p-3 border rounded-3 bg-white text-dark">
              <div className="text-center border-bottom pb-2 mb-2">
                <h5 className="fw-bold mb-0">{settings?.restaurant_name || 'Aurelia Bistro & Kitchen'}</h5>
                <div className="small">{settings?.address} • {settings?.phone}</div>
                <div className="small fw-semibold mt-1">INVOICE: {receiptOrder.invoice_number}</div>
                <div className="small">Order: {receiptOrder.order_number} • {formatDateTime(receiptOrder.created_at)}</div>
              </div>
              <div className="small mb-2">
                <div>Customer: {receiptOrder.customer_name}</div>
                <div>Type: {receiptOrder.order_type?.replace('_', ' ').toUpperCase()} {receiptOrder.table ? `• Table ${receiptOrder.table.table_number}` : ''}</div>
              </div>
              <table className="table table-sm small mb-2">
                <thead><tr><th>Item</th><th className="text-center">Qty</th><th className="text-end">Total</th></tr></thead>
                <tbody>
                  {(receiptOrder.items || []).map((it) => (
                    <tr key={it.id}>
                      <td>{it.item_name} {it.variation_name ? `(${it.variation_name})` : ''}</td>
                      <td className="text-center">{it.quantity}</td>
                      <td className="text-end">{formatCurrency(it.line_total, sym)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-top pt-2 small">
                <div className="d-flex justify-content-between"><span>Subtotal</span><span>{formatCurrency(receiptOrder.subtotal, sym)}</span></div>
                {Number(receiptOrder.discount_amount) > 0 && <div className="d-flex justify-content-between"><span>Discount</span><span>-{formatCurrency(receiptOrder.discount_amount, sym)}</span></div>}
                <div className="d-flex justify-content-between"><span>{settings?.tax_name || 'Tax'} ({receiptOrder.tax_rate}%)</span><span>{formatCurrency(receiptOrder.tax_amount, sym)}</span></div>
                <div className="d-flex justify-content-between fw-bold fs-6 mt-1"><span>Grand Total</span><span>{formatCurrency(receiptOrder.grand_total, sym)}</span></div>
                <div className="d-flex justify-content-between mt-1"><span>Paid ({receiptOrder.payment_status.toUpperCase()})</span><span>{formatCurrency(receiptOrder.paid_amount, sym)}</span></div>
              </div>
              <div className="text-center small mt-3 pt-2 border-top">
                {settings?.invoice_footer || 'Thank you for dining with us!'}
              </div>
            </div>
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button type="button" className="btn btn-outline-secondary" onClick={() => setReceiptOrder(null)}>Close</button>
              <button type="button" className="btn btn-erp-primary d-flex align-items-center gap-2" onClick={() => window.print()}>
                <Printer size={16} /> Print Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
