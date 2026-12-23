import { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: '#a99f8f' }}>Loading dashboard metrics...</p>;

  const stats = data?.stats || {};
  const cards = [
    ['Total Users', stats.users ?? 0],
    ['Services', `${stats.published_services ?? 0} / ${stats.services ?? 0}`],
    ['Websites For Sale', stats.websites_for_sale ?? 0],
    ['New Inquiries', stats.new_inquiries ?? 0],
    ['Total Inquiries', stats.inquiries ?? 0],
    ['FAQs & Media', `${stats.faqs ?? 0} FAQs · ${stats.media ?? 0} Files`],
  ];

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 28 }}>Dashboard Overview</h1>
        <p style={{ margin: '4px 0 0', color: '#a99f8f', fontSize: 14 }}>Live statistics from your Laravel backend.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        {cards.map(([label, val]) => (
          <div key={label} style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 14, padding: 18, background: '#14120f' }}>
            <div style={{ fontSize: 11, fontFamily: "'IBM Plex Mono'", color: '#a99f8f', textTransform: 'uppercase' }}>{label}</div>
            <div style={{ fontSize: 26, fontFamily: 'Fraunces, serif', fontWeight: 700, marginTop: 8 }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        <div style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 14, padding: 18, background: '#14120f' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Recent Inquiries</h2>
          {(data?.recent_inquiries || []).length === 0 ? (
            <p style={{ color: '#a99f8f', fontSize: 13 }}>No inquiries yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.recent_inquiries.map((inq) => (
                <div key={inq.id} style={{ paddingBottom: 10, borderBottom: '1px solid rgba(237,230,218,.08)', fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{inq.name}</strong>
                    <span style={{ color: '#e86a58', fontSize: 11, textTransform: 'uppercase' }}>{inq.status}</span>
                  </div>
                  <div style={{ color: '#a99f8f', fontSize: 12 }}>{inq.service_required} · {inq.email}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 14, padding: 18, background: '#14120f' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Recent Activity</h2>
          {(data?.recent_logs || []).length === 0 ? (
            <p style={{ color: '#a99f8f', fontSize: 13 }}>No activity logged yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.recent_logs.map((log) => (
                <div key={log.id} style={{ paddingBottom: 10, borderBottom: '1px solid rgba(237,230,218,.08)', fontSize: 13 }}>
                  <div>{log.description}</div>
                  <div style={{ color: '#a99f8f', fontSize: 11 }}>{log.action}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
