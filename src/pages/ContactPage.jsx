import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../services/api';
import { pushDataLayer } from '../utils/gtm';
import SicksaintLogo from '../components/SicksaintLogo';
import { ChannelIcon } from '../components/SocialIcons';
import { DEFAULT_CONTACT, getContactChannels } from '../utils/contact';
import '../assets/muse.css';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    country: 'Pakistan',
    service_required: 'Website Development',
    project_budget: '$300 USD',
    preferred_contact_method: 'whatsapp',
    project_details: '',
  });
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await publicApi.submitInquiry({ ...form, source_page: 'contact' });
      pushDataLayer('generate_lead', { event_category: 'contact', service: form.service_required });
      setStatus({ ok: true, msg: res.message || 'Inquiry submitted successfully.' });
      setForm((p) => ({ ...p, project_details: '' }));
    } catch (err) {
      setStatus({ ok: false, msg: err?.response?.data?.message || 'Please check required fields and try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="ssfull" style={{ minHeight: '100vh', background: '#100e0b', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <nav>
        <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
          <SicksaintLogo variant="primary" />
        </Link>
        <div className="links">
          <Link to="/" style={{ textDecoration: 'none' }}><span>HOME</span></Link>
          <Link to="/catalog" style={{ textDecoration: 'none' }}><span>CATALOG</span></Link>
        </div>
      </nav>

      <section style={{ borderTop: 'none', paddingTop: 44, paddingBottom: 72 }}>
        <h2>Start your <span className="it">project.</span></h2>

        <div className="quoteGrid">
          <form onSubmit={submit}>
            <input className="field" required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="field" type="email" required placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="field" required placeholder="Country *" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <select className="field" value={form.service_required} onChange={(e) => setForm({ ...form, service_required: e.target.value })}>
              <option>Website Development</option>
              <option>Domain &amp; Hosting</option>
              <option>Software Installation</option>
              <option>Meta Advertising</option>
              <option>Google Ads &amp; Analytics</option>
              <option>Online Business Setup</option>
              <option>Package 01 — Advertising Campaign ($70/week)</option>
              <option>Package 02 — Website Development ($300+)</option>
              <option>Package 03 — Complete Digital Growth ($350+)</option>
            </select>
            <textarea className="field" required placeholder="Project details *" value={form.project_details} onChange={(e) => setForm({ ...form, project_details: e.target.value })} />
            {status && <p style={{ color: status.ok ? '#86efac' : '#fca5a5', fontSize: 13, marginBottom: 10 }}>{status.msg}</p>}
            <button type="submit" className="primary" disabled={saving}>{saving ? 'Sending...' : 'Send Inquiry'}</button>
          </form>

          <div className="card">
            <div className="num">DIRECT CHANNELS</div>
            <h3>SICKSAINT Studio</h3>
            <div className="contactRow"><span>WHATSAPP</span><b><a href={DEFAULT_CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>{DEFAULT_CONTACT.whatsappNumber}</a></b></div>
            <div className="contactRow"><span>EMAIL</span><b><a href={`mailto:${DEFAULT_CONTACT.email}`} style={{ textDecoration: 'none' }}>{DEFAULT_CONTACT.email}</a></b></div>
            <div className="contactRow"><span>HOURS</span><b>Mon–Sat · 10:00–20:00 PKT</b></div>
            <div className="socials">
              {getContactChannels().map((ch) => (
                <a
                  key={ch.key}
                  className="soc"
                  href={ch.href}
                  target={ch.external ? '_blank' : undefined}
                  rel={ch.external ? 'noopener noreferrer' : undefined}
                  aria-label={ch.label}
                  style={{ textDecoration: 'none' }}
                >
                  <ChannelIcon channel={ch.key} size={15} />
                  <span>{ch.label}</span>
                </a>
              ))}
            </div>
            <a className="waBtn" href={DEFAULT_CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}>Chat on WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  );
}
