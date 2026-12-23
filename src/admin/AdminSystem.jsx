import { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

export default function AdminSystem() {
  const [health, setHealth] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    adminApi.systemHealth().then(setHealth).catch(() => {});
    adminApi.activityLogs().then((r) => setLogs(r.logs || [])).catch(() => {});
  }, []);

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">System Health &amp; Activity Logs</h1>
          <p className="adm-page-sub">Live Laravel runtime diagnostics and recent administrative audit trail.</p>
        </div>
        {health && <span className={`adm-badge ${health.status === 'healthy' ? 'adm-badge-green' : 'adm-badge-red'}`}>{health.status}</span>}
      </div>

      {health && (
        <div className="adm-grid-4" style={{ marginBottom: 16 }}>
          <div className="adm-card"><div className="adm-label">PHP / Laravel</div><div style={{ fontSize: 16, fontWeight: 600 }}>{health.php_version} / {health.laravel_version}</div></div>
          <div className="adm-card"><div className="adm-label">Database</div><div style={{ fontSize: 16, fontWeight: 600 }}>{health.database?.driver} ({health.database?.connected ? 'Connected' : 'Down'})</div></div>
          <div className="adm-card"><div className="adm-label">Environment</div><div style={{ fontSize: 16, fontWeight: 600 }}>{health.environment} (debug: {String(health.debug_mode)})</div></div>
          <div className="adm-card"><div className="adm-label">CMS Sections / Revisions</div><div style={{ fontSize: 16, fontWeight: 600 }}>{health.counts?.cms_sections} / {health.counts?.cms_revisions}</div></div>
        </div>
      )}

      <div className="adm-card adm-table-wrap">
        <div className="adm-label" style={{ marginBottom: 10 }}>Recent Activity Logs ({logs.length})</div>
        <table className="adm-table">
          <thead><tr><th>Action</th><th>Description</th><th>Actor</th><th>Time</th></tr></thead>
          <tbody>
            {logs.length ? logs.map((l) => (
              <tr key={l.id}>
                <td><span className="adm-badge adm-badge-muted">{l.action}</span></td>
                <td>{l.description}</td>
                <td>{l.user?.name || 'System'}</td>
                <td style={{ color: '#8a8174', whiteSpace: 'nowrap' }}>{l.created_at?.slice(0, 19).replace('T', ' ')}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} style={{ color: '#8a8174', padding: 16 }}>No activity recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
