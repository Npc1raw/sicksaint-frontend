import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Eye, FileText, Menu as MenuIcon, Briefcase, Globe,
  Tag, MessageSquareQuote, HelpCircle, Image as ImageIcon, Inbox,
  Search, BarChart3, Settings, Shield, Activity, LogOut, ExternalLink,
  PanelLeftClose, PanelLeftOpen, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SicksaintLogo from '../components/SicksaintLogo';
import { ToastProvider } from '../admin/AdminToast';
import '../admin/admin.css';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Website Management',
    items: [
      { to: '/admin/editor', label: 'Visual Editor', icon: Eye },
      { to: '/admin/banner-carousel', label: 'Banner Carousel', icon: ImageIcon },
      { to: '/admin/pages', label: 'Pages', icon: FileText },
      { to: '/admin/navigation', label: 'Navigation', icon: MenuIcon },
    ],
  },
  {
    label: 'Content Management',
    items: [
      { to: '/admin/websites-for-sale', label: 'Websites for Sale', icon: Tag },
      { to: '/admin/services', label: 'Services', icon: Briefcase },
      { to: '/admin/catalog', label: 'Website Catalog', icon: Globe },
      { to: '/admin/packages', label: 'Pricing & Packages', icon: Tag },
      { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
    ],
  },
  {
    label: 'Media',
    items: [
      { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
    ],
  },
  {
    label: 'Customers & Business',
    items: [
      { to: '/admin/inquiries', label: 'Inquiries / CRM', icon: Inbox },
    ],
  },
  {
    label: 'Marketing & SEO',
    items: [
      { to: '/admin/seo', label: 'SEO Manager', icon: Search },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/settings', label: 'General Settings', icon: Settings },
      { to: '/admin/admins', label: 'Administrators', icon: Shield, superOnly: true },
      { to: '/admin/system', label: 'System Health', icon: Activity },
    ],
  },
];

const CRUMB_MAP = {
  '/admin': 'Dashboard',
  '/admin/editor': 'Visual Website Editor',
  '/admin/banner-carousel': 'Banner Carousel',
  '/admin/pages': 'Pages',
  '/admin/navigation': 'Navigation Menus',
  '/admin/websites-for-sale': 'Websites for Sale',
  '/admin/services': 'Services',
  '/admin/catalog': 'Website Catalog',
  '/admin/packages': 'Pricing & Packages',
  '/admin/testimonials': 'Testimonials',
  '/admin/faqs': 'FAQs',
  '/admin/media': 'Media Library',
  '/admin/inquiries': 'Inquiries / CRM',
  '/admin/seo': 'SEO Manager',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'General Settings',
  '/admin/admins': 'Administrators',
  '/admin/system': 'System Health & Logs',
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const currentTitle = CRUMB_MAP[location.pathname] || 'CMS';

  return (
    <ToastProvider>
      <div className="adm-shell">
        <aside className={`adm-sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
          <div className="adm-brand" style={{ justifyContent: collapsed ? 'center' : 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <SicksaintLogo variant="emblem" size="sm" />
              {!collapsed && (
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'Fraunces, serif', fontWeight: 600, fontSize: 15, lineHeight: 1.1 }}>SICKSAINT.</div>
                  <div style={{ fontSize: 9.5, fontFamily: "'IBM Plex Mono', monospace", color: '#8a8174', letterSpacing: '0.16em' }}>CMS PANEL</div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="adm-btn adm-mobile-toggle"
              style={{ padding: 5 }}
              aria-label="Close menu"
            >
              <X size={15} />
            </button>
          </div>

          <div style={{ flex: 1, paddingBottom: 14 }}>
            {NAV_GROUPS.map((group) => {
              const items = group.items.filter((it) => !it.superOnly || user?.role === 'super_admin');
              if (!items.length) return null;
              return (
                <div key={group.label} className="adm-nav-group">
                  {!collapsed && <div className="adm-nav-label">{group.label}</div>}
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        title={collapsed ? item.label : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) => `adm-nav-link ${isActive ? 'active' : ''}`}
                        style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
                      >
                        <Icon size={16} style={{ flexShrink: 0 }} />
                        {!collapsed && <span>{item.label}</span>}
                      </NavLink>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '1px solid rgba(237,230,218,0.08)', padding: 12, display: 'grid', gap: 8 }}>
            {!collapsed && (
              <div style={{ padding: '4px 6px' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#ede6da', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                <div style={{ fontSize: 10.5, fontFamily: "'IBM Plex Mono', monospace", color: '#8a8174', textTransform: 'uppercase' }}>{user?.role || 'admin'}</div>
              </div>
            )}
            <button type="button" onClick={handleLogout} className="adm-btn" style={{ justifyContent: 'center' }} title="Sign Out">
              <LogOut size={14} /> {!collapsed && 'Sign Out'}
            </button>
          </div>
        </aside>

        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 35 }}
          />
        )}

        <div className="adm-main-wrap">
          <header className="adm-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="adm-btn adm-mobile-toggle"
                style={{ padding: 6 }}
                aria-label="Open menu"
              >
                <MenuIcon size={16} />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="adm-btn"
                style={{ padding: 6 }}
                aria-label="Toggle sidebar"
              >
                {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
              </button>
              <div style={{ fontSize: 12, color: '#8a8174', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                <span>Admin</span>
                <span style={{ margin: '0 7px' }}>/</span>
                <strong style={{ color: '#ede6da', fontWeight: 500 }}>{currentTitle}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link to="/" target="_blank" rel="noreferrer" className="adm-btn" style={{ textDecoration: 'none' }}>
                <ExternalLink size={13} /> <span>View Site</span>
              </Link>
            </div>
          </header>

          <main className="adm-content">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
