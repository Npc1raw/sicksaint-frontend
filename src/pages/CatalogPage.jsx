import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi, resolveMediaUrl } from '../services/api';
import SicksaintLogo from '../components/SicksaintLogo';
import '../assets/muse.css';

export default function CatalogPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (q = '') => {
    setLoading(true);
    publicApi
      .catalog(q ? { q } : {})
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div id="ssfull" style={{ minHeight: '100vh', background: '#100e0b', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <nav>
        <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
          <SicksaintLogo variant="primary" />
        </Link>
        <div className="links">
          <Link to="/" style={{ textDecoration: 'none' }}><span>HOME</span></Link>
          <Link to="/contact" style={{ textDecoration: 'none' }}><span>CONTACT</span></Link>
        </div>
      </nav>

      <section style={{ borderTop: 'none', paddingTop: 44, paddingBottom: 72 }}>
        <div className="eyebrow">WEBSITE CATALOG</div>
        <h2>Ready websites &amp; <span className="it">listings.</span></h2>
        <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
          <input
            className="searchBox"
            style={{ flex: 1, marginBottom: 0 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search websites..."
          />
          <button type="button" className="primary" onClick={() => load(search)}>Search</button>
        </div>

        {loading ? (
          <p className="desc">Loading catalog...</p>
        ) : items.length === 0 ? (
          <div className="card"><p className="desc">No website listings found.</p></div>
        ) : (
          <div className="grid">
            {items.map((item) => (
              <div key={item.slug} className="card">
                {item.thumbnail_url && (
                  <div className="imgWrap"><img className="siteImg" src={resolveMediaUrl(item.thumbnail_url)} alt={item.name} /></div>
                )}
                <div className="num">{item.category_name || item.entry_type_label}</div>
                <h3>{item.name}</h3>
                <p className="desc">{item.short_description}</p>
                <div className="price">{item.formatted_price || 'Custom Quote'}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  {item.live_preview_url && (
                    <a className="btn" style={{ flex: 1, marginTop: 0, textDecoration: 'none', textAlign: 'center' }} href={item.live_preview_url} target="_blank" rel="noopener noreferrer">View Website</a>
                  )}
                  <a className="btn" style={{ flex: 1, marginTop: 0, background: '#c8311c', borderColor: '#c8311c', color: '#fff', textDecoration: 'none', textAlign: 'center' }} href={`https://wa.me/923165163794?text=${encodeURIComponent(`Assalam-o-Alaikum, I am interested in ${item.name}.`)}`} target="_blank" rel="noopener noreferrer">Inquire</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
