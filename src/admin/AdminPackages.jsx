import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Save, Image as ImageIcon } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';
import MediaPickerModal from './MediaPickerModal';

const EMPTY = {
  name: '', badge: '', price: '', sale_price: '', price_display: '$', price_suffix: '',
  description: '', disclaimer: '', featuresText: '', image_path: '', cta_label: 'Get Started',
  cta_url: '', is_highlighted: false, is_published: true, sort_order: 0,
};

export default function AdminPackages() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    const res = await adminApi.packages();
    setItems(res.packages || []);
  };

  useEffect(() => {
    load().catch(() => showToast('Failed to load packages', 'error'));
  }, []);

  const openEdit = (p) => setForm({ ...p, featuresText: (p.features || []).join('\n') });

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: form.price === '' ? null : Number(form.price),
      sale_price: form.sale_price === '' ? null : Number(form.sale_price),
      features: (form.featuresText || '').split('\n').map((l) => l.trim()).filter(Boolean),
    };
    try {
      if (form.id) {
        await adminApi.updatePackage(form.id, payload);
        showToast('Package updated');
      } else {
        await adminApi.createPackage(payload);
        showToast('Package created');
      }
      setForm(null);
      await load();
    } catch (err) {
      showToast(err?.response?.data?.message || 'Save failed', 'error');
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete package "${p.name}"?`)) return;
    await adminApi.deletePackage(p.id);
    showToast('Package deleted');
    await load();
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Pricing &amp; Packages</h1>
          <p className="adm-page-sub">Manage homepage packages, pricing labels, features, disclaimers, and CTA buttons.</p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ ...EMPTY, sort_order: items.length + 1 })}>
          <Plus size={14} /> Add Package
        </button>
      </div>

      <div className="adm-grid-2">
        {items.map((p) => (
          <div key={p.id} className="adm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  {p.badge && <span className="adm-badge adm-badge-red">{p.badge}</span>}
                  {p.is_highlighted && <span className="adm-badge adm-badge-amber">Highlighted</span>}
                  <span className={`adm-badge ${p.is_published ? 'adm-badge-green' : 'adm-badge-muted'}`}>{p.is_published ? 'Published' : 'Hidden'}</span>
                </div>
                <h3 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 19 }}>{p.name}</h3>
                <div style={{ fontSize: 18, color: '#ff8e7c', fontWeight: 600, marginTop: 4 }}>
                  {p.price_display} <span style={{ fontSize: 12, color: '#9e9485', fontWeight: 400 }}>{p.price_suffix}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="adm-btn" style={{ padding: 6 }} onClick={() => openEdit(p)}><Edit3 size={13} /></button>
                <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 6 }} onClick={() => remove(p)}><Trash2 size={13} /></button>
              </div>
            </div>
            <p style={{ fontSize: 12.5, color: '#b4aa9a', margin: '10px 0' }}>{p.description}</p>
            <ul style={{ margin: '0 0 10px', paddingLeft: 18, fontSize: 12, color: '#9e9485' }}>
              {(p.features || []).map((f, i) => <li key={i}>{f}</li>)}
            </ul>
            {p.disclaimer && <div style={{ fontSize: 11, color: '#7c7468', fontStyle: 'italic' }}>{p.disclaimer}</div>}
          </div>
        ))}
      </div>

      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 14px', fontFamily: 'Fraunces, serif' }}>{form.id ? 'Edit Package' : 'New Package'}</h3>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">Package Name</label><input className="adm-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Badge</label><input className="adm-input" value={form.badge || ''} onChange={(e) => setForm({ ...form, badge: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Price Display</label><input className="adm-input" required value={form.price_display} onChange={(e) => setForm({ ...form, price_display: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Price Suffix</label><input className="adm-input" placeholder="/ week or starting" value={form.price_suffix || ''} onChange={(e) => setForm({ ...form, price_suffix: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Numeric Price (USD)</label><input className="adm-input" type="number" value={form.price ?? ''} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Sort Order</label><input className="adm-input" type="number" value={form.sort_order ?? 0} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
            </div>
            <div className="adm-field"><label className="adm-label">Description</label><textarea className="adm-textarea" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Features (one per line)</label><textarea className="adm-textarea" value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Disclaimer</label><input className="adm-input" value={form.disclaimer || ''} onChange={(e) => setForm({ ...form, disclaimer: e.target.value })} /></div>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">CTA Label</label><input className="adm-input" required value={form.cta_label} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">CTA URL</label><input className="adm-input" value={form.cta_url || ''} onChange={(e) => setForm({ ...form, cta_url: e.target.value })} /></div>
            </div>
            <div className="adm-field">
              <label className="adm-label">Image Path</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="adm-input" value={form.image_path || ''} onChange={(e) => setForm({ ...form, image_path: e.target.value })} />
                <button type="button" className="adm-btn" onClick={() => setPickerOpen(true)}><ImageIcon size={14} /> Pick</button>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={Boolean(form.is_highlighted)} onChange={(e) => setForm({ ...form, is_highlighted: e.target.checked })} /> Highlighted</label>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published</label>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary"><Save size={13} /> Save Package</button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(url) => setForm((f) => ({ ...f, image_path: url }))} />
    </div>
  );
}
