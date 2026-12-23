import { useCallback, useEffect, useState } from 'react';
import {
  Plus, Edit3, Trash2, Copy, Star, Archive, CheckCircle2, Eye, Upload,
  ArrowUp, ArrowDown, Save, Image as ImageIcon, ExternalLink, Inbox,
} from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../services/api';
import { useToast } from './AdminToast';
import MediaPickerModal from './MediaPickerModal';

const STATUS_BADGE = {
  draft: 'adm-badge-amber',
  published: 'adm-badge-green',
  featured: 'adm-badge-red',
  under_negotiation: 'adm-badge-amber',
  sold: 'adm-badge-muted',
  archived: 'adm-badge-muted',
};

const EMPTY_FORM = {
  name: '', slug: '', domain: '', url: '', category: '', niche: '',
  short_description: '', description: '',
  asking_price: 250, is_negotiable: false,
  monthly_revenue: '', monthly_expenses: '', monthly_profit: '',
  monthly_visitors: '', monthly_page_views: '',
  traffic_sources_text: '', audience_countries_text: '',
  platform_cms: '', hosting: '', domain_registrar: '', website_age: '',
  monetization_text: '', assets_text: '', reason_for_selling: '',
  featured_image: '', gallery_images: [], supporting_documents: [],
  meta_title: '', meta_description: '', social_image: '',
  status: 'draft', sort_order: 0,
};

function toLines(arr) {
  return Array.isArray(arr) ? arr.join('\n') : '';
}

function fromLines(text) {
  return String(text || '').split('\n').map((s) => s.trim()).filter(Boolean);
}

