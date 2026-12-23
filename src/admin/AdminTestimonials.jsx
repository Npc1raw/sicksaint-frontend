import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

const EMPTY = { client_name: '', client_role: '', company: '', quote: '', rating: 5, is_published: false, sort_order: 0 };

export default function AdminTestimonials() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);

  const load = async () => {
    const res = await adminApi.testimonials();
    setItems(res.testimonials || []);
  };

  useEffect(() => {
    load().catch(() => showToast('Failed to load testimonials', 'error'));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createTestimonial(form);
      showToast('Testimonial saved');
      setForm(null);
      await load();
    } catch {
      showToast('Save failed', 'error');
    }
  };

  const toggle = async (t) => {
    await adminApi.toggleTestimonial(t.id);
    await load();
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete testimonial from "${t.client_name}"?`)) return;
    await adminApi.deleteTestimonial(t.id);
    showToast('Deleted');
    await load();
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Testimonials</h1>
          <p className="adm-page-sub">Only add genuine, approved client feedback. Unpublished entries stay private.</p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ ...EMPTY })}>
          <Plus size={14} /> Add Testimonial
        </button>
      </div>

      <div className="adm-grid-2">
        {items.length ? items.map((t) => (
          <div key={t.id} className="adm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className={`adm-badge ${t.is_published ? 'adm-badge-green' : 'adm-badge-amber'}`}>{t.is_published ? 'Published' : 'Private'}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="adm-btn" style={{ padding: '4px 8px' }} onClick={() => toggle(t)}>{t.is_published ? 'Unpublish' : 'Publish'}</button>
                <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 5 }} onClick={() => remove(t)}><Trash2 size={12} /></button>
              </div>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 13, color: '#ede6da', fontStyle: 'italic' }}>“{t.quote}”</p>
            <div style={{ fontSize: 12, color: '#9e9485' }}>
              <strong style={{ color: '#ede6da' }}>{t.client_name}</strong>{t.company ? ` · ${t.company}` : ''} ({t.rating}/5)
            </div>
          </div>
        )) : (
          <div className="adm-card" style={{ color: '#8a8174' }}>No genuine testimonials yet. Add real client feedback when available — nothing fake is shown publicly.</div>
        )}
      </div>

      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" style={{ maxWidth: 480 }} onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 14px', fontFamily: 'Fraunces, serif' }}>Add Client Testimonial</h3>
            <div className="adm-field"><label className="adm-label">Client Name</label><input className="adm-input" required value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} /></div>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">Role</label><input className="adm-input" value={form.client_role} onChange={(e) => setForm({ ...form, client_role: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Company</label><input className="adm-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
            </div>
            <div className="adm-field"><label className="adm-label">Quote</label><textarea className="adm-textarea" required value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Rating (1–5)</label><input className="adm-input" type="number" min="1" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} /></div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 14 }}>
              <input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Publish immediately
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary"><Save size={13} /> Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
