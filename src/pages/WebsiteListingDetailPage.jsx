import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi, resolveMediaUrl } from '../services/api';
import SicksaintLogo from '../components/SicksaintLogo';

export default function WebsiteListingDetailPage() {
  const { slug } = useParams();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [activeImg, setActiveImg] = useState('');

  const [form, setForm] = useState({ name: '', email: '', phone: '', offer_amount: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setError('');
    setListing(null);
    publicApi
      .websiteForSaleDetail(slug)
      .then((res) => {
        setListing(res.listing);
        setActiveImg(res.listing.featured_image_url || res.listing.gallery_images?.[0]?.url || '');
        document.title = res.listing.meta_title || `${res.listing.name} — SICKSAINT`;
      })
      .catch(() => setError('This website listing is unavailable or has been sold/archived.'));
  }, [slug]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await publicApi.submitWebsiteInquiry(slug, {
        ...form,
        offer_amount: form.offer_amount === '' ? null : Number(form.offer_amount),
      });
      setFeedback({ type: 'ok', text: res.message });
      setForm({ name: '', email: '', phone: '', offer_amount: '', message: '' });
    } catch (err) {
      setFeedback({ type: 'err', text: err?.response?.data?.message || 'Could not submit inquiry. Check your details.' });
    } finally {
      setSubmitting(false);
    }
  };

  const allImages = listing
    ? [
        ...(listing.featured_image_url ? [{ url: listing.featured_image_url, alt: listing.name }] : []),
        ...(listing.gallery_images || []).map((g) => ({ url: resolveMediaUrl(g.url || g.path), alt: g.alt || listing.name })),
      ]
    : [];

  return (
    <div style={{ minHeight: '100vh', background: '#0c0b09', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <style>{`
        .wfs-detail-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); gap: 28px; align-items: start; }
        .wfs-detail-aside { position: sticky; top: 24px; }
        @media (max-width: 900px) {
          .wfs-detail-grid { grid-template-columns: 1fr; }
          .wfs-detail-aside { position: static; }
        }
      `}</style>
      <header style={{ maxWidth: 1200, margin: '0 auto', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(237,230,218,0.1)' }}>
        <Link to="/" style={{ textDecoration: 'none' }}><SicksaintLogo variant="mobile" size="sm" /></Link>
        <Link to="/websites-for-sale" style={{ color: '#ede6da', fontSize: 12, textDecoration: 'none', border: '1px solid rgba(237,230,218,0.2)', padding: '7px 14px', borderRadius: 999 }}>← All Websites</Link>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 72px' }}>
        {error ? (
          <div style={{ border: '1px solid rgba(237,230,218,0.14)', borderRadius: 14, padding: 36, background: '#14120f' }}>
            <h1 style={{ fontFamily: 'Fraunces, serif', margin: '0 0 8px' }}>Listing Unavailable</h1>
            <p style={{ color: '#a99f8f' }}>{error}</p>
            <Link to="/websites-for-sale" style={{ color: '#ff8e7c' }}>Browse available websites →</Link>
          </div>
        ) : !listing ? (
          <p style={{ color: '#a99f8f' }}>Loading listing…</p>
        ) : (
          <div className="wfs-detail-grid">
            {/* Left: Gallery & Specs */}
            <div style={{ display: 'grid', gap: 22 }}>
              <div>
                <div style={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '.16em', color: '#c8311c', textTransform: 'uppercase', marginBottom: 8 }}>
                  {listing.category || 'Website'} · {listing.status_label}
                </div>
                <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(30px, 4.5vw, 46px)', margin: '0 0 8px', lineHeight: 1.08 }}>{listing.name}</h1>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13, color: '#9e9485' }}>
                  {listing.domain && <span>{listing.domain}</span>}
                  {listing.url && <a href={listing.url} target="_blank" rel="noopener noreferrer" style={{ color: '#ff8e7c' }}>Visit Live Site ↗</a>}
                </div>
              </div>

              {activeImg && (
                <div>
                  <img src={resolveMediaUrl(activeImg)} alt={listing.name} style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 12, border: '1px solid rgba(237,230,218,0.12)' }} />
                  {allImages.length > 1 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 10, overflowX: 'auto' }}>
                      {allImages.map((img, i) => (
                        <button key={i} type="button" onClick={() => setActiveImg(img.url)} style={{ padding: 0, border: activeImg === img.url ? '2px solid #c8311c' : '1px solid rgba(237,230,218,0.12)', borderRadius: 7, overflow: 'hidden', cursor: 'pointer', flexShrink: 0, background: 'transparent' }}>
                          <img src={resolveMediaUrl(img.url)} alt={img.alt} style={{ width: 88, height: 60, objectFit: 'cover', display: 'block' }} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <section style={card}>
                <h2 style={h2}>Overview</h2>
                <p style={{ margin: 0, lineHeight: 1.7, color: '#d6cfc2', whiteSpace: 'pre-wrap' }}>{listing.description || listing.short_description}</p>
                {listing.reason_for_selling && (
                  <p style={{ margin: '14px 0 0', fontSize: 13, color: '#a99f8f' }}><strong style={{ color: '#ede6da' }}>Reason for selling:</strong> {listing.reason_for_selling}</p>
                )}
              </section>

              <section style={card}>
                <h2 style={h2}>Metrics &amp; Technical Details</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
                  <Spec label="Monthly Revenue" value={listing.monthly_revenue != null ? `$${Number(listing.monthly_revenue).toLocaleString()}` : null} />
                  <Spec label="Monthly Expenses" value={listing.monthly_expenses != null ? `$${Number(listing.monthly_expenses).toLocaleString()}` : null} />
                  <Spec label="Monthly Profit" value={listing.monthly_profit != null ? `$${Number(listing.monthly_profit).toLocaleString()}` : null} />
                  <Spec label="Monthly Visitors" value={listing.monthly_visitors != null ? Number(listing.monthly_visitors).toLocaleString() : null} />
                  <Spec label="Page Views" value={listing.monthly_page_views != null ? Number(listing.monthly_page_views).toLocaleString() : null} />
                  <Spec label="Platform / CMS" value={listing.platform_cms} />
                  <Spec label="Hosting" value={listing.hosting} />
                  <Spec label="Registrar" value={listing.domain_registrar} />
                  <Spec label="Website Age" value={listing.website_age} />
                  <Spec label="Niche" value={listing.niche} />
                </div>
              </section>

              {(listing.included_assets?.length > 0 || listing.monetization_methods?.length > 0 || listing.traffic_sources?.length > 0 || listing.audience_countries?.length > 0) && (
                <section style={card}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18 }}>
                    <ListBlock title="Included Assets" items={listing.included_assets} />
                    <ListBlock title="Monetization" items={listing.monetization_methods} />
                    <ListBlock title="Traffic Sources" items={listing.traffic_sources} />
                    <ListBlock title="Audience Countries" items={listing.audience_countries} />
                  </div>
                </section>
              )}

              {listing.supporting_documents?.length > 0 && (
                <section style={card}>
                  <h2 style={h2}>Supporting Documents</h2>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {listing.supporting_documents.map((doc, i) => (
                      <a key={doc.id || i} href={resolveMediaUrl(doc.url || doc.path)} target="_blank" rel="noopener noreferrer" style={{ color: '#ff8e7c', fontSize: 13 }}>
                        📄 {doc.name}
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right: Price & Inquiry Form */}
            <aside className="wfs-detail-aside" style={card}>
              <div style={{ fontSize: 10.5, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '.14em', color: '#9e9485' }}>ASKING PRICE</div>
              <div style={{ fontFamily: 'Fraunces, serif', fontSize: 38, color: '#c8311c', lineHeight: 1.1, margin: '4px 0' }}>{listing.formatted_price}</div>
              {listing.is_negotiable && <div style={{ fontSize: 12, color: '#a99f8f', marginBottom: 14 }}>Open to reasonable offers</div>}

              <form onSubmit={submit} style={{ display: 'grid', gap: 10, marginTop: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Inquire / Make an Offer</div>
                {feedback && (
                  <div style={{ padding: '9px 12px', borderRadius: 8, fontSize: 12.5, background: feedback.type === 'ok' ? 'rgba(34,197,94,0.14)' : 'rgba(200,49,28,0.18)', border: `1px solid ${feedback.type === 'ok' ? '#22c55e' : '#c8311c'}` }}>
                    {feedback.text}
                  </div>
                )}
                <input required placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
                <input required type="email" placeholder="Your Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inp} />
                <input placeholder="Phone / WhatsApp (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inp} />
                <input type="number" step="0.01" placeholder="Offer Amount USD (optional)" value={form.offer_amount} onChange={(e) => setForm({ ...form, offer_amount: e.target.value })} style={inp} />
                <textarea required placeholder="Message *" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={{ ...inp, resize: 'vertical' }} />
                <button type="submit" disabled={submitting} style={{ padding: '12px 18px', borderRadius: 999, border: 0, background: '#c8311c', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                  {submitting ? 'Sending…' : 'Send Inquiry'}
                </button>
              </form>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

function Spec({ label, value }) {
  if (!value) return null;
  return (
    <div style={{ background: '#0c0b09', border: '1px solid rgba(237,230,218,0.08)', borderRadius: 8, padding: 11 }}>
      <div style={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '.1em', color: '#8a8174', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3 }}>{value}</div>
    </div>
  );
}

function ListBlock({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <div style={{ fontSize: 10.5, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '.12em', color: '#9e9485', textTransform: 'uppercase', marginBottom: 6 }}>{title}</div>
      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#d6cfc2', lineHeight: 1.7 }}>
        {items.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
    </div>
  );
}

const card = { border: '1px solid rgba(237,230,218,0.12)', borderRadius: 14, padding: 20, background: '#14120f' };
const h2 = { fontFamily: 'Fraunces, serif', fontSize: 20, margin: '0 0 12px', fontWeight: 500 };
const inp = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(237,230,218,0.18)', background: '#0c0b09', color: '#ede6da', fontSize: 13, fontFamily: 'inherit' };
