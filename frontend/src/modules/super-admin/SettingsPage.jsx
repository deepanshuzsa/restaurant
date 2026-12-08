import { useEffect, useState } from 'react';
import { Building2, Image as ImageIcon, Receipt, Save } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import SuperAdminLayout from './SuperAdminLayout';
import { MotionPage } from '../../components/common/MotionPrimitives';
import { SaGlassCard, SaPageHeader } from './components/SaWidgets';

export default function SettingsPage() {
  const { setSettings } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings').then((res) => setForm(res.data.settings));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'logo' || v === null || v === undefined) return;
        if (typeof v === 'object') {
          Object.entries(v).forEach(([subK, subV]) => fd.append(`${k}[${subK}]`, subV));
        } else if (typeof v === 'boolean') {
          fd.append(k, v ? '1' : '0');
        } else {
          fd.append(k, v);
        }
      });
      if (logoFile) fd.append('logo', logoFile);

      const { data } = await api.post('/admin/settings', fd);
      setForm(data.settings);
      setSettings(data.settings);
      addToast('Restaurant & system settings saved');
    } catch (err) {
      addToast(getApiError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <SuperAdminLayout>
        <div className="row g-3">
          <div className="col-lg-6">
            <div className="sa-skeleton" style={{ height: 420 }} />
          </div>
          <div className="col-lg-6">
            <div className="sa-skeleton" style={{ height: 420 }} />
          </div>
        </div>
      </SuperAdminLayout>
    );
  }

  return (
    <SuperAdminLayout>
      <MotionPage>
        <SaPageHeader
          title="Restaurant & System Settings"
          subtitle="Configure single-branch identity, tax rates, currency, invoice formatting, and ERP preferences."
          breadcrumbs={[{ label: 'Super Admin', to: '/admin/dashboard' }, { label: 'Settings' }]}
        />

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-lg-6">
            <SaGlassCard
              title="Restaurant Profile"
              subtitle="Brand identity, contact details, and physical location"
              icon={Building2}
              iconColor="#7357F6"
            >
              <div className="mb-3">
                <label className="form-label small fw-semibold">Restaurant Name</label>
                <input
                  className="form-control"
                  value={form.restaurant_name || ''}
                  onChange={(e) => setForm({ ...form, restaurant_name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Tagline</label>
                <input
                  className="form-control"
                  value={form.tagline || ''}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email || ''}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Phone</label>
                  <input
                    className="form-control"
                    value={form.phone || ''}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Address</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={form.address || ''}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">City</label>
                  <input className="form-control" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">State</label>
                  <input className="form-control" value={form.state || ''} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Country</label>
                  <input className="form-control" value={form.country || ''} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                </div>
              </div>
              <div
                className="p-3 rounded-4 border"
                style={{ background: 'var(--sa-surface-alt)', borderColor: 'var(--sa-border-subtle)' }}
              >
                <label className="form-label small fw-semibold d-flex align-items-center gap-2 mb-2">
                  <ImageIcon size={15} style={{ color: 'var(--sa-violet)' }} /> Restaurant Logo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control form-control-sm"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                />
              </div>
            </SaGlassCard>
          </div>

          <div className="col-lg-6">
            <SaGlassCard
              title="Billing, Tax & System Preferences"
              subtitle="Currency, GST/tax rules, and invoice numbering"
              icon={Receipt}
              iconColor="#22C58B"
            >
              <div className="d-flex flex-column justify-content-between h-100">
                <div>
                  <div className="row g-2 mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Currency Code</label>
                      <input
                        className="form-control"
                        value={form.currency_code || ''}
                        onChange={(e) => setForm({ ...form, currency_code: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Currency Symbol</label>
                      <input
                        className="form-control"
                        value={form.currency_symbol || ''}
                        onChange={(e) => setForm({ ...form, currency_symbol: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Tax Name</label>
                      <input
                        className="form-control"
                        value={form.tax_name || ''}
                        onChange={(e) => setForm({ ...form, tax_name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Tax Rate (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={form.tax_rate ?? 0}
                        onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Service Charge (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={form.service_charge_rate ?? 0}
                        onChange={(e) => setForm({ ...form, service_charge_rate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div
                    className="p-3 rounded-4 border mb-3"
                    style={{ background: 'var(--sa-surface-alt)', borderColor: 'var(--sa-border-subtle)' }}
                  >
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={Boolean(form.tax_enabled)}
                        onChange={(e) => setForm({ ...form, tax_enabled: e.target.checked })}
                        id="taxEnabled"
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="taxEnabled">
                        Enable Tax Calculation on Orders
                      </label>
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Order Prefix</label>
                      <input
                        className="form-control font-mono"
                        value={form.order_prefix || ''}
                        onChange={(e) => setForm({ ...form, order_prefix: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Invoice Prefix</label>
                      <input
                        className="form-control font-mono"
                        value={form.invoice_prefix || ''}
                        onChange={(e) => setForm({ ...form, invoice_prefix: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Invoice Footer Note</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={form.invoice_footer || ''}
                      onChange={(e) => setForm({ ...form, invoice_footer: e.target.value })}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end pt-3 border-top" style={{ borderColor: 'var(--sa-border-subtle)' }}>
                  <button type="submit" disabled={saving} className="btn sa-btn-primary d-inline-flex align-items-center gap-2">
                    <Save size={16} /> {saving ? 'Saving...' : 'Save All Settings'}
                  </button>
                </div>
              </div>
            </SaGlassCard>
          </div>
        </form>
      </MotionPage>
    </SuperAdminLayout>
  );
}
