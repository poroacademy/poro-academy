// PORO ACADEMY service worker: সবসময় সর্বশেষ ভার্সন আগে (network-first), নেট না থাকলে শেষ সেভ করা পেজ
// অফলাইনের জন্য: CDN লাইব্রেরি, ফন্ট ও কভার ছবিও জমিয়ে রাখে।
const C = 'poro-v2', X = 'poro-x2';
const CDN = /^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\/|\.supabase\.co\/storage\//;
const PRE = [
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js',
  'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap'
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(X).then((c) => Promise.all(PRE.map((u) => fetch(u).then((r) => r.ok && c.put(u, r)).catch(() => {})))));
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C && k !== X).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin) {
    if (!CDN.test(r.url)) return;
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(X).then((c) => c.put(r, cp)); }
      return res;
    })));
    return;
  }
  if (u.pathname.endsWith('.apk')) return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then((m) => m || caches.match('/') || caches.match('/index.html')))
  );
});
