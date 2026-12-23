import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

const EMPTY = { category: 'General', question: '', answer: '', sort_order: 0, is_published: true };

export default function AdminFaqs() {
  const { showToast } = useToast();
  const [faqs, setFaqs] = useState([]);
  const [form, setForm] = useState(null);

  const load = async () => {
    const res = await adminApi.faqs();
    setFaqs(res.faqs || []);
  };

  useEffect(() => {
    load().catch(() => showToast('Failed to load FAQs', 'error'));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await adminApi.updateFaq(form.id, form);
        showToast('FAQ updated');
      } else {
        await adminApi.createFaq(form);
        showToast('FAQ created');
      }
      setForm(null);
      await load();
    } catch {
      showToast('Save failed', 'error');
    }
  };

  const remove = async (f) => {
    if (!window.confirm(`Delete FAQ "${f.question}"?`)) return;
    await adminApi.deleteFaq(f.id);
    showToast('FAQ deleted');
    await load();
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">FAQs</h1>
          <p className="adm-page-sub">Manage frequently asked questions displayed on the homepage.</p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ ...EMPTY, sort_order: faqs.length + 1 })}>
          <Plus size={14} /> Add FAQ
        </button>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {faqs.map((f) => (
          <div key={f.id} className="adm-card" style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 5 }}>
                <span className="adm-badge adm-badge-muted">{f.category}</span>
                <span className={`adm-badge ${f.is_published ? 'adm-badge-green' : 'adm-badge-amber'}`}>{f.is_published ? 'Published' : 'Hidden'}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{f.question}</div>
              <div style={{ fontSize: 12.5, color: '#a99f8f' }}>{f.answer}</div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              <button type="button" className="adm-btn" style={{ padding: 6 }} onClick={() => setForm({ ...f })}><Edit3 size={13} /></button>
              <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 6 }} onClick={() => remove(f)}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" style={{ maxWidth: 520 }} onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 14px', fontFamily: 'Fraunces, serif' }}>{form.id ? 'Edit FAQ' : 'Add FAQ'}</h3>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">Category</label><input className="adm-input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Sort Order</label><input className="adm-input" type="number" value={form.sort_order ?? 0} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
            </div>
            <div className="adm-field"><label className="adm-label">Question</label><input className="adm-input" required value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Answer</label><textarea className="adm-textarea" required value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} /></div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 14 }}>
              <input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary"><Save size={13} /> Save FAQ</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
