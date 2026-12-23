import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

const EMPTY = { location: 'header', label: '', url: '', open_in_new_tab: false, is_visible: true, sort_order: 0 };

export default function AdminNavigation() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);

  const load = async () => {
    const res = await adminApi.navItems();
    setItems(res.items || []);
  };

  useEffect(() => {
    load().catch(() => showToast('Failed to load navigation', 'error'));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await adminApi.updateNavItem(form.id, form);
        showToast('Link updated');
      } else {
        await adminApi.createNavItem(form);
        showToast('Link added');
      }
      setForm(null);
      await load();
    } catch {
      showToast('Save failed', 'error');
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete link "${item.label}"?`)) return;
    await adminApi.deleteNavItem(item.id);
    showToast('Link deleted');
    await load();
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Navigation Menus</h1>
          <p className="adm-page-sub">Manage header and footer navigation links, ordering, and visibility.</p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ ...EMPTY, sort_order: items.length + 1 })}>
          <Plus size={14} /> Add Link
        </button>
      </div>

      {['header', 'footer'].map((loc) => (
        <div key={loc} className="adm-card adm-table-wrap" style={{ marginBottom: 16 }}>
          <div className="adm-label" style={{ marginBottom: 10 }}>{loc} Menu</div>
          <table className="adm-table">
            <thead>
              <tr><th>Label</th><th>URL</th><th>Order</th><th>Visible</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {items.filter((i) => i.location === loc).map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.label}</strong></td>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5 }}>{item.url}</td>
                  <td>{item.sort_order}</td>
                  <td><span className={`adm-badge ${item.is_visible ? 'adm-badge-green' : 'adm-badge-muted'}`}>{item.is_visible ? 'Yes' : 'Hidden'}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button type="button" className="adm-btn" style={{ padding: 6 }} onClick={() => setForm({ ...item })}><Edit3 size={13} /></button>
                      <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 6 }} onClick={() => remove(item)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" style={{ maxWidth: 460 }} onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 14px', fontFamily: 'Fraunces, serif' }}>{form.id ? 'Edit Link' : 'Add Navigation Link'}</h3>
            <div className="adm-field">
              <label className="adm-label">Location</label>
              <select className="adm-select" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
                <option value="header">Header</option>
                <option value="footer">Footer</option>
              </select>
            </div>
            <div className="adm-field"><label className="adm-label">Label</label><input className="adm-input" required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">URL</label><input className="adm-input" required placeholder="/catalog or #packages" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Sort Order</label><input className="adm-input" type="number" value={form.sort_order ?? 0} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={Boolean(form.is_visible)} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} /> Visible</label>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={Boolean(form.open_in_new_tab)} onChange={(e) => setForm({ ...form, open_in_new_tab: e.target.checked })} /> Open in new tab</label>
            </div>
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
