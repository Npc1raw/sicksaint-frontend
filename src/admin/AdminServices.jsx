import { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ service_category_id: '', name: '', starting_price: '', price_label: '', short_description: '' });
  const [msg, setMsg] = useState('');

  const load = () => {
    adminApi.services().then((res) => {
      setServices(res.services || []);
      setCategories(res.categories || []);
      if (!form.service_category_id && res.categories?.length) {
        setForm((p) => ({ ...p, service_category_id: String(res.categories[0].id) }));
      }
    });
  };

  useEffect(() => {
    load();
  }, []);

  const createService = async (e) => {
    e.preventDefault();
    await adminApi.createService({
      ...form,
      service_category_id: Number(form.service_category_id),
      starting_price: form.starting_price ? Number(form.starting_price) : null,
      is_published: true,
    });
    setForm((p) => ({ ...p, name: '', starting_price: '', price_label: '', short_description: '' }));
    setMsg('Service added.');
    load();
  };

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <h1 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 26 }}>Services Management</h1>
      {msg && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(34,197,94,.15)', border: '1px solid #22c55e', fontSize: 13 }}>{msg}</div>}

      <form onSubmit={createService} style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 14, padding: 18, background: '#14120f', display: 'grid', gap: 10 }}>
        <strong>Add Service</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <select required value={form.service_category_id} onChange={(e) => setForm({ ...form, service_category_id: e.target.value })} style={inp}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="Service Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
          <input type="number" placeholder="Starting Price USD" value={form.starting_price} onChange={(e) => setForm({ ...form, starting_price: e.target.value })} style={inp} />
          <input placeholder="Price Label (e.g. From $50)" value={form.price_label} onChange={(e) => setForm({ ...form, price_label: e.target.value })} style={inp} />
        </div>
        <input required placeholder="Short description" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} style={inp} />
        <button type="submit" style={btnPrimary}>Add Service</button>
      </form>

      <div style={{ display: 'grid', gap: 10 }}>
        {services.map((svc) => (
          <div key={svc.id} style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 12, padding: 14, background: '#14120f', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <strong>{svc.name}</strong>
              <div style={{ fontSize: 12, color: '#a99f8f' }}>{svc.category?.name} · {svc.formatted_price || 'Custom Quote'}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => adminApi.toggleService(svc.id).then(load)} style={btnGhost}>
                {svc.is_published ? 'Published' : 'Draft'}
              </button>
              <button type="button" onClick={() => { if (confirm(`Delete ${svc.name}?`)) adminApi.deleteService(svc.id).then(load); }} style={btnDanger}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inp = { padding: '9px 12px', borderRadius: 8, border: '1px solid rgba(237,230,218,.2)', background: '#0c0b09', color: '#ede6da', fontSize: 13 };
const btnPrimary = { padding: '10px 18px', borderRadius: 999, border: 0, background: '#c8311c', color: '#fff', fontWeight: 600, cursor: 'pointer', width: 'fit-content' };
const btnGhost = { padding: '7px 12px', borderRadius: 8, border: '1px solid rgba(237,230,218,.2)', background: 'transparent', color: '#ede6da', fontSize: 12, cursor: 'pointer' };
const btnDanger = { ...btnGhost, borderColor: '#c8311c', color: '#fca5a5' };
