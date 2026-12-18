/* Service worker : la page reste utilisable sans réseau (dernier contenu connu).
   Réseau d'abord, cache en secours, donc les mises à jour arrivent dès qu'on est en ligne. */
const V = "menus-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  const key = new Request(u.origin + u.pathname);
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(V).then(k => k.put(key, c)); }
      return res;
    }).catch(() => caches.match(key).then(m => m || caches.match("./index.html")))
  );
});
