export function pushDataLayer(event, payload = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ...payload,
  });
}

export function trackPageView(path, title) {
  pushDataLayer('page_view', {
    page_path: path,
    page_title: title || document.title,
  });
}
