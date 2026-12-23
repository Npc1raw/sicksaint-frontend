import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../services/api';
import SicksaintLogo from '../components/SicksaintLogo';
import '../assets/muse.css';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .serviceDetail(slug)
      .then((res) => setService(res.service))
      .catch(() => setService(null))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div id="ssfull" style={{ minHeight: '100vh', background: '#100e0b', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <nav>
        <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
          <SicksaintLogo variant="primary" />
        </Link>
        <div className="links">
          <Link to="/" style={{ textDecoration: 'none' }}><span>HOME</span></Link>
          <Link to="/catalog" style={{ textDecoration: 'none' }}><span>CATALOG</span></Link>
          <Link to="/contact" style={{ textDecoration: 'none' }}><span>CONTACT</span></Link>
        </div>
      </nav>

      <section style={{ borderTop: 'none', paddingTop: 48, paddingBottom: 72 }}>
        {loading ? (
          <p className="desc">Loading service details...</p>
        ) : !service ? (
          <div className="card">
            <h2>Service not found</h2>
            <Link to="/" className="btn" style={{ display: 'inline-block', width: 'auto', textDecoration: 'none' }}>Back Home</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 28 }}>
            <div>
              <div className="eyebrow">{service.category_name || 'SERVICE'}</div>
              <h1>{service.name}</h1>
              <p className="lead" style={{ maxWidth: 680 }}>{service.short_description}</p>
              <div style={{ marginTop: 18, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="price" style={{ margin: 0 }}>{service.formatted_price || 'Custom Quote'}</span>
                <Link to="/contact" className="primary" style={{ textDecoration: 'none' }}>Request Quote</Link>
                <a className="start" href={`https://wa.me/923165163794?text=${encodeURIComponent(`Assalam-o-Alaikum, I am interested in ${service.name}.`)}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>Ask on WhatsApp</a>
              </div>
            </div>

            {service.detailed_description && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Scope &amp; Overview</h3>
                <p className="desc" style={{ whiteSpace: 'pre-line' }}>{service.detailed_description}</p>
              </div>
            )}

            <div className="grid">
              {service.key_features?.length > 0 && (
                <div className="card">
                  <div className="num">FEATURES</div>
                  <h3>Included</h3>
                  {service.key_features.map((f, i) => <div key={i} className="service"><b>{f}</b></div>)}
                </div>
              )}
              {service.deliverables?.length > 0 && (
                <div className="card">
                  <div className="num">DELIVERABLES</div>
                  <h3>What You Receive</h3>
                  {service.deliverables.map((d, i) => <div key={i} className="service"><b>{d}</b></div>)}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
