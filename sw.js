/* Mess Monitor — Service Worker
   নতুন ভার্সন প্রকাশের সময় শুধু নিচের VERSION বদলান; পুরনো ক্যাশ নিজে থেকে মুছে যাবে। */
const VERSION = 'mess-v3';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'config.js',
  'css/fonts.css', 'css/base.css', 'css/header-nav.css', 'css/export-print.css', 'css/pages.css',
  'fonts/noto-serif-latin.woff', 'fonts/noto-serif-bengali.woff',
  'img/logo.png', 'img/mess-logo.jpg', 'img/favicon-64.png', 'img/apple-touch-icon.png',
  'js/01-core.js', 'js/02-members-period.js', 'js/03-fixed-bills.js', 'js/04-data-store.js',
  'js/05-auth.js', 'js/06-mess.js', 'js/07-accounts.js', 'js/08-view.js', 'js/09-payments.js',
  'js/10-reports-forms.js', 'js/11-meals-members.js', 'js/12-actions.js', 'js/13-backup.js',
  'js/14-export-share.js', 'js/15-pwa-boot.js', 'js/16-extras-ui.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // একটি ফাইল না পেলে (যেমন config.js নেই) পুরো ইনস্টল যেন না আটকায়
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
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // Firebase/CDN/Google সরাসরি নেটওয়ার্কে
  if (u.pathname.startsWith('/__/')) return;                        // Firebase Hosting auth হেল্পার — কখনো ক্যাশ নয়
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
