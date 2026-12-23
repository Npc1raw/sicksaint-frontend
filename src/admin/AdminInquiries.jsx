import { useEffect, useState } from 'react';
import { Download, Trash2, Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

export default function AdminInquiries() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [notesDraft, setNotesDraft] = useState({});

  const load = async (opts = {}) => {
    const res = await adminApi.inquiries({
      status: opts.status ?? statusFilter,
      q: opts.q ?? search,
    });
    setInquiries(res.inquiries || []);
    setStatuses(res.statuses || {});
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      load().catch(() => showToast('Failed to load inquiries', 'error'));
    }, 200);
    return () => window.clearTimeout(t);
  }, [statusFilter, search]);

  const updateRow = async (inq, nextStatus, nextNotes) => {
    try {
      await adminApi.updateInquiry(inq.id, {
        status: nextStatus,
        internal_notes: nextNotes ?? notesDraft[inq.id] ?? inq.internal_notes ?? '',
      });
      showToast(`Inquiry #${inq.id} updated`);
      await load();
    } catch {
      showToast('Update failed', 'error');
    }
  };

  const remove = async (inq) => {
    if (!window.confirm(`Delete inquiry #${inq.id} from ${inq.name}?`)) return;
    await adminApi.deleteInquiry(inq.id);
    showToast('Inquiry deleted');
    await load();
  };

  const exportCsv = async () => {
    try {
      await adminApi.exportInquiriesCsv({ status: statusFilter });
      showToast('CSV export started');
    } catch {
      showToast('Export failed', 'error');
    }
  };

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Inquiries / CRM</h1>
          <p className="adm-page-sub">Search, filter, annotate, update status, and export customer leads to CSV.</p>
        </div>
        <button type="button" className="adm-btn" onClick={exportCsv}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input className="adm-input" style={{ maxWidth: 280 }} placeholder="Search name, email, service, country…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="adm-select" style={{ maxWidth: 180 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {Object.entries(statuses).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </div>

      {inquiries.length === 0 ? (
        <div className="adm-card" style={{ color: '#8a8174' }}>No inquiries match the current filter.</div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {inquiries.map((inq) => (
            <div key={inq.id} className="adm-card" style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 14 }}>{inq.name}</strong>{' '}
                  <span style={{ color: '#9e9485', fontSize: 12 }}>({inq.email} · {inq.country})</span>
                  <div style={{ fontSize: 12, color: '#ff8e7c', marginTop: 2 }}>
                    #{inq.id} · {inq.service_required} · {inq.project_budget || 'No budget'} · {inq.created_at?.slice(0, 10)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select
                    className="adm-select"
                    style={{ width: 140 }}
                    value={inq.status}
                    onChange={(e) => updateRow(inq, e.target.value)}
                  >
                    {Object.entries(statuses).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                  </select>
                  <button type="button" className="adm-btn adm-btn-danger" style={{ padding: 7 }} onClick={() => remove(inq)} title="Delete"><Trash2 size={13} /></button>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#d6cfc2' }}>{inq.project_details || inq.details}</p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  className="adm-input"
                  placeholder="Internal notes (private to admin team)…"
                  value={notesDraft[inq.id] ?? inq.internal_notes ?? ''}
                  onChange={(e) => setNotesDraft((prev) => ({ ...prev, [inq.id]: e.target.value }))}
                />
                <button type="button" className="adm-btn" onClick={() => updateRow(inq, inq.status)}>
                  <Save size={13} /> Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
