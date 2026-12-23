import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from './AdminToast';

export default function AdminSettings() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.settings().then((r) => setSettings(r.settings || {})).catch(() => showToast('Failed to load settings', 'error'));
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({
        site_name: settings.site_name || 'SICKSAINT',
        site_tagline: settings.site_tagline || '',
        contact_email: settings.contact_email || '',
        whatsapp_number: settings.whatsapp_number || '',
        business_hours: settings.business_hours || '',
        studio_location: settings.studio_location || '',
        footer_summary: settings.footer_summary || '',
        footer_copyright: settings.footer_copyright || '',
        instagram_url: settings.instagram_url || null,
        facebook_url: settings.facebook_url || null,
        linkedin_url: settings.linkedin_url || null,
        github_url: settings.github_url || null,
        announcement_bar: settings.announcement_bar || '',
        announcement_enabled: Boolean(settings.announcement_enabled === true || settings.announcement_enabled === '1' || settings.announcement_enabled === 'true'),
        maintenance_mode: Boolean(settings.maintenance_mode === true || settings.maintenance_mode === '1' || settings.maintenance_mode === 'true'),
      });
      showToast('Website settings saved');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const isTrue = (v) => v === true || v === '1' || v === 'true' || v === 1;

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">General Settings</h1>
          <p className="adm-page-sub">Brand details, contact channels, announcement bar, social links, and maintenance mode.</p>
        </div>
      </div>

      <form onSubmit={saveSettings} style={{ display: 'grid', gap: 16 }}>
        <div className="adm-card">
          <div className="adm-label" style={{ marginBottom: 12 }}>Brand &amp; Contact</div>
          <div className="adm-grid-2">
            <div className="adm-field"><label className="adm-label">Site Name</label><input className="adm-input" required value={settings.site_name || ''} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Tagline</label><input className="adm-input" value={settings.site_tagline || ''} onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Contact Email</label><input className="adm-input" required type="email" value={settings.contact_email || ''} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">WhatsApp Number</label><input className="adm-input" required value={settings.whatsapp_number || ''} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Business Hours</label><input className="adm-input" value={settings.business_hours || ''} onChange={(e) => setSettings({ ...settings, business_hours: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Location</label><input className="adm-input" value={settings.studio_location || ''} onChange={(e) => setSettings({ ...settings, studio_location: e.target.value })} /></div>
          </div>
          <div className="adm-field"><label className="adm-label">Footer Summary</label><textarea className="adm-textarea" style={{ minHeight: 62 }} value={settings.footer_summary || ''} onChange={(e) => setSettings({ ...settings, footer_summary: e.target.value })} /></div>
          <div className="adm-field"><label className="adm-label">Footer Copyright</label><input className="adm-input" value={settings.footer_copyright || ''} onChange={(e) => setSettings({ ...settings, footer_copyright: e.target.value })} /></div>
        </div>

        <div className="adm-card">
          <div className="adm-label" style={{ marginBottom: 12 }}>Announcement Bar &amp; Site Mode</div>
          <div className="adm-field">
            <label className="adm-label">Announcement Text (shown above header when enabled)</label>
            <input className="adm-input" placeholder="e.g. Booking new websites for January — WhatsApp for scope" value={settings.announcement_bar || ''} onChange={(e) => setSettings({ ...settings, announcement_bar: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', gap: 7, alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={isTrue(settings.announcement_enabled)} onChange={(e) => setSettings({ ...settings, announcement_enabled: e.target.checked })} />
              Enable Announcement Bar
            </label>
            <label style={{ display: 'flex', gap: 7, alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={isTrue(settings.maintenance_mode)} onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })} />
              Maintenance Mode Flag
            </label>
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-label" style={{ marginBottom: 12 }}>Social Media Links (leave blank until ready)</div>
          <div className="adm-grid-2">
            <div className="adm-field"><label className="adm-label">Instagram URL</label><input className="adm-input" value={settings.instagram_url || ''} onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Facebook URL</label><input className="adm-input" value={settings.facebook_url || ''} onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">LinkedIn URL</label><input className="adm-input" value={settings.linkedin_url || ''} onChange={(e) => setSettings({ ...settings, linkedin_url: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">GitHub URL</label><input className="adm-input" value={settings.github_url || ''} onChange={(e) => setSettings({ ...settings, github_url: e.target.value })} /></div>
          </div>
        </div>

        <div>
          <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
            <Save size={14} /> {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
