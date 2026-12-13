/* Mess Monitor — Service Worker
   নতুন ভার্সন প্রকাশের সময় শুধু নিচের VERSION বদলান; পুরনো ক্যাশ নিজে থেকে মুছে যাবে। */
const VERSION = 'mess-v6';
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
  if (r.mode === 'navigate') {                                      // পেজ: ক্যাশ থেকে সঙ্গে সঙ্গে খোলে, পেছনে নতুন ভার্সন নামায়
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      let hit = await c.match('index.html');
      await c.delete('upd-flag');
      const upd = fetch(new Request(r.url, { cache: 'no-cache' })).then(async res => {
        if (res && res.ok) {
          const sig = x => x && (x.headers.get('etag') || x.headers.get('last-modified') || x.headers.get('content-length'));
          const a = sig(hit), b = sig(res);
          await c.put('index.html', res.clone());
          if (hit && a && b && a !== b) {                               // নতুন ভার্সন এসেছে: পেজকে জানাও
            await c.put('upd-flag', new Response('1'));
            self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(cl => cl.postMessage({ t: 'upd' })));
          }
        }
        return res;
      }).catch(() => null);
      if (hit) {
        e.waitUntil(upd);
        if (hit.redirected) hit = new Response(hit.body, { status: 200, statusText: 'OK', headers: hit.headers });
        return hit;
      }
      return (await upd) || Response.error();                           // প্রথমবার: নেটওয়ার্ক থেকে
    })());
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {              // ফাইল: ক্যাশ থেকে দ্রুত, পেছনে হালনাগাদ
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

self.addEventListener('message', e => {                              // পেজ জিজ্ঞেস করলে: নতুন ভার্সন নামানো আছে কিনা
  if (e.data && e.data.t === 'chk' && e.source)
    e.waitUntil(caches.open(VERSION).then(c => c.match('upd-flag')).then(h => { if (h) e.source.postMessage({ t: 'upd' }); }));
});
