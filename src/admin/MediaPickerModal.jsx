import { useEffect, useState } from 'react';
import { X, Upload } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../services/api';

export default function MediaPickerModal({ open, onClose, onSelect }) {
  const [items, setItems] = useState([]);
  const [statics, setStatics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState('uploads');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.media();
      setItems(res.media || []);
      setStatics(res.static_assets || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  if (!open) return null;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadMedia(file, { folder: 'cms' });
      onSelect(res.media.path || res.media.url);
      onClose();
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 18 }}>Choose Media</h3>
          <button type="button" className="adm-btn" style={{ padding: 6 }} onClick={onClose}><X size={15} /></button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className={`adm-btn ${tab === 'uploads' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('uploads')}>Uploaded ({items.length})</button>
            <button type="button" className={`adm-btn ${tab === 'static' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('static')}>Site Assets ({statics.length})</button>
          </div>
          <label className="adm-btn" style={{ cursor: 'pointer' }}>
            <Upload size={13} /> {uploading ? 'Uploading…' : 'Upload New'}
            <input type="file" accept="image/*" onChange={handleUpload} hidden disabled={uploading} />
          </label>
        </div>

        {loading ? (
          <div style={{ color: '#9e9485', padding: 20 }}>Loading media…</div>
        ) : tab === 'uploads' ? (
          items.length ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
              {items.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { onSelect(m.url || m.path); onClose(); }}
                  style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.12)', borderRadius: 8, padding: 6, cursor: 'pointer', textAlign: 'left', color: '#ede6da' }}
                >
                  <img src={resolveMediaUrl(m.url || m.path)} alt={m.alt_text || m.original_name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 5 }} loading="lazy" />
                  <div style={{ fontSize: 10.5, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.original_name}</div>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ color: '#8a8174', padding: 20 }}>No uploaded images yet. Click “Upload New” or switch to Site Assets.</div>
          )
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
            {statics.map((asset) => {
              const p = typeof asset === 'string' ? asset : asset.path || asset.url;
              const name = typeof asset === 'string' ? asset.split('/').pop() : asset.name || p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => { onSelect(p); onClose(); }}
                  style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.12)', borderRadius: 8, padding: 6, cursor: 'pointer', textAlign: 'left', color: '#ede6da' }}
                >
                  <img src={resolveMediaUrl(p)} alt={name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 5 }} loading="lazy" />
                  <div style={{ fontSize: 10.5, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
