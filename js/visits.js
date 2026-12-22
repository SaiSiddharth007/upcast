// Anonymous page counts through Vercel Web Analytics: no cookies, and only on the main live site.
// Pages live after the # in the address, which the counter ignores, so each one is reported by name.
const COUNTED = location.hostname === 'upcast-cpp.vercel.app';
if (COUNTED) {
  window.va = window.va || ((...a) => { (window.vaq = window.vaq || []).push(a); });
  const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; s.dataset.disableAutoTrack = '1'; document.head.append(s);
}
let lastVisit = '';
function countVisit(page) {
  const path = page === 'home' ? '/' : '/' + page;
  if (COUNTED && path !== lastVisit) window.va('pageview', { path, route: path }); lastVisit = path;
}
