import { useEffect, useState } from 'react';
import { Plus, Edit3, Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

export default function AdminUsers() {
  const { showToast } = useToast();
  const [admins, setAdmins] = useState([]);
  const [roles, setRoles] = useState({});
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await adminApi.admins();
      setAdmins(res.admins || []);
      setRoles(res.roles || {});
      setErr('');
    } catch (e) {
      setErr(e?.response?.data?.message || 'Access denied. Super Administrator role required.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await adminApi.updateAdmin(form.id, form);
        showToast('Administrator updated');
      } else {
        await adminApi.createAdmin(form);
        showToast('Administrator created');
      }
      setForm(null);
      await load();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Save failed', 'error');
    }
  };

  if (err) return <div className="adm-card" style={{ color: '#ff8e7c' }}>{err}</div>;

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Administrators &amp; Roles</h1>
          <p className="adm-page-sub">Manage backend-enforced RBAC accounts (Super Admin, Admin, Editor).</p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ name: '', email: '', password: '', role: 'editor', is_active: true })}>
          <Plus size={14} /> Add Admin
        </button>
      </div>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last Login</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.name}</strong></td>
                <td>{a.email}</td>
                <td><span className="adm-badge adm-badge-muted">{roles[a.role] || a.role}</span></td>
                <td><span className={`adm-badge ${a.is_active ? 'adm-badge-green' : 'adm-badge-red'}`}>{a.is_active ? 'Active' : 'Disabled'}</span></td>
                <td style={{ color: '#8a8174' }}>{a.last_login_at?.slice(0, 16).replace('T', ' ') || 'Never'}</td>
                <td style={{ textAlign: 'right' }}>
                  <button type="button" className="adm-btn" style={{ padding: 6 }} onClick={() => setForm({ ...a, password: '' })}><Edit3 size={13} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="adm-modal-backdrop" onClick={() => setForm(null)}>
          <form className="adm-modal" style={{ maxWidth: 460 }} onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 14px', fontFamily: 'Fraunces, serif' }}>{form.id ? 'Edit Administrator' : 'Add Administrator'}</h3>
            <div className="adm-field"><label className="adm-label">Name</label><input className="adm-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            {!form.id && <div className="adm-field"><label className="adm-label">Email</label><input className="adm-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>}
            <div className="adm-field">
              <label className="adm-label">Role</label>
              <select className="adm-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="super_admin">Super Administrator</option>
                <option value="admin">Administrator</option>
                <option value="editor">Content Editor</option>
              </select>
            </div>
            <div className="adm-field"><label className="adm-label">{form.id ? 'New Password (optional, min 10 chars)' : 'Password (min 10 chars)'}</label><input className="adm-input" type="password" required={!form.id} minLength={10} value={form.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 14 }}>
              <input type="checkbox" checked={Boolean(form.is_active)} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Account active
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary"><Save size={13} /> Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
