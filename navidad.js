/* Ambientación de Navidad de la app de las clientas.
   NAVIDAD.tema: 0 = sin decorar · 1 = Noche de estrellas · 2 = Menta nevada · 3 = Rojo y dorado
   NAVIDAD.hasta: el último día que se ve (después vuelve sola al diseño de siempre).
   Pone el logo de la Ratita con gorro de Papá Noel y saco de regalos, estrellitas que brillan y nieve. */
const NAVIDAD = {tema: 1, hasta: "2027-01-06"};
(() => {
  // Solo en pruebas en el ordenador: ?tema=1|2|3 para ver cada diseño
  const local = /(^|\.)localhost$|^127\.0\.0\.1$/.test(location.hostname);
  const q = local ? new URLSearchParams(location.search).get("tema") : null;
  const tema = q != null && q !== "" ? +q : NAVIDAD.tema;
  const hoy = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
  if (!tema || hoy > NAVIDAD.hasta) return;

  /* Logo: la Ratita con gorro de Papá Noel y su saco de regalos (sobre el dibujo de siempre) */
  const logo = (blanco, saco = "#c62f3b", sacoLuz = "#e8505c", sacoCuello = "#8a1c26", borde = "") => `<svg class="nav-logo" viewBox="-10 -30 420 400" role="img" aria-label="La Ratita con gorro de Papá Noel y un saco de regalos">
    <image href="img-raton.png" width="400" height="367" ${blanco ? 'filter="url(#nvBlanco)"' : ""}/>
    <defs><filter id="nvBlanco"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter></defs>
    <!-- Saco de regalos -->
    <g class="nav-saco">
      <rect x="44" y="196" width="34" height="34" rx="3" fill="#2f7d68" transform="rotate(-12 61 213)"/><path d="M58 194 L64 230 M44 214 L78 208" stroke="#e0a43a" stroke-width="6" transform="rotate(-12 61 213)"/>
      <rect x="84" y="184" width="30" height="40" rx="3" fill="#ff5caa" transform="rotate(10 99 204)"/><path d="M99 184 L99 224 M84 202 L114 202" stroke="#fff" stroke-width="5" transform="rotate(10 99 204)"/>
      <path d="M99 182 C90 168 80 174 92 184 M101 182 C110 168 120 174 108 184" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" transform="rotate(10 99 204)"/>
      <path d="M30 236 C18 272 22 330 62 346 C98 358 140 346 146 310 C152 276 136 246 122 230 C100 224 60 224 30 236Z" fill="${saco}"/>
      <path d="M46 250 C38 280 40 316 60 334" fill="none" stroke="${sacoLuz}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
      <path d="M30 234 C60 222 100 222 124 230" fill="none" stroke="${sacoCuello}" stroke-width="8" stroke-linecap="round"/>
      <path d="M78 288 l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1z" fill="#ffd36e"/>
    </g>
    <!-- Gorro de Papá Noel -->
    <g class="nav-gorro" transform="translate(6 -16) rotate(-14 185 96)">
      <path d="M142 92 C146 60 160 34 196 24 C222 18 246 30 262 52 C250 44 236 42 228 52 C222 64 226 80 228 92 Z" fill="#d62839" ${borde}/>
      <path d="M150 86 C158 58 176 40 200 34" fill="none" stroke="#ff6b78" stroke-width="5" stroke-linecap="round" opacity=".6"/>
      <rect x="132" y="84" width="106" height="24" rx="12" fill="#fff" stroke="#e6e6e6" stroke-width="2"/>
      <circle cx="264" cy="58" r="14" fill="#fff" stroke="#e6e6e6" stroke-width="2"/>
    </g></svg>`;

  /* Logo elegido por la usuaria (diseño 1): la Ratita en blanco con el gorro puesto en la cabeza,
     dentro de un aro dorado con una ramita de acebo arriba y otra abajo (como su imagen de «Feliz Navidad») */
  const ramita = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0 C-8 -14 -26 -16 -40 -8 C-32 -6 -34 2 -26 2 C-30 10 -18 14 -12 8 C-10 14 -2 12 0 0Z" fill="#2f7d68"/>
    <path d="M0 0 C8 -14 26 -16 40 -8 C32 -6 34 2 26 2 C30 10 18 14 12 8 C10 14 2 12 0 0Z" fill="#3c9a7f"/>
    <path d="M-6 -2 C-14 -8 -24 -9 -32 -6 M6 -2 C14 -8 24 -9 32 -6" fill="none" stroke="#1f5c4c" stroke-width="1.6"/>
    <circle cx="-5" cy="2" r="5.5" fill="#d62839"/><circle cx="5" cy="0" r="5.5" fill="#e0384a"/><circle cx="0" cy="8" r="5.5" fill="#c62f3b"/>
    <circle cx="-6.5" cy="0.5" r="1.6" fill="#fff" opacity=".7"/><circle cx="3.5" cy="-1.5" r="1.6" fill="#fff" opacity=".7"/></g>`;
  const logoAro = () => `<svg class="nav-logo nav-aro" viewBox="0 -12 444 472" role="img" aria-label="La Ratita con gorro de Papá Noel">
    <defs><filter id="nvBlanco"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>
      <radialGradient id="nvBrillo"><stop offset="0" stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="222" cy="224" r="212" fill="url(#nvBrillo)"/>
    <circle cx="222" cy="224" r="212" fill="none" stroke="#e0a43a" stroke-width="3"/>
    <circle cx="222" cy="224" r="203" fill="none" stroke="#e0a43a" stroke-width="1" opacity=".5"/>
    <image href="img-raton.png" x="-3" y="40" width="400" height="367" filter="url(#nvBlanco)"/>
    <!-- Gorro puesto en la cabeza, con la punta y el pompón caídos hacia la cara -->
    <!-- Mismo gorro y misma posición que la tarjeta «¡Feliz Navidad!» del calendario (adviento.js) -->
    <g transform="translate(-3 40)"><g transform="translate(14 -20) rotate(6 185 96) translate(185 100) scale(.86) translate(-185 -100)"><g class="nav-gorro">
      <path d="M142 92 C146 60 160 34 196 24 C222 18 246 30 262 52 C250 44 236 42 228 52 C222 64 226 80 228 92 Z" fill="#d62839"/>
      <path d="M150 86 C158 58 176 40 200 34" fill="none" stroke="#ff6b78" stroke-width="5" stroke-linecap="round" opacity=".6"/>
      <rect x="132" y="84" width="106" height="24" rx="12" fill="#fff" stroke="#e6e6e6" stroke-width="2"/>
      <circle cx="264" cy="58" r="14" fill="#fff" stroke="#e6e6e6" stroke-width="2"/>
    </g></g></g>
    ${ramita(222, 14, 1.05)}${ramita(222, 438, 1.3)}
  </svg>`;

  // Estrella de 4 puntas (destello) y de 5 puntas
  const destello = (c) => `<svg viewBox="0 0 20 20"><path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="${c}"/></svg>`;
  const estrella5 = (c) => `<svg viewBox="0 0 20 20"><path d="M10 1l2.6 5.8 6.3.6-4.8 4.2 1.4 6.2L10 14.6 4.5 17.8l1.4-6.2L1.1 7.4l6.3-.6z" fill="${c}"/></svg>`;
  const acebo = `<svg class="nav-acebo" viewBox="0 0 60 40"><path d="M30 22 C22 8 8 10 2 14 C8 16 6 22 12 22 C10 28 18 30 22 26 C24 30 30 28 30 22Z" fill="#2f7d68"/><path d="M30 22 C38 8 52 10 58 14 C52 16 54 22 48 22 C50 28 42 30 38 26 C36 30 30 28 30 22Z" fill="#3c9a7f"/><circle cx="26" cy="22" r="4.5" fill="#d62839"/><circle cx="33" cy="20" r="4.5" fill="#e0384a"/><circle cx="30" cy="27" r="4.5" fill="#c62f3b"/></svg>`;
  const guirnalda = () => { const cols = ["#ff4d4d","#ffd36e","#4fd1a5","#5fb4ff","#ff5caa"];
    return `<svg class="nav-luces" viewBox="0 0 400 34" preserveAspectRatio="none"><path d="M0 4 Q 20 22 40 14 T 80 14 T 120 14 T 160 14 T 200 14 T 240 14 T 280 14 T 320 14 T 360 14 T 400 4" fill="none" stroke="#2a3a35" stroke-width="2"/>${
      Array.from({length:12}, (_, k) => { const x = 18 + k * 33, y = k % 2 ? 22 : 16; return `<rect x="${x-2.5}" y="${y-6}" width="5" height="5" rx="1" fill="#2a3a35"/><ellipse class="nav-bombilla" cx="${x}" cy="${y+3}" rx="4.5" ry="6.5" fill="${cols[k % 5]}" style="animation-delay:${(k % 3) * .4}s"/>`; }).join("")}</svg>`; };

  const T = {
    1: {nombre:"Noche de estrellas", blanco:true, luces:true, acebo:false, estrellas:["#ffd36e","#fff6d8","#ffffff","#ffe9a8"], n:26, nieve:"#ffffff"},
    2: {nombre:"Menta nevada",       blanco:false, luces:false, acebo:true, estrellas:["#e0a43a","#ffffff","#f2c25b"], n:16, nieve:"#ffffff"},
    3: {nombre:"Rojo y dorado",      blanco:true, luces:true, acebo:false, estrellas:["#ffd36e","#fff1c4","#ffffff"], n:22, nieve:"#ffffff"},
  }[tema];
  if (!T) return;

  const CSS = `
body.navidad .hero .raton-logo{display:none}
body.navidad .hero .nav-logo{width:150px;height:auto;display:block;margin:-6px auto -4px;position:relative;z-index:2;overflow:visible}
body.navidad .nav-gorro{animation:nv-gorro 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
body.navidad .hero .nav-aro{width:178px;margin:4px auto 6px}
@keyframes nv-gorro{0%,100%{rotate:0deg}50%{rotate:-4deg}}
body.navidad .hero > *:not(.nav-deco){position:relative;z-index:2}
body.navidad .nav-deco{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden;border-radius:inherit}
body.navidad .nav-deco .st{position:absolute;width:var(--t);height:var(--t);animation:nv-brilla var(--p) ease-in-out var(--d) infinite alternate}
body.navidad .nav-deco .st svg{width:100%;height:100%;display:block}
@keyframes nv-brilla{from{opacity:.25;transform:scale(.6) rotate(0)}to{opacity:1;transform:scale(1.1) rotate(25deg)}}
body.navidad .nav-luces{position:absolute;left:0;top:0;width:100%;height:30px;z-index:3}
body.navidad .nav-bombilla{animation:nv-bombilla 1.2s ease-in-out infinite alternate}
@keyframes nv-bombilla{from{opacity:.35}to{opacity:1}}
body.navidad .nav-acebo{position:absolute;width:74px;z-index:3}
body.navidad .nieve-app{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}
body.navidad .nieve-app span{position:absolute;top:-10px;border-radius:50%;background:${T.nieve};animation:nv-cae linear infinite;box-shadow:0 0 2px rgba(0,0,0,.08)}
@keyframes nv-cae{to{transform:translate(var(--dx),105vh)}}
body.navidad .sec > h3::after{content:" ✦";color:#e0a43a;font-size:.75em;vertical-align:.15em}
body.navidad .nav button.on .pill{position:relative}
body.navidad .nav button.on .pill::after{content:"✦";position:absolute;top:-6px;right:4px;font-size:10px;color:#e0a43a;animation:nv-brilla 1s ease-in-out infinite alternate}
${tema === 1 ? `
body.navidad .hero{background:radial-gradient(120% 90% at 50% 20%,#1d5a49 0%,#123b30 60%,#0b241d 100%);color:#f4fdf9;padding-top:calc(40px + env(safe-area-inset-top))}
body.navidad .hero .nombre-logo{filter:brightness(0) invert(1)}
body.navidad .hero small{color:#bfe9d9}
body.navidad .hero .frase{color:#ffd36e}
body.navidad .hero .cta{background:#ffd36e;color:#123b30;box-shadow:0 6px 18px rgba(255,211,110,.35)}
body.navidad .card-adviento{border-color:#ffd36e}` : ""}
${tema === 2 ? `
body.navidad .hero{background:linear-gradient(180deg,#e4fff4 0%,var(--menta) 60%,#bff2dd 100%);border-bottom:4px solid #fff;box-shadow:0 6px 0 -2px #d62839}
body.navidad .hero .cta{background:#c62f3b;box-shadow:0 6px 16px rgba(198,47,59,.3)}
body.navidad .hero .frase{color:#1f5c4c}
body.navidad .nieve-app span{box-shadow:0 0 3px rgba(47,125,104,.35)}` : ""}
${tema === 3 ? `
body.navidad .hero{background:radial-gradient(120% 90% at 50% 25%,#d8323f 0%,#a81d2b 60%,#7a1420 100%);color:#fff;padding-top:calc(40px + env(safe-area-inset-top));border-bottom:8px solid transparent;border-image:repeating-linear-gradient(45deg,#fff 0 10px,#d62839 10px 20px) 8}
body.navidad .hero .nombre-logo{filter:brightness(0) invert(1)}
body.navidad .hero small{color:#ffe1e4}
body.navidad .hero .frase{color:#ffd36e}
body.navidad .hero .cta{background:#fff;color:#a81d2b;box-shadow:0 6px 16px rgba(0,0,0,.2)}
body.navidad .nav button.on{color:#c62f3b}
body.navidad .nav button.on .pill{background:#ffe1e4}
body.navidad .hero .nav-saco path:first-of-type{}` : ""}
@media (prefers-reduced-motion:reduce){body.navidad .nieve-app{display:none}body.navidad .nav-deco .st,body.navidad .nav-gorro{animation:none}}`;

  function decorar(){
    const h = document.querySelector("#app .hero");
    if (!h || h.querySelector(".nav-deco")) return;
    const img = h.querySelector(".raton-logo"); if (img) img.insertAdjacentHTML("afterend", tema === 1 ? logoAro() : tema === 3 ? logo(true, "#1f7a5e", "#3fae8a", "#0f4a38", 'stroke="#fff" stroke-width="6"') : logo(T.blanco));
    // Estrellitas repartidas por la cabecera (sin tapar el logo ni los textos del centro)
    let st = "";
    for (let k = 0; k < T.n; k++){
      // Arriba (junto al logo) a los lados; abajo solo pegadas al borde para no caer entre las letras
      const lado = k % 2, y = 6 + Math.random() * 86, ancho = y < 52 ? 26 : 9;
      const x = lado ? 98 - Math.random() * ancho : 2 + Math.random() * ancho;
      const t = Math.random() < .25 ? 14 + Math.random() * 8 : 6 + Math.random() * 7, c = T.estrellas[k % T.estrellas.length];
      st += `<span class="st" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--t:${t.toFixed(0)}px;--p:${(.8 + Math.random() * 1.4).toFixed(2)}s;--d:-${(Math.random() * 2).toFixed(2)}s">${k % 3 ? destello(c) : estrella5(c)}</span>`;
    }
    h.insertAdjacentHTML("afterbegin", `<div class="nav-deco">${st}${T.luces ? guirnalda() : ""}${T.acebo ? `${acebo.replace('class="nav-acebo"', 'class="nav-acebo" style="left:6px;top:8px;transform:rotate(-18deg)"')}${acebo.replace('class="nav-acebo"', 'class="nav-acebo" style="right:6px;top:8px;transform:rotate(18deg) scaleX(-1)"')}` : ""}</div>`);
  }
  function iniciar(){
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    document.body.classList.add("navidad", "navidad-" + tema);
    const n = document.createElement("div"); n.className = "nieve-app"; n.setAttribute("aria-hidden", "true");
    n.innerHTML = Array.from({length: 28}, (_, k) => { const s = 3 + (k * 13) % 4;
      return `<span style="left:${(k * 37) % 100}%;width:${s}px;height:${s}px;--dx:${((k % 5) - 2) * 18}px;animation-duration:${9 + (k * 7) % 8}s;animation-delay:-${(k * 1.7) % 12}s;opacity:${.5 + (k % 4) * .12}"></span>`; }).join("");
    document.body.appendChild(n);
    decorar();
    new MutationObserver(decorar).observe(document.getElementById("app"), {childList: true});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
