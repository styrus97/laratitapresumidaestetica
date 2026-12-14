// Service worker: permite instalar las apps, abrirlas rápido y usarlas sin conexión
const CACHE = "ratita-v76";
const ARCHIVOS = ["./", "./index.html", "./agenda.html", "./estilos.css", "./comun.js", "./juego.js", "./vuelo.js", "./adviento.js", "./navidad.js", "./nube.js",
  "./manifest.json", "./agenda.webmanifest",
  "./img-raton.png", "./img-nombre.png", "./img-icon-192.png", "./img-icon-512.png", "./img-apple-touch-icon.png",
  "./img-icon-agenda-192.png", "./img-icon-agenda-512.png",
  "./img-ico-laser.png", "./img-ico-facial.png", "./img-ico-pestanas.png", "./img-ico-manicura.png", "./img-ico-solarium.png",
  "./img-ico-laser-pequena.png", "./img-ico-laser-mediana.png", "./img-ico-laser-grande.png",
  "./img-ico-bono.png", "./img-ico-corporal.png",
  "./img-ico-cera-cejas.png", "./img-ico-cera-labio.png", "./img-ico-cera-facial.png", "./img-ico-cera-axilas.png", "./img-ico-cera-brazos.png", "./img-ico-cera-ingles.png", "./img-ico-cera-piernas.png", "./img-ico-cera.png",
  "./img-productos-sun-soul.jpg", "./img-productos-sophistique-1.jpg", "./img-productos-sophistique-2.jpg"];
// Piezas de fuera que la app necesita para arrancar (Firebase y las letras). Se guardan para no depender de la cobertura.
const EXTERNOS = ["https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js",
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Montserrat:wght@400;500;600&display=swap"];
// Si la red tarda más que esto, se abre con lo guardado (y se actualiza por detrás)
const ESPERA = 3000;

const guardar = (clave, r) => caches.open(CACHE).then(c => c.put(clave, r)).catch(() => {});
const traerExterno = url => fetch(url, {mode: "cors", credentials: "omit"}).then(r => { if (r.ok) guardar(url, r.clone()); return r; });

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))
    .then(() => Promise.all(EXTERNOS.map(u => traerExterno(u).catch(() => {})))));   // si falla alguno externo, no pasa nada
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

// Archivos propios: se pide la versión nueva (precios y promos al día), pero si la red tarda o no hay, se usa la guardada
function propio(e){
  const req = e.request;
  const red = fetch(req.url, {cache: "no-cache"}).then(r => { if (r.ok) guardar(req, r.clone()); return r; });
  e.waitUntil(red.then(() => {}, () => {}));   // la copia nueva se termina de guardar aunque ya se haya abierto con la vieja
  const reserva = () => caches.match(req, {ignoreSearch: true}).then(m => m ||
    (req.mode === "navigate" ? caches.match(/agenda/.test(req.url) ? "./agenda.html" : "./index.html") : undefined));
  return new Promise(resolve => {
    let hecho = false;
    const dar = r => { if (!hecho && r){ hecho = true; resolve(r); } };
    // Red lenta: misma versión guardada exacta (nunca mezclar archivos de versiones distintas)
    const t = setTimeout(() => caches.match(req).then(dar), ESPERA);
    red.then(r => { clearTimeout(t); dar(r); })
       .catch(() => { clearTimeout(t); reserva().then(m => dar(m || Response.error())); });
  });
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin) return e.respondWith(propio(e));
  // Firebase (archivo con versión fija) y letras: primero lo guardado
  if ((url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) ||
      url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com"){
    return e.respondWith(caches.match(e.request.url).then(m => m || traerExterno(e.request.url)));
  }
  // Todo lo demás (base de datos, inicio de sesión, avisos) va directo a internet: el service worker no se mete
});
