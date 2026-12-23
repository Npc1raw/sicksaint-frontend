import { useEffect, useState } from 'react';
import { adminApi, resolveMediaUrl } from '../services/api';

export default function AdminCatalog() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', entry_type: 'for_sale', starting_price: '250', live_preview_url: '', short_description: '', catalog_category_id: '' });
  const [msg, setMsg] = useState('');

  const load = () => {
    adminApi.catalog().then((res) => {
      setItems(res.items || []);
      setCategories(res.categories || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const createItem = async (e) => {
    e.preventDefault();
    setMsg('');
    await adminApi.createCatalog({
      ...form,
      starting_price: form.starting_price ? Number(form.starting_price) : null,
      catalog_category_id: form.catalog_category_id ? Number(form.catalog_category_id) : null,
      is_published: true,
    });
    setForm({ name: '', entry_type: 'for_sale', starting_price: '250', live_preview_url: '', short_description: '', catalog_category_id: '' });
    setMsg('Listing created.');
    load();
  };

  const updatePrice = async (id, price) => {
    await adminApi.updateCatalogPrice(id, price === '' ? null : Number(price));
    setMsg('Price updated.');
    load();
  };

  const handleThumb = async (id, file) => {
    if (!file) return;
    await adminApi.uploadCatalogThumbnail(id, file);
    setMsg('Thumbnail updated.');
    load();
  };

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <h1 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 26 }}>Websites &amp; Catalog</h1>
      {msg && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(34,197,94,.15)', border: '1px solid #22c55e', fontSize: 13 }}>{msg}</div>}

      <form onSubmit={createItem} style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 14, padding: 18, background: '#14120f', display: 'grid', gap: 10 }}>
        <strong>Add New Listing</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <input required placeholder="Website Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
          <input type="number" placeholder="Price USD" value={form.starting_price} onChange={(e) => setForm({ ...form, starting_price: e.target.value })} style={inp} />
          <input type="url" placeholder="Live Preview URL" value={form.live_preview_url} onChange={(e) => setForm({ ...form, live_preview_url: e.target.value })} style={inp} />
          <select value={form.catalog_category_id} onChange={(e) => setForm({ ...form, catalog_category_id: e.target.value })} style={inp}>
            <option value="">Category (optional)</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <input required placeholder="Short description" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} style={inp} />
        <button type="submit" style={btnPrimary}>Add Listing</button>
      </form>

      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((item) => (
          <div key={item.id} style={{ border: '1px solid rgba(237,230,218,.14)', borderRadius: 12, padding: 14, background: '#14120f', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {item.thumbnail_url && <img src={resolveMediaUrl(item.thumbnail_url)} alt={item.name} style={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 6 }} />}
              <div>
                <strong>{item.name}</strong>
                <div style={{ fontSize: 12, color: '#a99f8f' }}>{item.entry_type_label} · {item.formatted_price || 'Custom Quote'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="number"
                defaultValue={item.starting_price ?? ''}
                onBlur={(e) => updatePrice(item.id, e.target.value)}
                style={{ ...inp, width: 90 }}
                title="Blur to save price"
              />
              <label style={{ ...btnGhost, cursor: 'pointer' }}>
                Photo
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleThumb(item.id, e.target.files?.[0])} />
              </label>
              <button type="button" onClick={() => adminApi.toggleCatalog(item.id).then(load)} style={btnGhost}>
                {item.is_published ? 'Published' : 'Draft'}
              </button>
              <button type="button" onClick={() => { if (confirm(`Delete ${item.name}?`)) adminApi.deleteCatalog(item.id).then(load); }} style={btnDanger}>Delete</button>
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
