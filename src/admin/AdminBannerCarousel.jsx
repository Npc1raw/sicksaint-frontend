import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Send, Trash2, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../services/api';
import { useToast } from './AdminToast';
import MediaPickerModal from './MediaPickerModal';

const EMPTY_SLIDE = {
  title: '',
  text: '',
  price: '',
  img: '/assets/sicksaint-monolith.webp',
  url: '#services',
  new_tab: false,
};

export default function AdminBannerCarousel() {
  const { showToast } = useToast();
  const [section, setSection] = useState(null);
  const [heading, setHeading] = useState('Real work.');
  const [headingItalic, setHeadingItalic] = useState('Swipe it.');
  const [isEnabled, setIsEnabled] = useState(true);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerIndex, setPickerIndex] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.sections();
      const car = (res.sections || []).find((s) => s.section_key === 'carousel');
      if (car) {
        setSection(car);
        const content = car.draft_content || car.published_content || {};
        setHeading(content.heading || 'Real work.');
        setHeadingItalic(content.heading_italic || 'Swipe it.');
        setIsEnabled(car.is_enabled !== false);
        setSlides(Array.isArray(content.slides) ? content.slides : []);
      }
    } catch {
      showToast('Failed to load banner carousel settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateSlide = (idx, key, val) => {
    setSlides((prev) => prev.map((s, i) => (i === idx ? { ...s, [key]: val } : s)));
  };

  const addSlide = () => {
    setSlides((prev) => [
      ...prev,
      { ...EMPTY_SLIDE, id: `slide-${Date.now()}` },
    ]);
  };

  const removeSlide = (idx) => {
    if (!window.confirm(`Remove slide "${slides[idx]?.title || 'Untitled'}"?`)) return;
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveSlide = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const buildPayload = () => ({
    eyebrow: '',
    heading,
    heading_italic: headingItalic,
    hint: '',
    slides: slides.map((s) => ({
      id: s.id || `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: (s.title || '').trim(),
      text: (s.text || '').trim(),
      price: (s.price || '').trim(),
      img: (s.img || '').trim(),
      url: (s.url || '').trim(),
      new_tab: Boolean(s.new_tab),
    })),
  });

  const handleSaveDraft = async () => {
    if (!section) return;
    setSaving(true);
    try {
      await adminApi.saveSectionDraft(section.id, {
        title: section.title,
        is_enabled: isEnabled,
        content: buildPayload(),
      });
      showToast('Banner carousel draft saved');
      await load();
    } catch (e) {
      showToast(e?.response?.data?.message || 'Failed to save draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!section) return;
    setSaving(true);
    try {
      await adminApi.publishSection(section.id, {
        is_enabled: isEnabled,
        content: buildPayload(),
      });
      showToast('Banner carousel published live');
      await load();
    } catch (e) {
      showToast(e?.response?.data?.message || 'Failed to publish', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Banner Carousel</h1>
          <p className="adm-page-sub">Manage clickable showcase slides, thumbnails, descriptions, pricing labels, and redirect URLs.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="adm-btn" onClick={addSlide}>
            <Plus size={14} /> Add Slide
          </button>
          <button type="button" className="adm-btn" onClick={handleSaveDraft} disabled={saving || !section}>
            <Save size={14} /> Save Draft
          </button>
          <button type="button" className="adm-btn adm-btn-primary" onClick={handlePublish} disabled={saving || !section}>
            <Send size={14} /> Publish Live
          </button>
        </div>
      </div>

      {loading ? (
        <div className="adm-card">Loading banner slides…</div>
      ) : !section ? (
        <div className="adm-card" style={{ color: '#ff8e7c' }}>Carousel section record not found in database.</div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="adm-card">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'end' }}>
              <div>
                <label className="adm-label">Heading</label>
                <input className="adm-input" value={heading} onChange={(e) => setHeading(e.target.value)} />
              </div>
              <div>
                <label className="adm-label">Italic Accent</label>
                <input className="adm-input" value={headingItalic} onChange={(e) => setHeadingItalic(e.target.value)} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 12px', borderRadius: 7, border: '1px solid rgba(237,230,218,0.14)', cursor: 'pointer', fontSize: 12 }}>
                <input type="checkbox" checked={isEnabled} onChange={(e) => setIsEnabled(e.target.checked)} />
                Visible
              </label>
            </div>
          </div>

          {slides.length === 0 ? (
            <div className="adm-card" style={{ color: '#8a8174' }}>
              No slides configured. Click <strong>Add Slide</strong> to create one.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {slides.map((slide, idx) => (
                <div key={slide.id || idx} className="adm-card" style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, alignItems: 'start' }}>
                  <div>
                    <div style={{ aspectRatio: '16/10', background: '#0c0b09', borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(237,230,218,0.12)', marginBottom: 8 }}>
                      {slide.img ? (
                        <img src={resolveMediaUrl(slide.img)} alt={slide.title || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#7c7468' }}>No image</div>
                      )}
                    </div>
                    <button type="button" className="adm-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setPickerIndex(idx)}>
                      <ImageIcon size={13} /> Change Thumbnail
                    </button>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, justifyContent: 'center' }}>
                      <button type="button" className="adm-btn" style={{ padding: '4px 8px' }} disabled={idx === 0} onClick={() => moveSlide(idx, -1)} title="Move up"><ArrowUp size={12} /></button>
                      <button type="button" className="adm-btn" style={{ padding: '4px 8px' }} disabled={idx === slides.length - 1} onClick={() => moveSlide(idx, 1)} title="Move down"><ArrowDown size={12} /></button>
                      <button type="button" className="adm-btn adm-btn-danger" style={{ padding: '4px 8px' }} onClick={() => removeSlide(idx)} title="Delete slide"><Trash2 size={12} /></button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gap: 10 }}>
                    <div className="adm-grid-2">
                      <div>
                        <label className="adm-label">Slide Title</label>
                        <input className="adm-input" value={slide.title || ''} onChange={(e) => updateSlide(idx, 'title', e.target.value)} placeholder="e.g. Digital Marketing" />
                      </div>
                      <div>
                        <label className="adm-label">Price / Right Label</label>
                        <input className="adm-input" value={slide.price || ''} onChange={(e) => updateSlide(idx, 'price', e.target.value)} placeholder="e.g. From $70 or $250" />
                      </div>
                    </div>

                    <div>
                      <label className="adm-label">Description</label>
                      <input className="adm-input" value={slide.text || ''} onChange={(e) => updateSlide(idx, 'text', e.target.value)} placeholder="Short description displayed on the banner" />
                    </div>

                    <div className="adm-grid-2">
                      <div>
                        <label className="adm-label">Image Path / URL</label>
                        <input className="adm-input" value={slide.img || ''} onChange={(e) => updateSlide(idx, 'img', e.target.value)} placeholder="/assets/..." />
                      </div>
                      <div>
                        <label className="adm-label">Redirect URL (on click)</label>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input className="adm-input" value={slide.url || ''} onChange={(e) => updateSlide(idx, 'url', e.target.value)} placeholder="https://..., /services/..., or #services" />
                          {slide.url && (
                            <a href={slide.url} target="_blank" rel="noreferrer" className="adm-btn" style={{ padding: '0 9px' }} title="Test link"><ExternalLink size={12} /></a>
                          )}
                        </div>
                      </div>
                    </div>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#b4aa9a', cursor: 'pointer', width: 'fit-content' }}>
                      <input type="checkbox" checked={Boolean(slide.new_tab)} onChange={(e) => updateSlide(idx, 'new_tab', e.target.checked)} />
                      Open link in new tab (recommended for external websites)
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <MediaPickerModal
        open={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onSelect={(url) => {
          if (pickerIndex !== null) updateSlide(pickerIndex, 'img', url);
        }}
      />
    </div>
  );
}
