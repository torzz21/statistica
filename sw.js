/* Uso senza rete: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata.
   Le librerie esterne hanno versione fissa: prima la copia salvata. */
const COPIA = 'statistica-v3';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'motore/stile.css', 'motore/elenco.js', 'motore/motore.js', 'motore/indice.js', 'motore/icona-192.png', 'motore/esercizi.js', 'motore/visite.js',
  ...['basi', 'istogrammi', 'gauss', 'prob', 'discrete', 'cov', 'pdf', 'prop', 'concetti', 'esame'].map(n => 'esercizi/' + n + '.js'),
  ...['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map(n => 'episodi/ep' + n + '.js')];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(COPIA).then(c => Promise.allSettled(FILE.map(f => c.add(f))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('statistica-') && x !== COPIA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith('http')) return;
  const mio = new URL(r.url).origin === location.origin;
  const salva = x => { if (x && (x.ok || x.type === 'opaque')) { const y = x.clone(); caches.open(COPIA).then(c => c.put(r, y)); } return x; };
  const copia = () => caches.match(r, { ignoreSearch: mio });
  e.respondWith(mio ? fetch(r, { cache: 'no-cache' }).then(salva).catch(() => copia().then(x => x || Response.error())) : copia().then(x => x || fetch(r).then(salva)));
});