export default function AdminWebsitesForSale() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({});
  const [statuses, setStatuses] = useState({});
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  const [form, setForm] = useState(null);
  const [formTab, setFormTab] = useState('basic');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pickerTarget, setPickerTarget] = useState(null);

  // Listing Inquiries state
  const [inquiries, setInquiries] = useState([]);
  const [inqStatuses, setInqStatuses] = useState({});
  const [inqFilter, setInqFilter] = useState('');
  const [inqSearch, setInqSearch] = useState('');
  const [notesDraft, setNotesDraft] = useState({});

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.websiteListings({
        q: search || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        sort,
        page,
      });
      setListings(res.data || []);
      setMeta(res.meta || { current_page: 1, last_page: 1, total: 0 });
      setStats(res.stats || {});
      setStatuses(res.statuses || {});
      setCategories(res.categories || []);
    } catch {
      showToast('Failed to load website listings', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, sort, page, showToast]);

  const loadInquiries = useCallback(async () => {
    try {
      const res = await adminApi.websiteListingInquiries({
        status: inqFilter || undefined,
        q: inqSearch || undefined,
      });
      setInquiries(res.data || []);
      setInqStatuses(res.statuses || {});
    } catch {
      showToast('Failed to load listing inquiries', 'error');
    }
  }, [inqFilter, inqSearch, showToast]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (tab === 'listings') loadListings();
      else loadInquiries();
    }, 220);
    return () => window.clearTimeout(t);
  }, [tab, loadListings, loadInquiries]);

  const openEdit = (item) => {
    setFormTab('basic');
    setForm({
      ...EMPTY_FORM,
      ...item,
      monthly_revenue: item.monthly_revenue ?? '',
      monthly_expenses: item.monthly_expenses ?? '',
      monthly_profit: item.monthly_profit ?? '',
      monthly_visitors: item.monthly_visitors ?? '',
      monthly_page_views: item.monthly_page_views ?? '',
      traffic_sources_text: toLines(item.traffic_sources),
      audience_countries_text: toLines(item.audience_countries),
      monetization_text: toLines(item.monetization_methods),
      assets_text: toLines(item.included_assets),
      gallery_images: Array.isArray(item.gallery_images) ? item.gallery_images : [],
      supporting_documents: Array.isArray(item.supporting_documents) ? item.supporting_documents : [],
    });
  };

  const numOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

  const saveForm = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      domain: form.domain || null,
      url: form.url || null,
      category: form.category || null,
      niche: form.niche || null,
      short_description: form.short_description || null,
      description: form.description || null,
      asking_price: Number(form.asking_price || 0),
      is_negotiable: Boolean(form.is_negotiable),
      monthly_revenue: numOrNull(form.monthly_revenue),
      monthly_expenses: numOrNull(form.monthly_expenses),
      monthly_profit: numOrNull(form.monthly_profit),
      monthly_visitors: numOrNull(form.monthly_visitors),
      monthly_page_views: numOrNull(form.monthly_page_views),
      traffic_sources: fromLines(form.traffic_sources_text),
      audience_countries: fromLines(form.audience_countries_text),
      platform_cms: form.platform_cms || null,
      hosting: form.hosting || null,
      domain_registrar: form.domain_registrar || null,
      website_age: form.website_age || null,
      monetization_methods: fromLines(form.monetization_text),
      included_assets: fromLines(form.assets_text),
      reason_for_selling: form.reason_for_selling || null,
      featured_image: form.featured_image || null,
      gallery_images: form.gallery_images || [],
      supporting_documents: form.supporting_documents || [],
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      social_image: form.social_image || null,
      status: form.status || 'draft',
      sort_order: Number(form.sort_order || 0),
    };
    try {
      if (form.id) {
        await adminApi.updateWebsiteListing(form.id, payload);
        showToast('Listing updated');
      } else {
        const res = await adminApi.createWebsiteListing(payload);
        showToast('Listing created');
        setForm((prev) => ({ ...prev, id: res.listing.id }));
      }
      setForm(null);
      await loadListings();
    } catch (err) {
      showToast(err?.response?.data?.message || 'Save failed. Check required fields and URL format.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (item, status) => {
    try {
      await adminApi.updateWebsiteListingStatus(item.id, status);
      showToast(`${item.name} → ${status.replace('_', ' ')}`);
      await loadListings();
    } catch {
      showToast('Status update failed', 'error');
    }
  };

  const handleDuplicate = async (item) => {
    try {
      await adminApi.duplicateWebsiteListing(item.id);
      showToast(`Duplicated ${item.name} as draft`);
      await loadListings();
    } catch {
      showToast('Duplicate failed', 'error');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Permanently delete listing "${item.name}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteWebsiteListing(item.id);
      showToast('Listing deleted');
      await loadListings();
    } catch {
      showToast('Delete failed', 'error');
    }
  };

  const handleUpload = async (file, kind) => {
    if (!file || !form?.id) {
      showToast('Save the listing first before uploading files.', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await adminApi.uploadWebsiteListingMedia(form.id, file, kind);
      const updated = res.listing;
      setForm((prev) => ({
        ...prev,
        featured_image: updated.featured_image || prev.featured_image,
        social_image: updated.social_image || prev.social_image,
        gallery_images: updated.gallery_images || [],
        supporting_documents: updated.supporting_documents || [],
      }));
      showToast(`${kind} uploaded`);
      loadListings();
    } catch (err) {
      showToast(err?.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const moveGallery = (idx, dir) => {
    const next = [...(form.gallery_images || [])];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setForm((f) => ({ ...f, gallery_images: next }));
  };

  const removeGallery = (idx) => {
    setForm((f) => ({ ...f, gallery_images: (f.gallery_images || []).filter((_, i) => i !== idx) }));
  };

  const removeDoc = (idx) => {
    setForm((f) => ({ ...f, supporting_documents: (f.supporting_documents || []).filter((_, i) => i !== idx) }));
  };

  const saveInquiry = async (inq, nextStatus) => {
    try {
      await adminApi.updateWebsiteListingInquiry(inq.id, {
        status: nextStatus,
        internal_notes: notesDraft[inq.id] ?? inq.internal_notes ?? '',
      });
      showToast(`Inquiry #${inq.id} updated`);
      loadInquiries();
    } catch {
      showToast('Failed to update inquiry', 'error');
    }
  };

  const deleteInquiry = async (inq) => {
    if (!window.confirm(`Delete inquiry #${inq.id} from ${inq.name}?`)) return;
    await adminApi.deleteWebsiteListingInquiry(inq.id);
    showToast('Inquiry deleted');
    loadInquiries();
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Websites for Sale</h1>
          <p className="adm-page-sub">Manage unlimited website-sale listings, financials, traffic, galleries, documents, and buyer inquiries.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a href="/websites-for-sale" target="_blank" rel="noreferrer" className="adm-btn" style={{ textDecoration: 'none' }}>
            <ExternalLink size={13} /> Public Marketplace
          </a>
          <button type="button" className="adm-btn adm-btn-primary" onClick={() => { setFormTab('basic'); setForm({ ...EMPTY_FORM }); }}>
            <Plus size={14} /> Add Listing
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="adm-grid-4" style={{ marginBottom: 16 }}>
        <div className="adm-card"><div className="adm-label">Total Listings</div><div style={{ fontSize: 26, fontFamily: 'Fraunces, serif' }}>{stats.total ?? 0}</div></div>
        <div className="adm-card"><div className="adm-label">Published / Active</div><div style={{ fontSize: 26, fontFamily: 'Fraunces, serif', color: '#4ade80' }}>{stats.published ?? 0}</div></div>
        <div className="adm-card"><div className="adm-label">Drafts / Featured / Sold</div><div style={{ fontSize: 18, fontFamily: 'Fraunces, serif', marginTop: 6 }}>{stats.drafts ?? 0} / {stats.featured ?? 0} / {stats.sold ?? 0}</div></div>
        <div className="adm-card"><div className="adm-label">Total Asking Value</div><div style={{ fontSize: 26, fontFamily: 'Fraunces, serif', color: '#ff8e7c' }}>${Number(stats.total_asking_value || 0).toLocaleString()}</div></div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button type="button" className={`adm-btn ${tab === 'listings' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('listings')}>Listings ({stats.total ?? 0})</button>
        <button type="button" className={`adm-btn ${tab === 'inquiries' ? 'adm-btn-primary' : ''}`} onClick={() => setTab('inquiries')}><Inbox size={13} /> Buyer Inquiries</button>
      </div>

      {tab === 'listings' ? (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <input className="adm-input" style={{ maxWidth: 240 }} placeholder="Search name, domain, niche…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            <select className="adm-select" style={{ maxWidth: 165 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              {Object.entries(statuses).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
            <select className="adm-select" style={{ maxWidth: 165 }} value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="adm-select" style={{ maxWidth: 160 }} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="latest">Newest First</option>
              <option value="order">Display Order</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="name">Name A → Z</option>
            </select>
          </div>

          <div className="adm-card adm-table-wrap">
            {loading ? (
              <div style={{ padding: 18, color: '#9e9485' }}>Loading listings…</div>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Website</th>
                    <th>Category</th>
                    <th>Asking Price</th>
                    <th>Status</th>
                    <th>Inquiries</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.length ? listings.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {item.featured_image_url ? (
                            <img src={resolveMediaUrl(item.featured_image_url)} alt="" style={{ width: 54, height: 38, objectFit: 'cover', borderRadius: 5, flexShrink: 0 }} loading="lazy" />
                          ) : (
                            <div style={{ width: 54, height: 38, borderRadius: 5, background: '#1e1a16', display: 'grid', placeItems: 'center', flexShrink: 0 }}><ImageIcon size={14} color="#7c7468" /></div>
                          )}
                          <div>
                            <strong>{item.name}</strong>
                            <div style={{ fontSize: 11, color: '#8a8174' }}>{item.domain || `/websites-for-sale/${item.slug}`}</div>
                          </div>
                        </div>
                      </td>
                      <td>{item.category || '—'}</td>
                      <td><strong style={{ color: '#ff8e7c' }}>{item.formatted_price}</strong>{item.is_negotiable ? <span style={{ fontSize: 10.5, color: '#8a8174' }}> · Neg.</span> : null}</td>
                      <td><span className={`adm-badge ${STATUS_BADGE[item.status] || 'adm-badge-muted'}`}>{item.status_label}</span></td>
                      <td>{item.inquiries_count ?? 0}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <button type="button" className="adm-btn" style={{ padding: 5 }} title="Edit" onClick={() => openEdit(item)}><Edit3 size={12} /></button>
                          <button type="button" className="adm-btn" style={{ padding: 5 }} title="Duplicate" onClick={() => handleDuplicate(item)}><Copy size={12} /></button>
                          <button type="button" className="adm-btn" style={{ padding: 5 }} title={item.status === 'published' ? 'Unpublish' : 'Publish'} onClick={() => quickStatus(item, item.status === 'published' ? 'draft' : 'published')}><Eye size={12} /></button>
                          <button type="button" className="adm-btn" style={{ padding: 5 }} title="Feature" onClick={() => quickStatus(item, 'featured')}><Star size={12} /></button>
                          <button type="button" className="adm-btn" style={{ padding: 5 }} title="Mark Sold" onClick={() => quickStatus(item, 'sold')}><CheckCircle2 size={12} /></button>
                          <button type="button" className="adm-btn" style={{ padding: 5 }} title="Archive" onClick={() => quickStatus(item, 'archived')}><Archive size={12} /></button>
                          <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 5 }} title="Delete" onClick={() => handleDelete(item)}><Trash2 size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={6} style={{ color: '#8a8174', padding: 20 }}>No listings found. Click “Add Listing” to create your first website for sale.</td></tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {meta.last_page > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
              <button type="button" className="adm-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <span style={{ alignSelf: 'center', fontSize: 12, color: '#9e9485' }}>Page {meta.current_page} / {meta.last_page}</span>
              <button type="button" className="adm-btn" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <input className="adm-input" style={{ maxWidth: 260 }} placeholder="Search buyer name, email, message…" value={inqSearch} onChange={(e) => setInqSearch(e.target.value)} />
            <select className="adm-select" style={{ maxWidth: 165 }} value={inqFilter} onChange={(e) => setInqFilter(e.target.value)}>
              <option value="">All Statuses</option>
              {Object.entries(inqStatuses).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {inquiries.length ? inquiries.map((inq) => (
              <div key={inq.id} className="adm-card" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <strong>{inq.name}</strong> <span style={{ color: '#9e9485', fontSize: 12 }}>({inq.email}{inq.phone ? ` · ${inq.phone}` : ''})</span>
                    <div style={{ fontSize: 12, color: '#ff8e7c', marginTop: 2 }}>
                      Listing: <strong>{inq.listing?.name || `#${inq.website_listing_id}`}</strong>
                      {inq.offer_amount ? ` · Offer: $${Number(inq.offer_amount).toLocaleString()}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <select className="adm-select" style={{ width: 140 }} value={inq.status} onChange={(e) => saveInquiry(inq, e.target.value)}>
                      {Object.entries(inqStatuses).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                    </select>
                    <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 6 }} onClick={() => deleteInquiry(inq)}><Trash2 size={13} /></button>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: '#d6cfc2' }}>{inq.message}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="adm-input" placeholder="Internal notes…" value={notesDraft[inq.id] ?? inq.internal_notes ?? ''} onChange={(e) => setNotesDraft((p) => ({ ...p, [inq.id]: e.target.value }))} />
                  <button type="button" className="adm-btn" onClick={() => saveInquiry(inq, inq.status)}><Save size={13} /> Save Note</button>
                </div>
              </div>
            )) : (
              <div className="adm-card" style={{ color: '#8a8174' }}>No buyer inquiries yet. Inquiries submitted on <code>/websites-for-sale/&lt;slug&gt;</code> appear here automatically.</div>
            )}
          </div>
        </div>
      )}

      {/* Listing Create/Edit Modal */}
      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" style={{ maxWidth: 820 }} onSubmit={saveForm} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 20 }}>{form.id ? `Edit: ${form.name}` : 'New Website Listing'}</h3>
              <select className="adm-select" style={{ width: 170 }} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.entries(statuses).length ? Object.entries(statuses).map(([k, l]) => <option key={k} value={k}>{l}</option>) : (
                  <>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="featured">Featured</option>
                    <option value="under_negotiation">Under Negotiation</option>
                    <option value="sold">Sold</option>
                    <option value="archived">Archived</option>
                  </>
                )}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
              {[
                ['basic', '1. Basic'],
                ['financials', '2. Financials & Traffic'],
                ['tech', '3. Tech & Assets'],
                ['media', '4. Media & Docs'],
                ['seo', '5. SEO'],
              ].map(([k, label]) => (
                <button key={k} type="button" className={`adm-btn ${formTab === k ? 'adm-btn-primary' : ''}`} style={{ padding: '6px 10px' }} onClick={() => setFormTab(k)}>{label}</button>
              ))}
            </div>

            {formTab === 'basic' && (
              <>
                <div className="adm-grid-2">
                  <div className="adm-field"><label className="adm-label">Website Name *</label><input className="adm-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Domain</label><input className="adm-input" placeholder="example.com" value={form.domain || ''} onChange={(e) => setForm({ ...form, domain: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Live URL</label><input className="adm-input" type="url" placeholder="https://example.com" value={form.url || ''} onChange={(e) => setForm({ ...form, url: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Category</label><input className="adm-input" placeholder="E-commerce, SaaS, Directory…" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Niche</label><input className="adm-input" placeholder="Skincare, AI Tools…" value={form.niche || ''} onChange={(e) => setForm({ ...form, niche: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Display Order</label><input className="adm-input" type="number" value={form.sort_order ?? 0} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
                </div>
                <div className="adm-field"><label className="adm-label">Short Description</label><input className="adm-input" value={form.short_description || ''} onChange={(e) => setForm({ ...form, short_description: e.target.value })} /></div>
                <div className="adm-field"><label className="adm-label">Full Description</label><textarea className="adm-textarea" style={{ minHeight: 130 }} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              </>
            )}

            {formTab === 'financials' && (
              <>
                <div className="adm-grid-2">
                  <div className="adm-field"><label className="adm-label">Asking Price (USD) *</label><input className="adm-input" type="number" step="0.01" required value={form.asking_price} onChange={(e) => setForm({ ...form, asking_price: e.target.value })} /></div>
                  <div className="adm-field" style={{ display: 'flex', alignItems: 'center', paddingTop: 22 }}>
                    <label style={{ display: 'flex', gap: 7, alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" checked={Boolean(form.is_negotiable)} onChange={(e) => setForm({ ...form, is_negotiable: e.target.checked })} /> Price is negotiable</label>
                  </div>
                  <div className="adm-field"><label className="adm-label">Monthly Revenue (USD)</label><input className="adm-input" type="number" step="0.01" value={form.monthly_revenue} onChange={(e) => setForm({ ...form, monthly_revenue: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Monthly Expenses (USD)</label><input className="adm-input" type="number" step="0.01" value={form.monthly_expenses} onChange={(e) => setForm({ ...form, monthly_expenses: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Monthly Profit (USD)</label><input className="adm-input" type="number" step="0.01" value={form.monthly_profit} onChange={(e) => setForm({ ...form, monthly_profit: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Monthly Visitors</label><input className="adm-input" type="number" value={form.monthly_visitors} onChange={(e) => setForm({ ...form, monthly_visitors: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Monthly Page Views</label><input className="adm-input" type="number" value={form.monthly_page_views} onChange={(e) => setForm({ ...form, monthly_page_views: e.target.value })} /></div>
                </div>
                <div className="adm-grid-2">
                  <div className="adm-field"><label className="adm-label">Traffic Sources (one per line)</label><textarea className="adm-textarea" placeholder="Organic Search&#10;Direct&#10;Social" value={form.traffic_sources_text} onChange={(e) => setForm({ ...form, traffic_sources_text: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Audience Countries (one per line)</label><textarea className="adm-textarea" placeholder="United States&#10;Pakistan&#10;United Kingdom" value={form.audience_countries_text} onChange={(e) => setForm({ ...form, audience_countries_text: e.target.value })} /></div>
                </div>
              </>
            )}

            {formTab === 'tech' && (
              <>
                <div className="adm-grid-2">
                  <div className="adm-field"><label className="adm-label">Platform / CMS</label><input className="adm-input" placeholder="Shopify, Laravel, React, WordPress…" value={form.platform_cms || ''} onChange={(e) => setForm({ ...form, platform_cms: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Hosting</label><input className="adm-input" placeholder="Vercel, Hostinger, Railway…" value={form.hosting || ''} onChange={(e) => setForm({ ...form, hosting: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Domain Registrar</label><input className="adm-input" placeholder="Namecheap, GoDaddy, Cloudflare…" value={form.domain_registrar || ''} onChange={(e) => setForm({ ...form, domain_registrar: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Website Age</label><input className="adm-input" placeholder="e.g. 14 months" value={form.website_age || ''} onChange={(e) => setForm({ ...form, website_age: e.target.value })} /></div>
                </div>
                <div className="adm-grid-2">
                  <div className="adm-field"><label className="adm-label">Monetization Methods (one per line)</label><textarea className="adm-textarea" value={form.monetization_text} onChange={(e) => setForm({ ...form, monetization_text: e.target.value })} /></div>
                  <div className="adm-field"><label className="adm-label">Included Assets (one per line)</label><textarea className="adm-textarea" placeholder="Domain&#10;Source code&#10;Logo & brand files" value={form.assets_text} onChange={(e) => setForm({ ...form, assets_text: e.target.value })} /></div>
                </div>
                <div className="adm-field"><label className="adm-label">Reason for Selling</label><textarea className="adm-textarea" value={form.reason_for_selling || ''} onChange={(e) => setForm({ ...form, reason_for_selling: e.target.value })} /></div>
              </>
            )}

            {formTab === 'media' && (
              <>
                <div className="adm-field">
                  <label className="adm-label">Featured Image URL</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="adm-input" value={form.featured_image || ''} onChange={(e) => setForm({ ...form, featured_image: e.target.value })} />
                    <button type="button" className="adm-btn" onClick={() => setPickerTarget('featured')}><ImageIcon size={13} /> Pick</button>
                    {form.id && (
                      <label className="adm-btn" style={{ cursor: 'pointer' }}>
                        <Upload size={13} /> Upload
                        <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'featured')} />
                      </label>
                    )}
                  </div>
                  {form.featured_image && <img src={resolveMediaUrl(form.featured_image)} alt="" style={{ marginTop: 8, maxHeight: 140, borderRadius: 7 }} />}
                </div>

                <div className="adm-field" style={{ borderTop: '1px solid rgba(237,230,218,0.1)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="adm-label" style={{ margin: 0 }}>Gallery &amp; Screenshots ({(form.gallery_images || []).length})</label>
                    {form.id ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <label className="adm-btn" style={{ cursor: 'pointer', padding: '5px 9px' }}>
                          <Upload size={12} /> Gallery Image
                          <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'gallery')} />
                        </label>
                        <label className="adm-btn" style={{ cursor: 'pointer', padding: '5px 9px' }}>
                          <Upload size={12} /> Screenshot
                          <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'screenshot')} />
                        </label>
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, color: '#8a8174' }}>Save listing first to upload gallery/docs.</span>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                    {(form.gallery_images || []).map((g, idx) => (
                      <div key={g.id || idx} style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.1)', borderRadius: 7, padding: 5 }}>
                        <img src={resolveMediaUrl(g.url || g.path)} alt={g.alt || ''} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 4 }} />
                        <div style={{ display: 'flex', gap: 3, marginTop: 4, justifyContent: 'space-between' }}>
                          <button type="button" className="adm-btn" style={{ padding: 2 }} onClick={() => moveGallery(idx, -1)}><ArrowUp size={10} /></button>
                          <button type="button" className="adm-btn" style={{ padding: 2 }} onClick={() => moveGallery(idx, 1)}><ArrowDown size={10} /></button>
                          <button type="button" className="adm-btn" style={{ padding: '2px 5px', fontSize: 9.5 }} onClick={() => setForm((f) => ({ ...f, featured_image: g.url || g.path }))}>Main</button>
                          <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 2 }} onClick={() => removeGallery(idx)}><Trash2 size={10} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="adm-field" style={{ borderTop: '1px solid rgba(237,230,218,0.1)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="adm-label" style={{ margin: 0 }}>Supporting Documents ({(form.supporting_documents || []).length})</label>
                    {form.id && (
                      <label className="adm-btn" style={{ cursor: 'pointer', padding: '5px 9px' }}>
                        <Upload size={12} /> Upload PDF / CSV / Image
                        <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv" hidden disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'document')} />
                      </label>
                    )}
                  </div>
                  {(form.supporting_documents || []).map((d, idx) => (
                    <div key={d.id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: '#0c0b09', borderRadius: 6, marginBottom: 5, fontSize: 12 }}>
                      <a href={resolveMediaUrl(d.url || d.path)} target="_blank" rel="noreferrer" style={{ color: '#ede6da' }}>{d.name}</a>
                      <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 4 }} onClick={() => removeDoc(idx)}><Trash2 size={11} /></button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {formTab === 'seo' && (
              <>
                <div className="adm-field"><label className="adm-label">URL Slug (auto-generated if blank)</label><input className="adm-input" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
                <div className="adm-field"><label className="adm-label">SEO Meta Title</label><input className="adm-input" value={form.meta_title || ''} onChange={(e) => setForm({ ...form, meta_title: e.target.value })} /></div>
                <div className="adm-field"><label className="adm-label">SEO Meta Description</label><textarea className="adm-textarea" value={form.meta_description || ''} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} /></div>
                <div className="adm-field">
                  <label className="adm-label">Social Sharing Image (OG)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="adm-input" value={form.social_image || ''} onChange={(e) => setForm({ ...form, social_image: e.target.value })} />
                    <button type="button" className="adm-btn" onClick={() => setPickerTarget('social')}><ImageIcon size={13} /> Pick</button>
                  </div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18, borderTop: '1px solid rgba(237,230,218,0.1)', paddingTop: 14 }}>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}><Save size={13} /> {saving ? 'Saving…' : 'Save Listing'}</button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget === 'featured') setForm((f) => ({ ...f, featured_image: url }));
          if (pickerTarget === 'social') setForm((f) => ({ ...f, social_image: url }));
        }}
      />
    </div>
  );
}
