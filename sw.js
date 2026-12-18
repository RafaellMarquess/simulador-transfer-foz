// Service worker: app offline-first. Mude VERSAO ao publicar mudanças para forçar a atualização.
const VERSAO = "v1";
const CACHE_APP = `transfer-foz-app-${VERSAO}`;
const CACHE_TILES = "transfer-foz-tiles";
const MAX_TILES = 400;

const APP_SHELL = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/app.js", "js/busca.js", "js/estado.js", "js/geo.js", "js/icones.js", "js/mapa.js", "js/orcamento.js", "js/rota.js", "js/ui.js",
  "data/config.js", "data/zonas.js", "data/motoristas.js", "data/locais.js",
  "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css", "vendor/leaflet/images/layers.png", "vendor/leaflet/images/marker-icon.png",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_APP).then((c) => c.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((k) => k.startsWith("transfer-foz-app-") && k !== CACHE_APP).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function limitar(cache, max) {
  const chaves = await cache.keys();
  if (chaves.length > max) await Promise.all(chaves.slice(0, chaves.length - max).map((k) => cache.delete(k)));
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Tiles do mapa: rede primeiro, cache como reserva (mapa visto antes funciona offline)
  if (url.hostname === "tile.openstreetmap.org") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_TILES);
      try {
        const res = await fetch(req);
        if (res.ok) { cache.put(req, res.clone()); limitar(cache, MAX_TILES); }
        return res;
      } catch {
        return (await cache.match(req)) || Response.error();
      }
    })());
    return;
  }

  // Arquivos do app: cache primeiro, atualiza em segundo plano
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_APP);
      const emCache = await cache.match(req, { ignoreSearch: true });
      const rede = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
      return emCache || (await rede) || (await cache.match("index.html"));
    })());
  }
  // APIs de busca/rota (Photon, Nominatim, OSRM) passam direto: precisam de internet.
});
