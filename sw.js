// Garde l'appli dans le téléphone pour qu'elle s'ouvre sans connexion.
const NOM = 'calque-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NOM).then(c => c.addAll(['./', 'icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('calque-') && n !== NOM).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const cle = e.request.mode === 'navigate' ? './' : e.request;
  const frais = fetch(e.request).then(async r => {
    if (r.ok) { const c = await caches.open(NOM); await c.put(cle, r.clone()); }
    return r;
  });
  e.respondWith(caches.open(NOM).then(c => c.match(cle)).then(r => r || frais));
  e.waitUntil(frais.catch(() => {}));
});
