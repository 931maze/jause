/* Damit das Buch auch ohne Netz aufgeht. Zuerst wird immer im Netz nachgeschaut, so haben alle die neueste Fassung.
   Erst wenn das nicht klappt oder länger als vier Sekunden dauert, kommt die Kopie vom letzten Mal.
   Hier geht es nur um die Dateien der Seite. Um Einträge und Fotos kümmert sich speicher.js. */
const LAGER = 'essenstagebuch', name = u => u.origin + u.pathname; // ohne den Gruppen-Code, der in der Adresse steht
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(['./', 'config.js'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER), kopie = await lager.match(name(u));
    const netz = fetch(e.request).then(async a => { if (a.ok) await lager.put(name(u), a.clone()); return a.status < 500 || !kopie ? a : kopie; });
    if (!kopie) return netz;
    e.waitUntil(netz.catch(() => {})); return Promise.race([netz.catch(() => kopie), new Promise(ok => setTimeout(ok, 4000, kopie))]);
  })());
});
