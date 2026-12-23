import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi, resolveMediaUrl } from '../services/api';
import SicksaintLogo from '../components/SicksaintLogo';

export default function WebsitesForSalePage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = 'Websites for Sale — SICKSAINT';
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setLoading(true);
      publicApi
        .websitesForSale({ q: search || undefined, category: category || undefined, sort, page })
        .then((res) => {
          setItems(res.data || []);
          setMeta(res.meta || { current_page: 1, last_page: 1, total: 0 });
          setCategories(res.categories || []);
        })
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }, 200);
    return () => window.clearTimeout(t);
  }, [search, category, sort, page]);

  return (
    <div style={{ minHeight: '100vh', background: '#0c0b09', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <header style={{ maxWidth: 1200, margin: '0 auto', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(237,230,218,0.1)', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/" style={{ textDecoration: 'none' }}><SicksaintLogo variant="mobile" size="sm" /></Link>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 12, fontFamily: "'IBM Plex Mono', monospace" }}>
          <Link to="/" style={{ color: '#b4aa9a', textDecoration: 'none' }}>HOME</Link>
          <Link to="/catalog" style={{ color: '#b4aa9a', textDecoration: 'none' }}>CATALOG</Link>
          <Link to="/contact" style={{ color: '#ede6da', textDecoration: 'none', border: '1px solid rgba(237,230,218,0.25)', padding: '7px 14px', borderRadius: 999 }}>CONTACT</Link>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '44px 24px 72px' }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: '.18em', color: '#c8311c', marginBottom: 10 }}>
          MARKETPLACE // WEBSITES FOR SALE
        </div>
        <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(30px, 5vw, 52px)', fontWeight: 500, margin: '0 0 12px', lineHeight: 1.08 }}>
          Ready websites. <span style={{ fontStyle: 'italic', color: '#c8311c' }}>Buy directly.</span>
        </h1>
        <p style={{ color: '#a99f8f', maxWidth: 620, margin: '0 0 28px', fontSize: 15, lineHeight: 1.6 }}>
          Verified digital properties available for acquisition. Direct handover, full domain and source-code ownership, clear USD pricing.
        </p>

        <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search websites, niches, domains…"
            style={{ flex: '1 1 240px', maxWidth: 340, background: '#14120f', border: '1px solid rgba(237,230,218,0.16)', borderRadius: 999, padding: '10px 16px', color: '#ede6da', fontSize: 13 }}
          />
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} style={{ background: '#14120f', border: '1px solid rgba(237,230,218,0.16)', borderRadius: 999, padding: '10px 16px', color: '#ede6da', fontSize: 13 }}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ background: '#14120f', border: '1px solid rgba(237,230,218,0.16)', borderRadius: 999, padding: '10px 16px', color: '#ede6da', fontSize: 13 }}>
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {loading ? (
          <div style={{ color: '#9e9485', padding: '40px 0' }}>Loading available websites…</div>
        ) : items.length === 0 ? (
          <div style={{ border: '1px solid rgba(237,230,218,0.12)', borderRadius: 14, padding: 36, background: '#14120f', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'Fraunces, serif', margin: '0 0 8px' }}>No websites currently available</h3>
            <p style={{ color: '#a99f8f', margin: 0, fontSize: 14 }}>Check back soon or contact us for a custom build.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {items.map((item) => (
              <article key={item.id} style={{ border: '1px solid rgba(237,230,218,0.12)', borderRadius: 14, overflow: 'hidden', background: '#14120f', display: 'flex', flexDirection: 'column' }}>
                <Link to={`/websites-for-sale/${item.slug}`} style={{ display: 'block', aspectRatio: '16/10', background: '#0c0b09', overflow: 'hidden' }}>
                  {item.featured_image_url ? (
                    <img src={resolveMediaUrl(item.featured_image_url)} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                  ) : null}
                </Link>
                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 10.5, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '.12em', color: '#9e9485', textTransform: 'uppercase' }}>{item.category || 'Website'}</span>
                    <span style={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", padding: '3px 8px', borderRadius: 999, background: item.status === 'featured' ? 'rgba(200,49,28,0.2)' : 'rgba(237,230,218,0.08)', color: item.status === 'featured' ? '#ff8e7c' : '#d6cfc2', textTransform: 'uppercase' }}>{item.status_label}</span>
                  </div>
                  <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, margin: 0, fontWeight: 500 }}>{item.name}</h2>
                  <p style={{ margin: 0, fontSize: 13.5, color: '#a99f8f', lineHeight: 1.5, flex: 1 }}>{item.short_description || item.niche}</p>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 11.5, fontFamily: "'IBM Plex Mono', monospace", color: '#b4aa9a', borderTop: '1px solid rgba(237,230,218,0.08)', paddingTop: 10 }}>
                    {item.monthly_visitors ? <span>{Number(item.monthly_visitors).toLocaleString()} visits/mo</span> : null}
                    {item.monthly_revenue ? <span>${Number(item.monthly_revenue).toLocaleString()}/mo rev</span> : null}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <div>
                      <strong style={{ fontSize: 22, color: '#c8311c', fontFamily: 'Fraunces, serif' }}>{item.formatted_price}</strong>
                      {item.is_negotiable ? <span style={{ fontSize: 11, color: '#8a8174', marginLeft: 6 }}>Negotiable</span> : null}
                    </div>
                    <Link to={`/websites-for-sale/${item.slug}`} style={{ textDecoration: 'none', background: '#ede6da', color: '#0c0b09', padding: '8px 16px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {meta.last_page > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 32 }}>
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: '8px 16px', borderRadius: 999, border: '1px solid rgba(237,230,218,0.2)', background: 'transparent', color: '#ede6da', cursor: 'pointer' }}>Previous</button>
            <span style={{ alignSelf: 'center', fontSize: 12, color: '#9e9485' }}>Page {meta.current_page} of {meta.last_page}</span>
            <button type="button" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} style={{ padding: '8px 16px', borderRadius: 999, border: '1px solid rgba(237,230,218,0.2)', background: 'transparent', color: '#ede6da', cursor: 'pointer' }}>Next</button>
          </div>
        )}
      </main>
    </div>
  );
}
