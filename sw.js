// Service worker: permite instalar las apps y usarlas sin conexión
const CACHE = "ratita-v74";
const ARCHIVOS = ["./", "./index.html", "./agenda.html", "./estilos.css", "./comun.js", "./juego.js", "./vuelo.js", "./adviento.js", "./navidad.js", "./nube.js",
  "./manifest.json", "./agenda.webmanifest",
  "./img-raton.png", "./img-nombre.png", "./img-icon-192.png", "./img-icon-512.png", "./img-apple-touch-icon.png",
  "./img-icon-agenda-192.png", "./img-icon-agenda-512.png",
  "./img-ico-laser.png", "./img-ico-facial.png", "./img-ico-pestanas.png", "./img-ico-manicura.png", "./img-ico-solarium.png",
  "./img-ico-laser-pequena.png", "./img-ico-laser-mediana.png", "./img-ico-laser-grande.png",
  "./img-ico-bono.png", "./img-ico-corporal.png",
  "./img-ico-cera-cejas.png", "./img-ico-cera-labio.png", "./img-ico-cera-facial.png", "./img-ico-cera-axilas.png", "./img-ico-cera-brazos.png", "./img-ico-cera-ingles.png", "./img-ico-cera-piernas.png", "./img-ico-cera.png",
  "./img-productos-sun-soul.jpg", "./img-productos-sophistique-1.jpg", "./img-productos-sophistique-2.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Al tocar un aviso de cita: abrir (o traer al frente) la agenda
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(ls => {
    const a = ls.find(c => /agenda/.test(c.url));
    return a ? a.focus() : self.clients.openWindow("./agenda.html");
  }));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Archivos propios: siempre pide la versión nueva (así los cambios de precios/promos se ven al momento)
  const propio = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    (propio ? fetch(e.request.url, {cache: "no-cache"}) : fetch(e.request)).then(r => {
      // Solo se guardan respuestas correctas (nunca errores ni páginas a medias)
      if (r.ok && r.type !== "opaque"){ const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("./index.html")))
  );
});
