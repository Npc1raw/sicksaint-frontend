import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

export default function AdminSeo() {
  const { showToast } = useToast();
  const [pages, setPages] = useState([]);
  const [savingId, setSavingId] = useState(null);

  const load = async () => {
    const res = await adminApi.seoPages();
    setPages(res.pages || []);
  };

  useEffect(() => {
    load().catch(() => showToast('Failed to load SEO pages', 'error'));
  }, []);

  const updateLocal = (id, key, val) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, [key]: val } : p)));
  };

  const save = async (p) => {
    setSavingId(p.id);
    try {
      await adminApi.updateSeoPage(p.id, {
        meta_title: p.meta_title,
        meta_description: p.meta_description,
        meta_keywords: p.meta_keywords,
        og_image: p.og_image,
        canonical_url: p.canonical_url,
        noindex: Boolean(p.noindex),
      });
      showToast(`SEO updated for ${p.page_label || p.route_key}`);
    } catch {
      showToast('Update failed', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">SEO Manager</h1>
          <p className="adm-page-sub">Control page titles, meta descriptions, canonical URLs, and search indexing.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        {pages.map((p) => (
          <div key={p.id} className="adm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontFamily: 'Fraunces, serif' }}>{p.page_label || p.route_key}</h3>
                <div style={{ fontSize: 10.5, fontFamily: "'IBM Plex Mono', monospace", color: '#8a8174' }}>route: {p.route_key}</div>
              </div>
              <button type="button" className="adm-btn adm-btn-primary" onClick={() => save(p)} disabled={savingId === p.id}>
                <Save size={13} /> {savingId === p.id ? 'Saving…' : 'Save'}
              </button>
            </div>

            <div className="adm-field">
              <label className="adm-label">Meta Title ({(p.meta_title || '').length}/60)</label>
              <input className="adm-input" value={p.meta_title || ''} onChange={(e) => updateLocal(p.id, 'meta_title', e.target.value)} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Meta Description ({(p.meta_description || '').length}/160)</label>
              <textarea className="adm-textarea" style={{ minHeight: 62 }} value={p.meta_description || ''} onChange={(e) => updateLocal(p.id, 'meta_description', e.target.value)} />
            </div>
            <div className="adm-grid-2">
              <div className="adm-field"><label className="adm-label">Canonical URL</label><input className="adm-input" value={p.canonical_url || ''} onChange={(e) => updateLocal(p.id, 'canonical_url', e.target.value)} /></div>
              <div className="adm-field"><label className="adm-label">OG Image URL</label><input className="adm-input" value={p.og_image || ''} onChange={(e) => updateLocal(p.id, 'og_image', e.target.value)} /></div>
            </div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, marginBottom: 10 }}>
              <input type="checkbox" checked={Boolean(p.noindex)} onChange={(e) => updateLocal(p.id, 'noindex', e.target.checked)} /> Discourage search engines (noindex)
            </label>

            <div style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.08)', borderRadius: 7, padding: 12 }}>
              <div style={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", color: '#7c7468', marginBottom: 4 }}>SERP PREVIEW</div>
              <div style={{ color: '#8ab4f8', fontSize: 15 }}>{p.meta_title || 'SICKSAINT'}</div>
              <div style={{ color: '#9aa0a6', fontSize: 12, marginTop: 2 }}>{p.meta_description || 'No meta description set.'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
