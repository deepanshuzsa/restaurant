import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  CreditCard,
  History,
  LogOut,
  Minus,
  Moon,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Sparkles,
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
import ConfirmDialog from '../../components/common/ConfirmDialog';
import NotificationBell from '../../components/common/NotificationBell';

export default function PosTerminalPage() {
  const { user, settings, logout, roleSlug } = useAuth();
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
  const [dietFilter, setDietFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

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
      if (dietFilter !== 'all' && item.dietary_type !== dietFilter) return false;
      if (search.trim() && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [menuItems, activeCat, dietFilter, search]);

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
    setConfirmClear(true);
  };

  const confirmClearCart = () => {
    setCart([]);
    setDiscountType('none');
    setDiscountValue(0);
    setConfirmClear(false);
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

  const totalQty = cart.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <div className="panel-pos min-vh-100 d-flex flex-column" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      {/* Dedicated POS Top Bar */}
      <header
        className="px-3 px-md-4 py-2.5 d-flex align-items-center justify-content-between gap-2 border-bottom sticky-top"
        style={{
          background: 'linear-gradient(90deg, #18181B 0%, #2C121B 60%, #18181B 100%)',
          borderColor: 'rgba(231, 201, 139, 0.16)',
          color: '#FAF8F3',
          zIndex: 1020,
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <div className="d-flex align-items-center gap-2.5">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center shadow-sm"
              style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #EA580C 0%, #881337 100%)', color: '#FAF8F3' }}
            >
              <UtensilsCrossed size={19} />
            </div>
            <div>
              <div className="fw-bold font-display lh-1" style={{ fontSize: '1.02rem' }}>
                {settings?.restaurant_name || 'Aurelia Bistro'}
              </div>
              <div className="d-flex align-items-center gap-1 mt-0.5" style={{ fontSize: '0.72rem', color: '#E7C98B' }}>
                <Sparkles size={11} /> POS Terminal • {user?.name}
              </div>
            </div>
          </div>
          {['super_admin', 'restaurant_manager'].includes(roleSlug) && (
            <Link
              to={roleSlug === 'super_admin' ? '/admin/dashboard' : '/manager/dashboard'}
              className="btn btn-sm d-none d-md-inline-flex align-items-center gap-1.5 text-light"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}
            >
              <ArrowLeft size={14} /> Dashboard
            </Link>
          )}
          <Link
            to="/pos/orders"
            className="btn btn-sm d-flex align-items-center gap-1.5 text-light"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}
          >
            <History size={14} /> Order History
          </Link>
        </div>

        <div className="d-flex align-items-center gap-2">
          <NotificationBell accentColor="#FB923C" />
          <button
            type="button"
            className="btn btn-sm text-light"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}
            onClick={toggleTheme}
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1.5"
            style={{ background: 'rgba(220, 69, 69, 0.2)', border: '1px solid rgba(220, 69, 69, 0.35)', color: '#FCA5A5' }}
            onClick={() => { logout(); navigate('/pos'); }}
          >
            <LogOut size={14} /> <span className="d-none d-sm-inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Split Workspace */}
      <div className="container-fluid flex-grow-1 p-3 p-md-4">
        <div className="row g-3 h-100">
          {/* LEFT: Search, Categories & Food Product Cards */}
          <div className="col-lg-7 col-xl-8 d-flex flex-column">
            <div className="erp-card p-3 mb-3">
              <div className="row g-2 align-items-center">
                <div className="col-md-4">
                  <div className="position-relative">
                    <Search size={16} className="position-absolute top-50 translate-middle-y" style={{ left: 13, color: 'var(--text-muted)' }} />
                    <input
                      ref={searchRef}
                      type="text"
                      className="form-control ps-5"
                      placeholder="Search menu... (Press /)"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-8 d-flex align-items-center gap-2 flex-wrap">
                  <div className="d-flex gap-1 border-end pe-2 flex-shrink-0" style={{ borderColor: 'var(--border-color)' }}>
                    {[
                      ['all', 'All'],
                      ['veg', 'Veg'],
                      ['non_veg', 'Non-Veg'],
                    ].map(([dVal, dLabel]) => (
                      <button
                        key={dVal}
                        type="button"
                        className={`erp-filter-pill ${dietFilter === dVal ? 'active' : ''}`}
                        onClick={() => setDietFilter(dVal)}
                      >
                        {dLabel}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm flex-shrink-0 fw-semibold px-3 py-2 rounded-pill ${activeCat === 'all' ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
                    onClick={() => setActiveCat('all')}
                  >
                    All Items
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`btn btn-sm flex-shrink-0 fw-semibold px-3 py-2 rounded-pill ${activeCat === c.id ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
                      onClick={() => setActiveCat(c.id)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="row g-3">
              {filteredItems.map((item) => (
                <div key={item.id} className="col-6 col-sm-4 col-xl-3">
                  <button
                    type="button"
                    disabled={!item.is_available}
                    onClick={() => handleItemClick(item)}
                    className="erp-pos-tile w-100 text-start p-0 h-100 d-flex flex-column justify-content-between overflow-hidden"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <div className="position-relative w-100 flex-shrink-0" style={{ height: 112, backgroundColor: 'var(--bg-surface-alt)' }}>
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="d-block w-100 h-100 object-fit-cover"
                          style={{ height: 112 }}
                        />
                      ) : (
                        <div
                          className="w-100 h-100 d-flex flex-column align-items-center justify-content-center"
                          style={{
                            background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.14) 0%, rgba(136, 19, 55, 0.12) 100%)',
                            color: '#EA580C',
                          }}
                        >
                          <UtensilsCrossed size={24} className="mb-1 opacity-75" />
                          <span className="fw-bold font-display text-uppercase" style={{ fontSize: '0.68rem', letterSpacing: '0.08em', opacity: 0.85 }}>
                            {item.category?.name || 'Kitchen Item'}
                          </span>
                        </div>
                      )}
                      <span
                        className="position-absolute top-0 start-0 m-2 rounded-circle border border-white"
                        style={{
                          width: 11,
                          height: 11,
                          backgroundColor: item.dietary_type === 'non_veg' ? '#DC4545' : '#16A36A',
                        }}
                        title={item.dietary_type}
                      />
                      <span
                        className="position-absolute bottom-0 end-0 m-2 px-2 py-0.5 rounded-pill small d-inline-flex align-items-center gap-1"
                        style={{ background: 'rgba(17, 24, 39, 0.78)', color: '#FAF8F3', fontSize: '0.68rem' }}
                      >
                        <Clock size={10} /> {item.prep_time_minutes || 15}m
                      </span>
                    </div>

                    <div className="p-2.5 d-flex flex-column flex-grow-1 justify-content-between w-100">
                      <div>
                        <div className="fw-bold mb-0.5" style={{ fontSize: '0.9rem', lineHeight: 1.25 }}>{item.name}</div>
                        <div className="text-truncate" style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{item.category?.name}</div>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                        <span className="fw-bold font-mono" style={{ color: '#EA580C', fontSize: '0.95rem' }}>{formatCurrency(item.price, sym)}</span>
                        {!item.is_available ? (
                          <span className="erp-badge badge-danger" style={{ fontSize: '0.65rem' }}>Sold Out</span>
                        ) : (
                          <span className="erp-badge" style={{ background: 'var(--panel-accent-soft)', color: '#EA580C', fontSize: '0.7rem' }}>+ Add</span>
                        )}
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Premium Order Cart & Billing Dock */}
          <div className="col-lg-5 col-xl-4">
            <div className="erp-card-elevated p-3 p-md-4 d-flex flex-column h-100" style={{ minHeight: 'calc(100vh - 115px)', backgroundColor: 'var(--bg-surface)' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="d-flex align-items-center gap-2">
                  <ShoppingCart size={18} style={{ color: '#EA580C' }} />
                  <h6 className="fw-bold font-display mb-0">Current Order</h6>
                </div>
                <span className="erp-badge badge-gold">{totalQty} items</span>
              </div>

              {/* Order Type Pills */}
              <div className="d-flex gap-2 mb-3">
                {[
                  ['dine_in', 'Dine-In'],
                  ['takeaway', 'Takeaway'],
                  ['delivery', 'Delivery'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`btn btn-sm fw-semibold flex-grow-1 py-2 ${orderType === val ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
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
                    <button type="button" className="btn btn-erp-ghost" onClick={() => setCustModal(true)} title="Quick Add Customer">
                      <UserPlus size={14} />
                    </button>
                  </div>
                </div>
                {orderType === 'delivery' && (
                  <div className="col-12">
                    <input className="form-control form-control-sm" placeholder="Delivery Address" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
                  </div>
                )}
              </div>

              {/* Cart Items */}
              <div className="flex-grow-1 overflow-auto border-top border-bottom py-2 mb-3" style={{ borderColor: 'var(--border-color)', maxHeight: 270 }}>
                {cart.length === 0 ? (
                  <div className="text-center py-5 small" style={{ color: 'var(--text-secondary)' }}>
                    <ShoppingCart size={32} className="mb-2 opacity-75" />
                    <div>Tap food items on the left to build order</div>
                  </div>
                ) : (
                  cart.map((c) => (
                    <div key={c.key} className="d-flex justify-content-between align-items-center py-2.5 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="me-2" style={{ minWidth: 0 }}>
                        <div className="fw-semibold small text-truncate">
                          {c.name} {c.variation_name ? `(${c.variation_name})` : ''}
                        </div>
                        {c.addons.length > 0 && (
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>+ {c.addons.map((a) => a.name).join(', ')}</div>
                        )}
                        {c.notes && <div className="text-warning" style={{ fontSize: '0.72rem' }}>Note: {c.notes}</div>}
                        <div className="small fw-bold font-mono mt-0.5" style={{ color: '#EA580C' }}>
                          {formatCurrency((c.unit_price + c.addons_total) * c.quantity, sym)}
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-1 flex-shrink-0">
                        <button type="button" className="btn btn-sm btn-erp-ghost px-2 py-1" onClick={() => updateQty(c.key, -1)}><Minus size={14} /></button>
                        <span className="px-2 fw-bold font-mono small">{c.quantity}</span>
                        <button type="button" className="btn btn-sm btn-erp-ghost px-2 py-1" onClick={() => updateQty(c.key, 1)}><Plus size={14} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Discount */}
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

              {/* Billing Summary */}
              <div className="p-2.5 rounded-3 mb-3 small" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                  <span className="font-mono fw-medium">{formatCurrency(subtotal, sym)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="d-flex justify-content-between text-success mb-1">
                    <span>Discount</span>
                    <span className="font-mono">-{formatCurrency(discountAmount, sym)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>{settings?.tax_name || 'Tax'} ({taxRate}%)</span>
                  <span className="font-mono fw-medium">{formatCurrency(taxAmount, sym)}</span>
                </div>
                <div className="d-flex justify-content-between fs-5 fw-bold mt-2 pt-2 border-top" style={{ borderColor: 'var(--border-color)' }}>
                  <span className="font-display">Grand Total</span>
                  <span className="font-mono" style={{ color: '#EA580C' }}>{formatCurrency(grandTotal, sym)}</span>
                </div>
              </div>

              {/* Payment Controls */}
              <div className="p-2.5 rounded-3 border mb-3" style={{ borderColor: 'var(--border-color)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold">Payment Method</span>
                  <div className="form-check form-switch mb-0">
                    <input className="form-check-input" type="checkbox" checked={payNow} onChange={(e) => setPayNow(e.target.checked)} id="payNowSwitch" />
                    <label className="form-check-label small" htmlFor="payNowSwitch">Collect Now</label>
                  </div>
                </div>
                {payNow && (
                  <>
                    <div className="d-flex gap-1.5 mb-2">
                      {['cash', 'upi', 'card', 'other'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`btn btn-sm text-uppercase fw-semibold flex-grow-1 ${paymentMethod === m ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
                          onClick={() => setPaymentMethod(m)}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <div className="row g-2">
                      <div className="col-6">
                        <input type="number" step="0.01" className="form-control form-control-sm font-mono" placeholder={`Amount (${grandTotal})`} value={paidInput} onChange={(e) => setPaidInput(e.target.value)} />
                      </div>
                      <div className="col-6">
                        <input className="form-control form-control-sm" placeholder="Ref / UPI ID (opt)" value={txRef} onChange={(e) => setTxRef(e.target.value)} />
                      </div>
                    </div>
                    {paymentMethod === 'cash' && grandTotal > 0 && (
                      <div className="d-flex align-items-center justify-content-between gap-1 mt-2 flex-wrap">
                        <div className="d-flex gap-1">
                          {[grandTotal, Math.ceil(grandTotal / 100) * 100, Math.ceil(grandTotal / 500) * 500].filter((v, i, a) => v > 0 && a.indexOf(v) === i).map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              className="erp-filter-pill py-0.5 px-2 font-mono"
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => setPaidInput(String(amt))}
                            >
                              {amt === grandTotal ? 'Exact' : `${sym}${amt}`}
                            </button>
                          ))}
                        </div>
                        {Number(paidInput || 0) > grandTotal && (
                          <span className="small fw-bold font-mono text-success">
                            Change: {formatCurrency(Number(paidInput) - grandTotal, sym)}
                          </span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-danger px-3" onClick={clearCart} title="Clear Cart">
                  <Trash2 size={18} />
                </button>
                <button
                  type="button"
                  disabled={submitting || cart.length === 0}
                  className="btn btn-erp-primary flex-grow-1 py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2"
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
                      className={`btn btn-sm ${selVar?.id === v.id ? 'btn-erp-primary' : 'btn-erp-ghost'}`}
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
                  <label key={a.id} className="d-flex justify-content-between py-1.5 small border-bottom" style={{ borderColor: 'var(--border-subtle)', cursor: 'pointer' }}>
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
                    <span className="fw-semibold font-mono">+{formatCurrency(a.price, sym)}</span>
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
              <button type="button" className="btn btn-erp-ghost" onClick={() => setReceiptOrder(null)}>Close</button>
              <button type="button" className="btn btn-erp-primary d-flex align-items-center gap-2" onClick={() => window.print()}>
                <Printer size={16} /> Print Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={confirmClearCart}
        title="Clear Order Cart"
        message={`Remove all ${totalQty} item(s) from the current order?`}
        confirmLabel="Clear Cart"
        variant="warning"
      />
    </div>
  );
}
