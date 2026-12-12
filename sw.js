/* Mess Monitor — Service Worker
   নতুন ভার্সন প্রকাশের সময় শুধু নিচের VERSION বদলান; পুরনো ক্যাশ নিজে থেকে মুছে যাবে। */
const VERSION = 'mess-v5';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'config.js', 'css/app.css?v=4', 'js/app.js?v=4', 'js/extras.js?v=4',
  'fonts/noto-serif-latin.woff', 'fonts/noto-serif-bengali.woff', 'img/favicon-64.png', 'img/apple-touch-icon.png', 'img/logo-hd.png', 'icon-192.png', 'icon-512.png'];
const CDN = ['cdnjs.cloudflare.com', 'www.gstatic.com'];   // ছবি/PDF লাইব্রেরি ও Firebase স্ক্রিপ্ট

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (CDN.includes(u.hostname) && /\.js$/.test(u.pathname)) {       // লাইব্রেরি: একবার নামলে ক্যাশ থেকেই
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(r);
      if (hit) return hit;
      try { const res = await fetch(r); if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }
      catch (x) { return Response.error(); }
    }));
    return;
  }
  if (u.origin !== location.origin) return;                         // Firebase API/Google সরাসরি নেটওয়ার্কে
  if (u.pathname.startsWith('/__/')) return;
  if (r.mode === 'navigate') {                                      // পেজ: আগে নেটওয়ার্ক, না পেলে ক্যাশ
    e.respondWith(fetch(r).then(res => {
      const cp = res.clone(); caches.open(VERSION).then(c => c.put('index.html', cp)); return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {              // ফাইল: ক্যাশ থেকে দ্রুত, পেছনে হালনাগাদ
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
