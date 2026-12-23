import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Save, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';
import MediaPickerModal from './MediaPickerModal';

const EMPTY = { title: '', slug: '', heading: '', summary: '', body: '', hero_image: '', meta_title: '', meta_description: '', is_published: false };

export default function AdminPages() {
  const { showToast } = useToast();
  const [pages, setPages] = useState([]);
  const [form, setForm] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    const res = await adminApi.pages();
    setPages(res.pages || []);
  };

  useEffect(() => {
    load().catch(() => showToast('Failed to load pages', 'error'));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await adminApi.updatePage(form.id, form);
        showToast('Page updated');
      } else {
        await adminApi.createPage(form);
        showToast('Page created');
      }
      setForm(null);
      await load();
    } catch (err) {
      showToast(err?.response?.data?.message || 'Save failed', 'error');
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete page "${p.title}"?`)) return;
    await adminApi.deletePage(p.id);
    showToast('Page deleted');
    await load();
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Pages Manager</h1>
          <p className="adm-page-sub">Create standalone content pages served at <code>/pages/&lt;slug&gt;</code> with SEO controls.</p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ ...EMPTY })}>
          <Plus size={14} /> New Page
        </button>
      </div>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>URL</th>
              <th>Status</th>
              <th>Updated</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pages.length ? pages.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.title}</strong></td>
                <td style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5 }}>/pages/{p.slug}</td>
                <td><span className={`adm-badge ${p.is_published ? 'adm-badge-green' : 'adm-badge-amber'}`}>{p.is_published ? 'Published' : 'Draft'}</span></td>
                <td style={{ color: '#8a8174' }}>{p.updated_at?.slice(0, 10)}</td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    {p.is_published && <a href={`/pages/${p.slug}`} target="_blank" rel="noreferrer" className="adm-btn" style={{ padding: 6 }}><ExternalLink size={13} /></a>}
                    <button type="button" className="adm-btn" style={{ padding: 6 }} onClick={() => setForm({ ...p })}><Edit3 size={13} /></button>
                    <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 6 }} onClick={() => remove(p)}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} style={{ color: '#8a8174', padding: 20 }}>No custom CMS pages yet. Click “New Page” to create one (e.g. Privacy Policy, Terms).</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 14px', fontFamily: 'Fraunces, serif' }}>{form.id ? 'Edit Page' : 'Create Page'}</h3>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">Page Title</label><input className="adm-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Slug (optional)</label><input className="adm-input" value={form.slug || ''} disabled={Boolean(form.id)} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
            </div>
            <div className="adm-field"><label className="adm-label">Display Heading</label><input className="adm-input" value={form.heading || ''} onChange={(e) => setForm({ ...form, heading: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Summary</label><textarea className="adm-textarea" style={{ minHeight: 56 }} value={form.summary || ''} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Body Content</label><textarea className="adm-textarea" style={{ minHeight: 160 }} value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
            <div className="adm-field">
              <label className="adm-label">Hero Image</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="adm-input" value={form.hero_image || ''} onChange={(e) => setForm({ ...form, hero_image: e.target.value })} />
                <button type="button" className="adm-btn" onClick={() => setPickerOpen(true)}><ImageIcon size={14} /> Pick</button>
              </div>
            </div>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">Meta Title</label><input className="adm-input" value={form.meta_title || ''} onChange={(e) => setForm({ ...form, meta_title: e.target.value })} /></div>
              <div className="adm-field"><label className="adm-label">Meta Description</label><input className="adm-input" value={form.meta_description || ''} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} /></div>
            </div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 14 }}>
              <input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Publish page
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary"><Save size={13} /> Save Page</button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(url) => setForm((f) => ({ ...f, hero_image: url }))} />
    </div>
  );
}
