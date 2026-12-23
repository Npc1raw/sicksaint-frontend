import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import CatalogPage from './pages/CatalogPage';
import ContactPage from './pages/ContactPage';
import CmsPageView from './pages/CmsPageView';
import WebsitesForSalePage from './pages/WebsitesForSalePage';
import WebsiteListingDetailPage from './pages/WebsiteListingDetailPage';
import AdminLayout from './layouts/AdminLayout';
import AdminLogin from './admin/AdminLogin';
import { trackPageView } from './utils/gtm';

// Lazy-loaded admin modules so the public site & login stay fast and lightweight
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const AdminVisualEditor = lazy(() => import('./admin/AdminVisualEditor'));
const AdminBannerCarousel = lazy(() => import('./admin/AdminBannerCarousel'));
const AdminPages = lazy(() => import('./admin/AdminPages'));
const AdminNavigation = lazy(() => import('./admin/AdminNavigation'));
const AdminWebsitesForSale = lazy(() => import('./admin/AdminWebsitesForSale'));
const AdminServices = lazy(() => import('./admin/AdminServices'));
const AdminCatalog = lazy(() => import('./admin/AdminCatalog'));
const AdminPackages = lazy(() => import('./admin/AdminPackages'));
const AdminTestimonials = lazy(() => import('./admin/AdminTestimonials'));
const AdminFaqs = lazy(() => import('./admin/AdminFaqs'));
const AdminMediaLibrary = lazy(() => import('./admin/AdminMediaLibrary'));
const AdminInquiries = lazy(() => import('./admin/AdminInquiries'));
const AdminSeo = lazy(() => import('./admin/AdminSeo'));
const AdminAnalytics = lazy(() => import('./admin/AdminAnalytics'));
const AdminSettings = lazy(() => import('./admin/AdminSettings'));
const AdminUsers = lazy(() => import('./admin/AdminUsers'));
const AdminSystem = lazy(() => import('./admin/AdminSystem'));

function GtmTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location]);
  return null;
}

function AdminShortcut() {
  const navigate = useNavigate();
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);
  return null;
}

function ProtectedAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0c0b09', color: '#ede6da', fontSize: 13 }}>
        Verifying session…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function AdminLoader() {
  return <div style={{ padding: 24, color: '#9e9485', fontSize: 13 }}>Loading module…</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <GtmTracker />
        <AdminShortcut />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/websites-for-sale" element={<WebsitesForSalePage />} />
          <Route path="/websites-for-sale/:slug" element={<WebsiteListingDetailPage />} />
          <Route path="/pages/:slug" element={<CmsPageView />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdmin>
                <AdminLayout />
              </ProtectedAdmin>
            }
          >
            <Route index element={<Suspense fallback={<AdminLoader />}><AdminDashboard /></Suspense>} />
            <Route path="editor" element={<Suspense fallback={<AdminLoader />}><AdminVisualEditor /></Suspense>} />
            <Route path="banner-carousel" element={<Suspense fallback={<AdminLoader />}><AdminBannerCarousel /></Suspense>} />
            <Route path="pages" element={<Suspense fallback={<AdminLoader />}><AdminPages /></Suspense>} />
            <Route path="navigation" element={<Suspense fallback={<AdminLoader />}><AdminNavigation /></Suspense>} />
            <Route path="websites-for-sale" element={<Suspense fallback={<AdminLoader />}><AdminWebsitesForSale /></Suspense>} />
            <Route path="services" element={<Suspense fallback={<AdminLoader />}><AdminServices /></Suspense>} />
            <Route path="catalog" element={<Suspense fallback={<AdminLoader />}><AdminCatalog /></Suspense>} />
            <Route path="packages" element={<Suspense fallback={<AdminLoader />}><AdminPackages /></Suspense>} />
            <Route path="testimonials" element={<Suspense fallback={<AdminLoader />}><AdminTestimonials /></Suspense>} />
            <Route path="faqs" element={<Suspense fallback={<AdminLoader />}><AdminFaqs /></Suspense>} />
            <Route path="media" element={<Suspense fallback={<AdminLoader />}><AdminMediaLibrary /></Suspense>} />
            <Route path="inquiries" element={<Suspense fallback={<AdminLoader />}><AdminInquiries /></Suspense>} />
            <Route path="seo" element={<Suspense fallback={<AdminLoader />}><AdminSeo /></Suspense>} />
            <Route path="analytics" element={<Suspense fallback={<AdminLoader />}><AdminAnalytics /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<AdminLoader />}><AdminSettings /></Suspense>} />
            <Route path="admins" element={<Suspense fallback={<AdminLoader />}><AdminUsers /></Suspense>} />
            <Route path="system" element={<Suspense fallback={<AdminLoader />}><AdminSystem /></Suspense>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
