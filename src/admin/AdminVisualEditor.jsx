import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, History, Image as ImageIcon, RefreshCw, Save, Send, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';
import MediaPickerModal from './MediaPickerModal';

function isImageKey(key) {
  return /image|banner|thumb|bg|logo|photo/i.test(key);
}

export default function AdminVisualEditor() {
  const { showToast } = useToast();
  const [sections, setSections] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState({});
  const [meta, setMeta] = useState({ title: '', is_enabled: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const [pickerField, setPickerField] = useState(null);
  const [revisions, setRevisions] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.sections();
      const list = res.sections || [];
      setSections(list);
      if (list.length && !selectedId) {
        selectSection(list[0]);
      } else if (selectedId) {
        const current = list.find((s) => s.id === selectedId);
        if (current) selectSection(current);
      }
    } catch (e) {
      showToast(e?.response?.data?.message || 'Failed to load sections', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectSection = (s) => {
    setSelectedId(s.id);
    setMeta({ title: s.title, is_enabled: Boolean(s.is_enabled) });
    setDraft(structuredClone(s.draft_content || s.published_content || {}));
    setRevisions(null);
  };

  const selected = sections.find((s) => s.id === selectedId);

  const handleSaveDraft = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await adminApi.saveSectionDraft(selected.id, {
        title: meta.title,
        is_enabled: meta.is_enabled,
        content: draft,
      });
      setSections((prev) => prev.map((s) => (s.id === selected.id ? { ...s, ...res.section } : s)));
      showToast('Draft saved');
    } catch (e) {
      showToast(e?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await adminApi.publishSection(selected.id, {
        is_enabled: meta.is_enabled,
        content: draft,
      });
      setSections((prev) => prev.map((s) => (s.id === selected.id ? { ...s, ...res.section } : s)));
      setPreviewKey((k) => k + 1);
      showToast('Published live to homepage');
    } catch (e) {
      showToast(e?.response?.data?.message || 'Publish failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = async (idx, dir) => {
    const next = [...sections];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= next.length) return;
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    const order = next.map((s, i) => ({ id: s.id, sort_order: i + 1 }));
    setSections(next.map((s, i) => ({ ...s, sort_order: i + 1 })));
    try {
      await adminApi.reorderSections(order);
      setPreviewKey((k) => k + 1);
      showToast('Section order updated');
    } catch {
      showToast('Failed to reorder sections', 'error');
    }
  };

  const openRevisions = async () => {
    if (!selected) return;
    const res = await adminApi.sectionRevisions(selected.id);
    setRevisions(res.revisions || []);
  };

  const restoreRev = async (revId) => {
    try {
      const res = await adminApi.restoreRevision(revId);
      setSections((prev) => prev.map((s) => (s.id === selected.id ? { ...s, ...res.section } : s)));
      selectSection(res.section);
      showToast('Revision restored to draft');
    } catch {
      showToast('Restore failed', 'error');
    }
  };

  const updateField = (key, val) => setDraft((prev) => ({ ...prev, [key]: val }));

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Visual Website Editor</h1>
          <p className="adm-page-sub">Edit homepage section content, visibility, order, and images with draft &amp; live publishing.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="adm-btn" onClick={() => setShowPreview((p) => !p)}>
            {showPreview ? <EyeOff size={14} /> : <Eye size={14} />} {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          <button type="button" className="adm-btn" onClick={() => setPreviewKey((k) => k + 1)}>
            <RefreshCw size={14} /> Refresh Preview
          </button>
        </div>
      </div>

      {loading ? (
        <div className="adm-card">Loading homepage sections…</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: showPreview ? '240px minmax(300px, 1fr) minmax(320px, 1fr)' : '260px 1fr', gap: 14, alignItems: 'start' }}>
          {/* Section List */}
          <div className="adm-card" style={{ padding: 10 }}>
            <div className="adm-label" style={{ padding: '4px 6px' }}>Sections ({sections.length})</div>
            <div style={{ display: 'grid', gap: 4 }}>
              {sections.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => selectSection(s)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '8px 9px',
                    borderRadius: 7,
                    cursor: 'pointer',
                    background: s.id === selectedId ? 'rgba(200,49,28,0.16)' : 'transparent',
                    border: s.id === selectedId ? '1px solid rgba(200,49,28,0.5)' : '1px solid transparent',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: s.is_enabled ? '#ede6da' : '#7c7468', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {s.title}
                    </div>
                    <div style={{ display: 'flex', gap: 5, marginTop: 3 }}>
                      <span className={`adm-badge ${s.status === 'published' ? 'adm-badge-green' : 'adm-badge-amber'}`}>{s.status}</span>
                      {!s.is_enabled && <span className="adm-badge adm-badge-muted">Hidden</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }} onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="adm-btn" style={{ padding: 2 }} onClick={() => moveSection(idx, -1)} disabled={idx === 0}><ArrowUp size={11} /></button>
                    <button type="button" className="adm-btn" style={{ padding: 2 }} onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1}><ArrowDown size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Structured Field Editor */}
          <div className="adm-card">
            {selected ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: 10.5, fontFamily: "'IBM Plex Mono', monospace", color: '#8a8174', textTransform: 'uppercase' }}>{selected.section_key}</div>
                    <h2 style={{ margin: '2px 0 0', fontSize: 18, fontFamily: 'Fraunces, serif' }}>{selected.title}</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={openRevisions}>
                    <History size={13} /> History ({selected.revisions_count || 0})
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end', marginBottom: 14 }}>
                  <div>
                    <label className="adm-label">Section Title</label>
                    <input className="adm-input" value={meta.title} onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))} />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 12px', borderRadius: 7, border: '1px solid rgba(237,230,218,0.14)', cursor: 'pointer', fontSize: 12 }}>
                    <input type="checkbox" checked={meta.is_enabled} onChange={(e) => setMeta((m) => ({ ...m, is_enabled: e.target.checked }))} />
                    Visible
                  </label>
                </div>

                {Object.entries(draft).map(([key, value]) => {
                  const isObj = value !== null && typeof value === 'object';
                  const isLong = typeof value === 'string' && value.length > 75;
                  return (
                    <div key={key} className="adm-field">
                      <label className="adm-label">{key.replace(/_/g, ' ')}</label>
                      {isObj ? (
                        <textarea
                          className="adm-textarea"
                          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5 }}
                          value={JSON.stringify(value, null, 2)}
                          onChange={(e) => {
                            try {
                              updateField(key, JSON.parse(e.target.value));
                            } catch {
                              // Wait until valid JSON
                            }
                          }}
                        />
                      ) : isLong ? (
                        <textarea className="adm-textarea" value={value ?? ''} onChange={(e) => updateField(key, e.target.value)} />
                      ) : (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input className="adm-input" value={value ?? ''} onChange={(e) => updateField(key, e.target.value)} />
                          {isImageKey(key) && (
                            <button type="button" className="adm-btn" onClick={() => setPickerField(key)}>
                              <ImageIcon size={14} /> Pick
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                  <button type="button" className="adm-btn" onClick={handleSaveDraft} disabled={saving}>
                    <Save size={14} /> Save Draft
                  </button>
                  <button type="button" className="adm-btn adm-btn-primary" onClick={handlePublish} disabled={saving}>
                    <Send size={14} /> Publish Live
                  </button>
                </div>

                {revisions && (
                  <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(237,230,218,0.1)' }}>
                    <div className="adm-label">Recent Revisions</div>
                    {revisions.length ? (
                      <div style={{ display: 'grid', gap: 6 }}>
                        {revisions.map((r) => (
                          <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', background: '#0c0b09', borderRadius: 6, fontSize: 12 }}>
                            <div>
                              <div>{r.label}</div>
                              <div style={{ fontSize: 10.5, color: '#8a8174' }}>{r.author?.name || 'Admin'} · {r.created_at?.slice(0, 16).replace('T', ' ')}</div>
                            </div>
                            <button type="button" className="adm-btn" style={{ padding: '4px 8px' }} onClick={() => restoreRev(r.id)}>
                              <RotateCcw size={12} /> Restore
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ fontSize: 12, color: '#8a8174' }}>No revisions saved yet for this section.</div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div style={{ color: '#8a8174' }}>Select a section to edit.</div>
            )}
          </div>

          {/* Live Preview */}
          {showPreview && (
            <div className="adm-card" style={{ padding: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="adm-label" style={{ margin: 0 }}>Live Homepage Preview (Published)</span>
                <a href="/" target="_blank" rel="noreferrer" style={{ fontSize: 11, color: '#ff8e7c', textDecoration: 'none' }}>Open Full ↗</a>
              </div>
              <iframe
                key={previewKey}
                src="/"
                title="Live Homepage Preview"
                style={{ width: '100%', height: 640, border: '1px solid rgba(237,230,218,0.12)', borderRadius: 8, background: '#0c0b09' }}
              />
            </div>
          )}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerField)}
        onClose={() => setPickerField(null)}
        onSelect={(url) => {
          if (pickerField) updateField(pickerField, url);
        }}
      />
    </div>
  );
}
