import { formatCurrency, formatDateTime } from '../../utils/format';

export default function OrderReceipt({ order, settings, sym = '₹' }) {
  if (!order) return null;

  const subtotal = Number(order.subtotal || 0);
  const discountAmount = Number(order.discount_amount || 0);
  const serviceCharge = Number(order.service_charge || 0);
  const taxAmount = Number(order.tax_amount || 0);
  const grandTotal = Number(order.grand_total || 0);
  const paidAmount = Number(order.paid_amount || 0);
  const balanceDue = Math.max(0, grandTotal - paidAmount);

  const discountLabel =
    order.discount_type === 'percentage' && Number(order.discount_value) > 0
      ? `Discount (${Number(order.discount_value)}%)`
      : 'Discount';

  const paymentStatus = (order.payment_status || 'unpaid').toUpperCase();
  const statusColor =
    paymentStatus === 'PAID'
      ? '#15803D'
      : paymentStatus === 'PARTIAL'
        ? '#B45309'
        : '#B91C1C';

  const addressLine = [settings?.address, settings?.city].filter(Boolean).join(', ');
  const contactLine = [settings?.phone, settings?.email].filter(Boolean).join(' • ');

  return (
    <div
      id="printable-receipt"
      className="p-4 bg-white text-dark rounded-3 mx-auto"
      style={{
        maxWidth: 460,
        border: '1px solid #E2E8F0',
        boxShadow: '0 8px 28px rgba(15, 23, 42, 0.08)',
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      }}
    >
      {/* Restaurant Header */}
      <div className="text-center pb-3 mb-3" style={{ borderBottom: '1.5px dashed #CBD5E1' }}>
        <div
          className="d-inline-block px-2.5 py-0.5 rounded-pill fw-bold text-uppercase mb-2"
          style={{
            fontSize: '0.64rem',
            letterSpacing: '0.14em',
            background: '#0F172A',
            color: '#F8FAFC',
          }}
        >
          Tax Invoice &amp; Receipt
        </div>
        <h5 className="fw-bold mb-1 text-dark" style={{ letterSpacing: '-0.01em' }}>
          {settings?.restaurant_name || 'Aurelia Bistro & Kitchen'}
        </h5>
        {settings?.tagline && (
          <div className="text-muted mb-1" style={{ fontSize: '0.72rem', fontStyle: 'italic' }}>
            {settings.tagline}
          </div>
        )}
        {addressLine && (
          <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
            {addressLine}
          </div>
        )}
        {contactLine && (
          <div className="text-secondary" style={{ fontSize: '0.74rem' }}>
            {contactLine}
          </div>
        )}
      </div>

      {/* Invoice & Order Metadata */}
      <div className="row g-1 small pb-2 mb-2" style={{ borderBottom: '1.5px dashed #CBD5E1', fontSize: '0.78rem' }}>
        <div className="col-6">
          <span className="text-secondary">Invoice:</span>{' '}
          <strong className="font-mono text-dark">{order.invoice_number}</strong>
        </div>
        <div className="col-6 text-end">
          <span className="text-secondary">Order:</span>{' '}
          <strong className="font-mono text-dark">{order.order_number}</strong>
        </div>
        <div className="col-6">
          <span className="text-secondary">Customer:</span>{' '}
          <strong className="text-dark">{order.customer_name || 'Walk-in Guest'}</strong>
        </div>
        <div className="col-6 text-end">
          <span className="text-secondary">Date:</span>{' '}
          <span className="text-dark">{formatDateTime(order.created_at)}</span>
        </div>
        <div className="col-6">
          <span className="text-secondary">Type:</span>{' '}
          <strong className="text-uppercase text-dark">
            {order.order_type?.replace('_', ' ')}
            {order.table ? ` • T-${order.table.table_number}` : ''}
          </strong>
        </div>
        <div className="col-6 text-end">
          {order.customer_phone && (
            <>
              <span className="text-secondary">Phone:</span>{' '}
              <span className="text-dark">{order.customer_phone}</span>
            </>
          )}
        </div>
      </div>

      {/* Itemized Table */}
      <table className="table table-sm mb-2 align-top" style={{ fontSize: '0.8rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #CBD5E1', color: '#475569', fontSize: '0.7rem' }}>
            <th className="ps-0 py-1.5 text-uppercase">Item &amp; Add-Ons</th>
            <th className="py-1.5 text-end text-uppercase">Rate</th>
            <th className="py-1.5 text-center text-uppercase">Qty</th>
            <th className="pe-0 py-1.5 text-end text-uppercase">Amount</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map((it) => {
            const addons = it.addons || [];
            return (
              <tr key={it.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td className="ps-0 py-2">
                  <div className="fw-semibold text-dark">
                    {it.item_name}
                    {it.variation_name && (
                      <span className="text-secondary fw-normal"> ({it.variation_name})</span>
                    )}
                  </div>
                  {addons.length > 0 && (
                    <div className="mt-1 ps-2" style={{ borderLeft: '2px solid #E2E8F0' }}>
                      {addons.map((ad) => (
                        <div
                          key={ad.id || `${ad.menu_addon_id}-${ad.addon_name}`}
                          className="d-flex justify-content-between gap-2 text-secondary"
                          style={{ fontSize: '0.72rem' }}
                        >
                          <span>
                            + {ad.addon_name}
                            {Number(ad.quantity) > 1 ? ` × ${ad.quantity}` : ''}
                          </span>
                          <span className="font-mono">
                            {formatCurrency(Number(ad.price || 0) * Number(ad.quantity || 1), sym)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {it.notes && (
                    <div className="text-muted mt-0.5" style={{ fontSize: '0.7rem', fontStyle: 'italic' }}>
                      Note: {it.notes}
                    </div>
                  )}
                </td>
                <td className="py-2 text-end font-mono text-secondary">
                  {formatCurrency(it.unit_price, sym)}
                </td>
                <td className="py-2 text-center font-mono text-dark">{it.quantity}</td>
                <td className="pe-0 py-2 text-end font-mono fw-semibold text-dark">
                  {formatCurrency(it.line_total, sym)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals Breakdown */}
      <div className="pt-2 pb-2 small" style={{ borderTop: '1.5px dashed #CBD5E1', fontSize: '0.82rem' }}>
        <div className="d-flex justify-content-between mb-1">
          <span className="text-secondary">Subtotal</span>
          <span className="font-mono text-dark">{formatCurrency(subtotal, sym)}</span>
        </div>

        {discountAmount > 0 && (
          <div className="d-flex justify-content-between mb-1 fw-semibold" style={{ color: '#15803D' }}>
            <span>{discountLabel}</span>
            <span className="font-mono">-{formatCurrency(discountAmount, sym)}</span>
          </div>
        )}

        {serviceCharge > 0 && (
          <div className="d-flex justify-content-between mb-1">
            <span className="text-secondary">Service Charge</span>
            <span className="font-mono text-dark">{formatCurrency(serviceCharge, sym)}</span>
          </div>
        )}

        <div className="d-flex justify-content-between mb-2">
          <span className="text-secondary">
            {settings?.tax_name || 'GST'} ({Number(order.tax_rate || 0)}%)
          </span>
          <span className="font-mono text-dark">{formatCurrency(taxAmount, sym)}</span>
        </div>

        <div
          className="d-flex justify-content-between align-items-center py-2 my-1 fw-bold"
          style={{
            borderTop: '1.5px solid #0F172A',
            borderBottom: '1.5px solid #0F172A',
            fontSize: '1.05rem',
          }}
        >
          <span>GRAND TOTAL</span>
          <span className="font-mono">{formatCurrency(grandTotal, sym)}</span>
        </div>
      </div>

      {/* Payment Details */}
      <div className="pt-1 pb-2 small" style={{ fontSize: '0.78rem' }}>
        {(order.payments || []).length > 0 && (
          <div className="mb-1">
            {order.payments.map((p) => (
              <div key={p.id} className="d-flex justify-content-between text-secondary">
                <span className="text-uppercase">
                  Paid ({p.payment_method?.replace('_', ' ')})
                  {p.transaction_reference ? ` • ${p.transaction_reference}` : ''}
                </span>
                <span className="font-mono text-dark">{formatCurrency(p.amount, sym)}</span>
              </div>
            ))}
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center mt-1">
          <span className="fw-semibold text-dark">
            Payment Status:{' '}
            <span
              className="px-2 py-0.5 rounded-pill fw-bold"
              style={{
                fontSize: '0.68rem',
                border: `1px solid ${statusColor}`,
                color: statusColor,
              }}
            >
              {paymentStatus}
            </span>
          </span>
          <span className="font-mono fw-semibold text-dark">
            {balanceDue > 0
              ? `Balance Due: ${formatCurrency(balanceDue, sym)}`
              : `Total Paid: ${formatCurrency(paidAmount, sym)}`}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center pt-3 mt-2" style={{ borderTop: '1.5px dashed #CBD5E1' }}>
        <div className="fw-semibold text-dark" style={{ fontSize: '0.8rem' }}>
          {settings?.invoice_footer || 'Thank you for dining with us! Visit again.'}
        </div>
        <div className="text-muted mt-1" style={{ fontSize: '0.68rem' }}>
          Computer-generated invoice • Restaurant ERP
        </div>
      </div>
    </div>
  );
}

