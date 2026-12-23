import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi, resolveMediaUrl } from '../services/api';
import SicksaintLogo from '../components/SicksaintLogo';

export default function CmsPageView() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setPage(null);
    publicApi.page(slug)
      .then((res) => {
        setPage(res.page);
        if (res.page?.meta_title) document.title = res.page.meta_title;
      })
      .catch(() => setError('Page not found or not published yet.'));
  }, [slug]);

  return (
    <div style={{ minHeight: '100vh', background: '#0c0b09', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <header style={{ maxWidth: 1080, margin: '0 auto', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(237,230,218,0.1)' }}>
        <Link to="/" style={{ textDecoration: 'none' }}><SicksaintLogo variant="mobile" size="sm" /></Link>
        <Link to="/" style={{ color: '#ede6da', fontSize: 12, textDecoration: 'none', border: '1px solid rgba(237,230,218,0.2)', padding: '7px 14px', borderRadius: 999 }}>← Back Home</Link>
      </header>
      <main style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px' }}>
        {error ? (
          <div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 32 }}>404</h1>
            <p style={{ color: '#a99f8f' }}>{error}</p>
          </div>
        ) : !page ? (
          <p style={{ color: '#a99f8f' }}>Loading page…</p>
        ) : (
          <article>
            {page.hero_image && (
              <img src={resolveMediaUrl(page.hero_image)} alt={page.title} style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 12, marginBottom: 24 }} />
            )}
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(28px, 5vw, 44px)', margin: '0 0 12px', lineHeight: 1.1 }}>{page.heading}</h1>
            {page.summary && <p style={{ fontSize: 17, color: '#b4aa9a', margin: '0 0 28px', lineHeight: 1.6 }}>{page.summary}</p>}
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.75, fontSize: 15, color: '#e2dbd0' }}>{page.body}</div>
          </article>
        )}
      </main>
    </div>
  );
}
