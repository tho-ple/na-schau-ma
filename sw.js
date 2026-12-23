// Seite zuerst aus dem Netz, ohne Netz aus dem Speicher; Kartenbilder und Schriften zuerst aus dem Speicher.
const V = "nsm-3"; self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(["./", "stil.css", "app.js", "glanz.js", "karten.json", "ruecken.svg"]))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("nsm-") && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/api/") || u.searchParams.has("k")) return;
  const netz = () => fetch(e.request).then(r => { if (r.ok && !r.redirected) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; });
  e.respondWith(/\/(karten|schrift)\//.test(u.pathname) ? caches.match(e.request).then(r => r || netz()) : netz().catch(() => caches.match(e.request).then(r => r || Response.error()))); });
