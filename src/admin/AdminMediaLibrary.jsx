import { useEffect, useState } from 'react';
import { Copy, Trash2, Upload, Save } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../services/api';
import { useToast } from './AdminToast';

export default function AdminMediaLibrary() {
  const { showToast } = useToast();
  const [media, setMedia] = useState([]);
  const [statics, setStatics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('all');
  const [editing, setEditing] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.media();
      setMedia(res.media || []);
      setStatics(res.static_assets || []);
    } catch {
      showToast('Failed to load media library', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const f of files) {
        await adminApi.uploadMedia(f, { folder: folder === 'all' ? 'uploads' : folder });
      }
      showToast(`Uploaded ${files.length} file(s)`);
      await load();
    } catch (e) {
      showToast(e?.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async () => {
    if (!editing) return;
    try {
      await adminApi.updateMedia(editing.id, {
        original_name: editing.original_name,
        alt_text: editing.alt_text || '',
        description: editing.description || '',
        folder: editing.folder || 'uploads',
      });
      showToast('Media details updated');
      setEditing(null);
      await load();
    } catch {
      showToast('Update failed', 'error');
    }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Delete "${m.original_name}"?`)) return;
    try {
      await adminApi.deleteMedia(m.id);
      showToast('Media deleted');
      await load();
    } catch {
      showToast('Delete failed', 'error');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard?.writeText(url);
    showToast('URL copied');
  };

  const folders = ['all', ...Array.from(new Set(media.map((m) => m.folder).filter(Boolean)))];
  const filtered = media.filter((m) => {
    const matchFolder = folder === 'all' || m.folder === folder;
    const matchQ = !search || `${m.original_name} ${m.alt_text || ''} ${m.folder || ''}`.toLowerCase().includes(search.toLowerCase());
    return matchFolder && matchQ;
  });

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Media Library</h1>
          <p className="adm-page-sub">Upload, organize, tag, and inspect where every image is used across SICKSAINT.</p>
        </div>
        <label className="adm-btn adm-btn-primary" style={{ cursor: 'pointer' }}>
          <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload Images'}
          <input type="file" accept="image/*" multiple hidden onChange={(e) => uploadFiles(e.target.files)} disabled={uploading} />
        </label>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
        className="adm-card"
        style={{
          marginBottom: 16,
          textAlign: 'center',
          padding: 20,
          borderStyle: 'dashed',
          borderColor: dragOver ? '#c8311c' : 'rgba(237,230,218,0.2)',
          background: dragOver ? 'rgba(200,49,28,0.08)' : '#14120f',
        }}
      >
        <div style={{ fontSize: 13, color: '#b4aa9a' }}>Drag and drop image files here to upload multiple assets at once.</div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input className="adm-input" style={{ maxWidth: 280 }} placeholder="Search by name or alt text…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="adm-select" style={{ maxWidth: 180 }} value={folder} onChange={(e) => setFolder(e.target.value)}>
          {folders.map((f) => <option key={f} value={f}>{f === 'all' ? 'All Folders' : f}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="adm-card">Loading media…</div>
      ) : (
        <>
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-label">Uploaded Media ({filtered.length})</div>
            {filtered.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: 12 }}>
                {filtered.map((m) => (
                  <div key={m.id} style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.1)', borderRadius: 8, overflow: 'hidden' }}>
                    <img
                      src={resolveMediaUrl(m.url || m.path)}
                      alt={m.alt_text || m.original_name}
                      style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block', cursor: 'pointer' }}
                      onClick={() => setEditing({ ...m })}
                      loading="lazy"
                    />
                    <div style={{ padding: 10 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.original_name}</div>
                      <div style={{ fontSize: 10.5, color: '#8a8174', marginTop: 2 }}>
                        {m.width && m.height ? `${m.width}×${m.height} · ` : ''}{m.formatted_size || ''}
                      </div>
                      {m.used_in?.length > 0 && (
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
                          {m.used_in.map((u) => <span key={u} className="adm-badge adm-badge-green">{u}</span>)}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                        <button type="button" className="adm-btn" style={{ padding: '4px 7px', flex: 1, justifyContent: 'center' }} onClick={() => setEditing({ ...m })}>Edit</button>
                        <button type="button" className="adm-btn" style={{ padding: '4px 7px' }} onClick={() => copyUrl(m.url || m.path)} title="Copy URL"><Copy size={12} /></button>
                        <button type="button" className="adm-btn adm-btn-danger" style={{ padding: '4px 7px' }} onClick={() => handleDelete(m)} title="Delete"><Trash2 size={12} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: '#8a8174', padding: '14px 0' }}>No uploaded images match your filter.</div>
            )}
          </div>

          <div className="adm-card">
            <div className="adm-label">Bundled Public Site Assets ({statics.length})</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
              {statics.map((asset) => {
                const p = typeof asset === 'string' ? asset : asset.path || asset.url;
                const name = typeof asset === 'string' ? asset.split('/').pop() : asset.name || p;
                return (
                  <div key={p} style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.08)', borderRadius: 7, padding: 6 }}>
                    <img src={resolveMediaUrl(p)} alt={name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 4 }} loading="lazy" />
                    <div style={{ fontSize: 10.5, marginTop: 4, color: '#b4aa9a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
                    <button type="button" className="adm-btn" style={{ width: '100%', marginTop: 5, padding: '3px 6px', justifyContent: 'center', fontSize: 10.5 }} onClick={() => copyUrl(p)}>
                      <Copy size={11} /> Copy Path
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {editing && (
        <div className="adm-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="adm-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 12px', fontFamily: 'Fraunces, serif' }}>Edit Media Metadata</h3>
            <img src={resolveMediaUrl(editing.url || editing.path)} alt="" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 8, marginBottom: 12 }} />
            <div className="adm-field">
              <label className="adm-label">Display Name</label>
              <input className="adm-input" value={editing.original_name || ''} onChange={(e) => setEditing((v) => ({ ...v, original_name: e.target.value }))} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Alt Text</label>
              <input className="adm-input" value={editing.alt_text || ''} onChange={(e) => setEditing((v) => ({ ...v, alt_text: e.target.value }))} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Description</label>
              <textarea className="adm-textarea" value={editing.description || ''} onChange={(e) => setEditing((v) => ({ ...v, description: e.target.value }))} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Folder</label>
              <input className="adm-input" value={editing.folder || ''} onChange={(e) => setEditing((v) => ({ ...v, folder: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn-primary" onClick={handleSaveMeta}><Save size={13} /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
