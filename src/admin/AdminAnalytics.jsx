import { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminApi.analytics().then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="adm-card">Loading real database metrics…</div>;

  const statusEntries = Object.entries(data.inquiries_by_status || {});
  const maxStatus = Math.max(1, ...statusEntries.map(([, v]) => Number(v)));

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Analytics &amp; Tracking</h1>
          <p className="adm-page-sub">Live counts from the SICKSAINT database only — zero fabricated traffic or revenue numbers.</p>
        </div>
        <span className="adm-badge adm-badge-green">GTM: {data.gtm_container_id}</span>
      </div>

      <div className="adm-grid-4" style={{ marginBottom: 16 }}>
        <div className="adm-card"><div className="adm-label">Total Inquiries</div><div style={{ fontSize: 28, fontFamily: 'Fraunces, serif' }}>{data.inquiries_total}</div></div>
        <div className="adm-card"><div className="adm-label">Last 30 Days</div><div style={{ fontSize: 28, fontFamily: 'Fraunces, serif' }}>{data.inquiries_last_30_days}</div></div>
        <div className="adm-card"><div className="adm-label">Published Services</div><div style={{ fontSize: 28, fontFamily: 'Fraunces, serif' }}>{data.content_counts?.published_services}</div></div>
        <div className="adm-card"><div className="adm-label">Websites For Sale</div><div style={{ fontSize: 28, fontFamily: 'Fraunces, serif' }}>{data.content_counts?.websites_for_sale}</div></div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card">
          <div className="adm-label">Inquiries by Status</div>
          {statusEntries.length ? statusEntries.map(([status, count]) => (
            <div key={status} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ textTransform: 'capitalize' }}>{status.replace('_', ' ')}</span>
                <strong>{count}</strong>
              </div>
              <div style={{ height: 7, borderRadius: 99, background: 'rgba(237,230,218,0.08)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(Number(count) / maxStatus) * 100}%`, background: '#c8311c' }} />
              </div>
            </div>
          )) : <div style={{ color: '#8a8174', fontSize: 12 }}>No inquiries submitted yet.</div>}
        </div>

        <div className="adm-card">
          <div className="adm-label">Content Footprint</div>
          <div style={{ display: 'grid', gap: 8, fontSize: 12.5 }}>
            {Object.entries(data.content_counts || {}).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(237,230,218,0.06)', paddingBottom: 6 }}>
                <span style={{ textTransform: 'capitalize', color: '#b4aa9a' }}>{k.replace(/_/g, ' ')}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
