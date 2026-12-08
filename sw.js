const C='mess-v5';
const CDN=['https://cdnjs.cloudflare.com/','https://www.gstatic.com/firebasejs/'];
const CORE=['./','index.html','config.js','manifest.webmanifest','icon-192.png','icon-512.png',
 ...['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`),
 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const cdn=CDN.some(p=>r.url.startsWith(p)),own=new URL(r.url).origin===location.origin;
 if(!cdn&&!own)return;
 const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res});
 e.respondWith(cdn?caches.match(r).then(m=>m||net()):net().catch(()=>caches.match(r,{ignoreSearch:true})))});
