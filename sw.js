// Guarda la pantalla de Stash en el teléfono para abrirla sin internet. No guarda tus cuentas ni tu clave.
const CAJA = 'stash-1', BASE = self.registration.scope, FIJOS = [BASE, BASE + 'icono.png', BASE + 'manifest.json'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CAJA).then(c => c.addAll(FIJOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function renovar(u) {
  const r = await fetch(u, { cache: 'no-cache' });
  if (!r.ok || r.redirected) return;
  const caja = await caches.open(CAJA);
  if (u !== BASE) return caja.put(u, r);
  const nueva = await r.clone().text(), vieja = await (await caja.match(u))?.text();
  if (!nueva.includes('id="hero"') || nueva === vieja) return;
  await caja.put(u, r);
  if (vieja) (await self.clients.matchAll()).forEach(c => c.postMessage('nueva'));
}
self.addEventListener('fetch', e => {
  const q = e.request, u = q.mode === 'navigate' && q.url.split(/[?#]/)[0].replace(/index\.html$/, '') === BASE ? BASE : q.url;
  if (q.method !== 'GET' || !FIJOS.includes(u)) return;
  e.respondWith(caches.match(u).then(r => r || fetch(q)));
  e.waitUntil(renovar(u).catch(() => {}));
});
