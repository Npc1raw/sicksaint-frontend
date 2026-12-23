import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/, '');

export const TOKEN_STORAGE_KEY = 'sicksaint_admin_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    return Promise.reject(error);
  }
);

export function resolveMediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/assets/')) return path;
  if (path.startsWith('/')) return `${BACKEND_ORIGIN}${path}`;
  return `${BACKEND_ORIGIN}/${path}`;
}

export const publicApi = {
  bootstrap: () => apiClient.get('/v1/public/bootstrap').then((r) => r.data),
  serviceDetail: (slug) => apiClient.get(`/v1/public/services/${slug}`).then((r) => r.data),
  catalog: (params) => apiClient.get('/v1/public/catalog', { params }).then((r) => r.data),
  catalogItem: (slug) => apiClient.get(`/v1/public/catalog/${slug}`).then((r) => r.data),
  page: (slug) => apiClient.get(`/v1/public/pages/${slug}`).then((r) => r.data),
  websitesForSale: (params) => apiClient.get('/v1/public/websites-for-sale', { params }).then((r) => r.data),
  websiteForSaleDetail: (slug) => apiClient.get(`/v1/public/websites-for-sale/${slug}`).then((r) => r.data),
  submitWebsiteInquiry: (slug, payload) =>
    apiClient.post(`/v1/public/websites-for-sale/${slug}/inquiries`, payload).then((r) => r.data),
  submitInquiry: (payload) => apiClient.post('/v1/public/inquiries', payload).then((r) => r.data),
};

