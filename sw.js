const V = 'antena-tracks-202612152355';
const CORE = ['./', 'icon-180.png','icon-192.png','icon-512.png','index.html','js/engine.js','js/exchange.js','js/instruments.js','js/main.js','js/project.js','js/ui-arrange.js','js/ui-core.js','js/ui-editor.js','js/ui-files.js','js/ui-inst.js','js/ui-mixer.js','js/util.js','manifest.webmanifest','plugins/antena-drums.meta.js','plugins/antena-drums.worklet.js','plugins/antena-masterbus.meta.js','plugins/antena-masterbus.worklet.js','plugins/antena-masteringsuite.meta.js','plugins/antena-masteringsuite.worklet.js','plugins/antena-rescue.meta.js','plugins/antena-rescue.worklet.js','plugins/antena-vocalspro.meta.js','plugins/antena-vocalspro.worklet.js','style.css'];
const CDN = ['https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@500;600;700&display=swap'];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })));
    await Promise.all(CDN.map(async (u) => { try { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await c.put(u, r); } catch (_) {} }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isPage = req.mode === 'navigate' || (url.origin === location.origin && (url.pathname.endsWith('/') || url.pathname.endsWith('index.html')));
  if (isPage) {
    e.respondWith((async () => {
      const c = await caches.open(V);
      try {
        const r = await Promise.race([fetch(req), new Promise((_, ko) => setTimeout(() => ko(new Error('timeout')), 4000))]);
        if (r && r.ok) c.put('index.html', r.clone());
        return r;
      } catch (_) { return (await c.match('index.html')) || (await c.match('./')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = (await c.match(req, { ignoreVary: true })) || (await c.match(req.url, { ignoreVary: true }));
    if (hit) return hit;
    try {
      const r = await fetch(req);
      const ok = url.origin === location.origin || /^https:\/\/fonts\.(gstatic|googleapis)\.com\//.test(req.url);
      if (r && (r.ok || r.type === 'opaque') && ok) c.put(req, r.clone());
      return r;
    } catch (err) { return Response.error(); }
  })());
});