export const adminApi = {
  login: (credentials) => apiClient.post('/v1/admin/login', credentials).then((r) => r.data),
  me: () => apiClient.get('/v1/admin/me').then((r) => r.data),
  logout: () => apiClient.post('/v1/admin/logout').then((r) => r.data),
  dashboard: () => apiClient.get('/v1/admin/dashboard').then((r) => r.data),

  // Services
  services: () => apiClient.get('/v1/admin/services').then((r) => r.data),
  createService: (payload) => apiClient.post('/v1/admin/services', payload).then((r) => r.data),
  updateService: (id, payload) => apiClient.put(`/v1/admin/services/${id}`, payload).then((r) => r.data),
  toggleService: (id) => apiClient.patch(`/v1/admin/services/${id}/toggle-publish`).then((r) => r.data),
  deleteService: (id) => apiClient.delete(`/v1/admin/services/${id}`).then((r) => r.data),

  // Catalog & Websites For Sale
  catalog: (params) => apiClient.get('/v1/admin/catalog', { params }).then((r) => r.data),
  createCatalog: (payload) => apiClient.post('/v1/admin/catalog', payload).then((r) => r.data),
  updateCatalog: (id, payload) => apiClient.put(`/v1/admin/catalog/${id}`, payload).then((r) => r.data),
  updateCatalogPrice: (id, starting_price) =>
    apiClient.patch(`/v1/admin/catalog/${id}/price`, { starting_price }).then((r) => r.data),
  updateCatalogOrder: (id, sort_order) =>
    apiClient.patch(`/v1/admin/catalog/${id}/order`, { sort_order }).then((r) => r.data),
  toggleCatalog: (id) => apiClient.patch(`/v1/admin/catalog/${id}/toggle-publish`).then((r) => r.data),
  uploadCatalogThumbnail: (id, file) => {
    const fd = new FormData();
    fd.append('thumbnail_file', file);
    return apiClient.post(`/v1/admin/catalog/${id}/thumbnail`, fd).then((r) => r.data);
  },
  deleteCatalog: (id) => apiClient.delete(`/v1/admin/catalog/${id}`).then((r) => r.data),

  // Inquiries / CRM
  inquiries: (params) => apiClient.get('/v1/admin/inquiries', { params }).then((r) => r.data),
  updateInquiry: (id, payload) => apiClient.put(`/v1/admin/inquiries/${id}`, payload).then((r) => r.data),
  deleteInquiry: (id) => apiClient.delete(`/v1/admin/inquiries/${id}`).then((r) => r.data),
  exportInquiriesCsv: async (params = {}) => {
    const res = await apiClient.get('/v1/admin/inquiries/export', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `sicksaint-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },

  // FAQs
  faqs: () => apiClient.get('/v1/admin/faqs').then((r) => r.data),
  createFaq: (payload) => apiClient.post('/v1/admin/faqs', payload).then((r) => r.data),
  updateFaq: (id, payload) => apiClient.put(`/v1/admin/faqs/${id}`, payload).then((r) => r.data),
  deleteFaq: (id) => apiClient.delete(`/v1/admin/faqs/${id}`).then((r) => r.data),

  // Settings
  settings: () => apiClient.get('/v1/admin/settings').then((r) => r.data),
  updateSettings: (payload) => apiClient.put('/v1/admin/settings', payload).then((r) => r.data),

  // Media Library
  media: (params) => apiClient.get('/v1/admin/media', { params }).then((r) => r.data),
  uploadMedia: (file, { alt_text = '', description = '', folder = 'uploads' } = {}) => {
    const fd = new FormData();
    fd.append('file', file);
    if (alt_text) fd.append('alt_text', alt_text);
    if (description) fd.append('description', description);
    fd.append('folder', folder);
    return apiClient.post('/v1/admin/media', fd).then((r) => r.data);
  },
  updateMedia: (id, payload) => apiClient.put(`/v1/admin/media/${id}`, payload).then((r) => r.data),
  deleteMedia: (id) => apiClient.delete(`/v1/admin/media/${id}`).then((r) => r.data),

  // Activity Logs & System Health
  activityLogs: () => apiClient.get('/v1/admin/activity-logs').then((r) => r.data),
  systemHealth: () => apiClient.get('/v1/admin/cms/system-health').then((r) => r.data),

  // CMS — Visual Website Editor (Homepage Sections)
  sections: () => apiClient.get('/v1/admin/cms/sections').then((r) => r.data),
  saveSectionDraft: (id, payload) => apiClient.put(`/v1/admin/cms/sections/${id}/draft`, payload).then((r) => r.data),
  publishSection: (id, payload) => apiClient.post(`/v1/admin/cms/sections/${id}/publish`, payload).then((r) => r.data),
  reorderSections: (order) => apiClient.post('/v1/admin/cms/sections/reorder', { order }).then((r) => r.data),
  sectionRevisions: (id) => apiClient.get(`/v1/admin/cms/sections/${id}/revisions`).then((r) => r.data),
  restoreRevision: (revisionId) => apiClient.post(`/v1/admin/cms/revisions/${revisionId}/restore`).then((r) => r.data),

  // CMS — Packages & Pricing
  packages: () => apiClient.get('/v1/admin/cms/packages').then((r) => r.data),
  createPackage: (payload) => apiClient.post('/v1/admin/cms/packages', payload).then((r) => r.data),
  updatePackage: (id, payload) => apiClient.put(`/v1/admin/cms/packages/${id}`, payload).then((r) => r.data),
  deletePackage: (id) => apiClient.delete(`/v1/admin/cms/packages/${id}`).then((r) => r.data),

  // CMS — Pages
  pages: () => apiClient.get('/v1/admin/cms/pages').then((r) => r.data),
  createPage: (payload) => apiClient.post('/v1/admin/cms/pages', payload).then((r) => r.data),
  updatePage: (id, payload) => apiClient.put(`/v1/admin/cms/pages/${id}`, payload).then((r) => r.data),
  deletePage: (id) => apiClient.delete(`/v1/admin/cms/pages/${id}`).then((r) => r.data),

  // CMS — Navigation Menus
  navItems: () => apiClient.get('/v1/admin/cms/nav-items').then((r) => r.data),
  createNavItem: (payload) => apiClient.post('/v1/admin/cms/nav-items', payload).then((r) => r.data),
  updateNavItem: (id, payload) => apiClient.put(`/v1/admin/cms/nav-items/${id}`, payload).then((r) => r.data),
  deleteNavItem: (id) => apiClient.delete(`/v1/admin/cms/nav-items/${id}`).then((r) => r.data),

  // CMS — Testimonials
  testimonials: () => apiClient.get('/v1/admin/cms/testimonials').then((r) => r.data),
  createTestimonial: (payload) => apiClient.post('/v1/admin/cms/testimonials', payload).then((r) => r.data),
  toggleTestimonial: (id) => apiClient.patch(`/v1/admin/cms/testimonials/${id}/toggle`).then((r) => r.data),
  deleteTestimonial: (id) => apiClient.delete(`/v1/admin/cms/testimonials/${id}`).then((r) => r.data),

  // CMS — SEO Manager
  seoPages: () => apiClient.get('/v1/admin/cms/seo').then((r) => r.data),
  updateSeoPage: (id, payload) => apiClient.put(`/v1/admin/cms/seo/${id}`, payload).then((r) => r.data),

  // CMS — Real DB Analytics
  analytics: () => apiClient.get('/v1/admin/cms/analytics').then((r) => r.data),

  // CMS — Administrators & RBAC
  admins: () => apiClient.get('/v1/admin/cms/admins').then((r) => r.data),
  createAdmin: (payload) => apiClient.post('/v1/admin/cms/admins', payload).then((r) => r.data),
  updateAdmin: (id, payload) => apiClient.put(`/v1/admin/cms/admins/${id}`, payload).then((r) => r.data),

  // Dedicated Websites for Sale Module
  websiteListings: (params) => apiClient.get('/v1/admin/website-listings', { params }).then((r) => r.data),
  createWebsiteListing: (payload) => apiClient.post('/v1/admin/website-listings', payload).then((r) => r.data),
  updateWebsiteListing: (id, payload) => apiClient.put(`/v1/admin/website-listings/${id}`, payload).then((r) => r.data),
  updateWebsiteListingStatus: (id, status) =>
    apiClient.patch(`/v1/admin/website-listings/${id}/status`, { status }).then((r) => r.data),
  duplicateWebsiteListing: (id) => apiClient.post(`/v1/admin/website-listings/${id}/duplicate`).then((r) => r.data),
  deleteWebsiteListing: (id) => apiClient.delete(`/v1/admin/website-listings/${id}`).then((r) => r.data),
  uploadWebsiteListingMedia: (id, file, kind = 'gallery', alt = '') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('kind', kind);
    if (alt) fd.append('alt', alt);
    return apiClient.post(`/v1/admin/website-listings/${id}/media`, fd).then((r) => r.data);
  },
  websiteListingInquiries: (params) => apiClient.get('/v1/admin/website-listing-inquiries', { params }).then((r) => r.data),
  updateWebsiteListingInquiry: (id, payload) =>
    apiClient.put(`/v1/admin/website-listing-inquiries/${id}`, payload).then((r) => r.data),
  deleteWebsiteListingInquiry: (id) =>
    apiClient.delete(`/v1/admin/website-listing-inquiries/${id}`).then((r) => r.data),
};
