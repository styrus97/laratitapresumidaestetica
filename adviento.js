/* Calendario de adviento de La Ratita (app de las clientas)
   Del 5 de diciembre al 6 de enero (Día de Reyes): cada día la clienta abre un regalo y le toca un premio al azar
   (los premios y precios están en comun.js → PREMIOS_ADVIENTO). La nube reparte los premios para que ese día
   no se repita ninguno entre clientas. El premio solo vale para reservar ese mismo día.
   Diseño: estantería de regalos, lazo que se desata, nieve, luces, cielo de estrellas, la Ratita con gorro de Papá Noel,
   Papá Noel con sus renos y los Reyes Magos en sus camellos. */
const Adviento = (() => {
  const pruebaLocal = /(^|\.)localhost$|^127\.0\.0\.1$/.test(location.hostname);
  // Solo para probar en el ordenador: ?hoy=2026-12-05 hace como si fuera ese día
  const hoyPrueba = pruebaLocal && /^\d{4}-\d\d-\d\d$/.test(new URLSearchParams(location.search).get("hoy") || "") ? new URLSearchParams(location.search).get("hoy") : null;
  const hoy = () => hoyPrueba || hoyClave();
  const DIAS = []; for (let t = deClave(ADVIENTO.desde); claveFecha(t) <= ADVIENTO.hasta; t.setDate(t.getDate() + 1)) DIAS.push(claveFecha(t));
  const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const fechaTxt = k => { const d = deClave(k); return `${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const fechaCorta = k => { const d = deClave(k); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
  const felicitacion = k => { const d = deClave(k), n = d.getDate(), m = d.getMonth();
    return m === 0 && n === 6 ? "¡Felices Reyes!" : m === 0 ? "¡Feliz Año Nuevo!" : n === 31 ? "¡Feliz Nochevieja!" : "¡Feliz Navidad!"; };

  // Lo abierto en este móvil: {fecha: {premio, titulo, servicio, sesiones, antes, precio, dto, ahorro, oferta, gratis, usada?} | {agotado:true}}
  const mios = () => store.get("adviento", {});
  const guardar = (k, v) => { const m = mios(); m[k] = v; store.set("adviento", m); };
  // Cita reservada con el premio (si no se ha cancelado)
  const citaDe = a => a && a.usada ? citas.find(c => c.id === a.usada && c.estado !== "cancelada") : null;
  // Premio de hoy, si ya se ha abierto y todavía se puede reservar
  function deHoy(){
    const k = hoy(), a = mios()[k];
    if (!a || !a.premio) return null;
    return {...a, fecha: k, reservada: !!citaDe(a)};
  }
  const siguiente = () => DIAS.find(k => k >= hoy());

  /* ---------- Estilos (solo dentro del calendario) ---------- */
  const CSS = `
#adv{--rosa:#ff5caa;--verde:#2f7d68;--oro:#e0a43a;--menta:#cffae9;--gris:#5f706b;--ink:#1f2a27;position:fixed;inset:0;z-index:70;overflow-y:auto;background:#e6f4ee;font:16px/1.5 Montserrat,sans-serif;color:var(--ink);-webkit-overflow-scrolling:touch}
#adv *{box-sizing:border-box;min-width:0}
#adv .adv-app{max-width:480px;margin:0 auto;min-height:100%;background:#f6fcf9;position:relative;overflow:hidden;padding-bottom:calc(20px + env(safe-area-inset-bottom))}
#adv header{padding:88px 20px 6px;text-align:center;position:relative;z-index:1}
#adv h1{font-family:"Cormorant Garamond",serif;font-size:34px;line-height:1.05;margin:0}
#adv header p{margin:6px 0 0;color:var(--gris);font-size:14px}
#adv .volver{all:unset;cursor:pointer;position:absolute;left:12px;top:44px;z-index:4;background:#fff;border-radius:99px;padding:6px 12px 6px 8px;font-size:14px;font-weight:600;color:var(--verde);box-shadow:0 2px 8px rgba(0,0,0,.12);display:flex;align-items:center;gap:2px}
#adv .balda{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-items:end;gap:4px;padding:16px 14px 0;position:relative}
#adv .balda::after{content:"";position:absolute;left:8px;right:8px;bottom:-12px;height:12px;border-radius:3px;background:linear-gradient(#d8b48c,#b98d63);box-shadow:0 6px 10px rgba(80,50,20,.18)}
#adv .estante{margin-bottom:34px}
#adv .ames{font-family:"Cormorant Garamond",serif;font-size:24px;margin:8px 20px -6px;color:var(--verde);position:relative;z-index:1}
#adv .g{all:unset;cursor:pointer;display:block;position:relative;text-align:center;-webkit-tap-highlight-color:transparent}
#adv .g svg{width:100%;height:auto;display:block;overflow:visible}
#adv .g .n{position:absolute;left:0;right:0;bottom:6%;font-weight:700;font-size:13px;color:#fff;text-shadow:0 0 3px rgba(0,0,0,.65),0 1px 2px rgba(0,0,0,.5)}
#adv .g.reyes::before{content:"Reyes 👑";position:absolute;top:-20px;left:50%;transform:translateX(-50%);background:var(--oro);color:#fff;font-size:10px;font-weight:700;padding:2px 7px;border-radius:99px;z-index:1;white-space:nowrap}
#adv .g.reyes svg{filter:drop-shadow(0 0 6px rgba(224,164,58,.7))}
#adv .g.hoy svg{animation:adv-salta 1.6s ease-in-out infinite;transform-origin:50% 100%}
#adv .g.hoy::before{content:"Hoy";position:absolute;top:-20px;left:50%;transform:translateX(-50%);background:var(--rosa);color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;z-index:2}
#adv .g.abriendo svg{animation:adv-salta .5s ease-in-out infinite}
#adv .g.abr svg{filter:saturate(.35);opacity:.6}
#adv .g.abr .n{color:var(--verde);text-shadow:none}
#adv .g:focus-visible{outline:3px solid var(--verde);outline-offset:3px;border-radius:6px}
@keyframes adv-salta{0%,70%,100%{transform:rotate(0)}76%{transform:rotate(-6deg)}84%{transform:rotate(5deg)}92%{transform:rotate(-3deg)}}
#adv .premios{padding:6px 20px 10px;position:relative;z-index:1}
#adv .premios h2{font-size:15px;margin:0 0 8px}
#adv .achip{display:inline-block;background:var(--menta);border-radius:99px;padding:6px 12px;font-size:13px;margin:0 6px 8px 0}
#adv .achip.pasado{background:#eef2f1;color:var(--gris)}
#adv .anota{font-size:13px;color:var(--gris);text-align:center;padding:0 20px 24px;position:relative;z-index:1}
#adv .hoy-card{margin:0 20px 18px;background:#fff;border:2px solid #ffd36e;border-radius:18px;padding:14px 16px;text-align:center;position:relative;z-index:1;box-shadow:0 6px 18px rgba(0,0,0,.08)}
#adv .hoy-card b{display:block;color:var(--verde);font-size:19px;line-height:1.25;margin:2px 0 4px}
#adv .precio-adv{font-size:17px;font-weight:700;color:#b8392f}
#adv .precio-adv s{color:var(--gris);font-weight:500;font-size:14px;margin-right:6px}
#adv .ahorro-adv{display:block;font-size:12.5px;color:var(--verde);font-weight:600}
#adv .valido{display:block;font-size:12px;color:var(--gris);margin-top:4px}
#adv .ab{all:unset;cursor:pointer;min-height:44px;padding:0 20px;border-radius:99px;font-weight:600;font-size:15px;display:inline-flex;align-items:center;justify-content:center}
#adv .ab.p{background:var(--rosa);color:#fff}#adv .ab.s{background:rgba(255,255,255,.14);color:#fff}
#adv .hoy-card .ab{margin-top:10px}
#adv .ab:focus-visible{outline:3px solid var(--menta);outline-offset:2px}
#adv .atoast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,30px);opacity:0;background:var(--ink);color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;transition:.25s;pointer-events:none;width:max-content;max-width:90%;z-index:20;text-align:center}
#adv .atoast.ver{opacity:1;transform:translate(-50%,0)}
#adv .nieve{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
#adv .copo{position:absolute;top:-12px;border-radius:50%;background:#fff;opacity:.85;animation:adv-cae linear infinite}
#adv .nieve-app .copo{background:#b9dccf;opacity:.7}
@keyframes adv-cae{to{transform:translate(var(--dx),105vh)}}
#adv .guirnalda{position:absolute;left:0;right:0;top:0;height:44px;pointer-events:none;z-index:3}
#adv .guirnalda svg{width:100%;height:100%;display:block}
#adv .bombilla{animation:adv-brilla 1.2s ease-in-out infinite alternate}
@keyframes adv-brilla{from{opacity:.35}to{opacity:1}}
/* Escena de abrir el regalo */
#adv .escena{position:fixed;top:0;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:radial-gradient(120% 80% at 50% 45%,#1d5a49 0%,#123b30 55%,#0b241d 100%);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:10;padding:110px 20px 20px;overflow:hidden}
#adv .escena.ver{display:flex}
#adv .luz{position:absolute;left:50%;top:52%;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;background:radial-gradient(circle,rgba(255,214,110,.75),rgba(255,214,110,.18) 45%,rgba(255,214,110,0) 70%);opacity:0;transform:scale(.3);transition:opacity .6s,transform .9s;z-index:0}
#adv .s3 .luz{opacity:1;transform:scale(1.15)}
#adv .estrella{position:absolute;left:50%;top:48%;width:var(--t);height:var(--t);margin:calc(var(--t) / -2);background:var(--c);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);opacity:0;z-index:3}
#adv .s3 .estrella{animation:adv-vuela 1.5s cubic-bezier(.15,.8,.3,1) var(--d) forwards,adv-titila .5s ease-in-out calc(var(--d) + 1.5s) infinite alternate}
@keyframes adv-vuela{0%{opacity:1;transform:translate(0,0) scale(.2) rotate(0)}100%{opacity:1;transform:translate(var(--x),var(--y)) scale(1) rotate(var(--r))}}
@keyframes adv-titila{from{opacity:1;filter:brightness(1)}to{opacity:.45;filter:brightness(1.6)}}
#adv .feliz{position:absolute;left:0;right:0;top:9%;text-align:center;font-family:"Cormorant Garamond",serif;font-size:36px;font-weight:700;color:#ffd36e;opacity:0;transform:translateY(10px);transition:opacity .6s .2s,transform .6s .2s;text-shadow:0 2px 12px rgba(255,211,110,.45);z-index:6;pointer-events:none}
#adv .feliz.ver{opacity:1;transform:none}
#adv .cielo{position:absolute;inset:0;pointer-events:none;z-index:0;filter:drop-shadow(0 0 3px rgba(255,221,140,.9))}
#adv .cielo .e{position:absolute;width:var(--t);height:var(--t);margin:calc(var(--t) / -2);background:var(--c);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);opacity:0;transform:scale(0)}
#adv .cielo.ver .e{animation:adv-aparece .7s cubic-bezier(.2,1.6,.4,1) var(--d) forwards,adv-titila var(--p) ease-in-out calc(var(--d) + .7s) infinite alternate}
@keyframes adv-aparece{to{opacity:1;transform:scale(1) rotate(var(--r))}}
#adv .fugaz{position:absolute;width:120px;height:3px;border-radius:3px;background:linear-gradient(90deg,rgba(255,236,170,0),#fff6d8);opacity:0;transform:rotate(-28deg)}
#adv .cielo.ver .fugaz{animation:adv-fugaz 1.4s ease-out var(--d) infinite}
@keyframes adv-fugaz{0%{opacity:0;translate:0 0}10%{opacity:1}70%{opacity:0;translate:220px 120px}100%{opacity:0;translate:220px 120px}}
#adv .escena .t{color:var(--menta);font-family:"Cormorant Garamond",serif;font-size:28px;margin:0 0 18px;text-align:center;position:relative;z-index:6;transition:opacity .4s}
#adv .escena .t.fuera{opacity:0}
#adv .grande{width:min(78%,300px);position:relative;z-index:1}
#adv .grande > svg{width:100%;height:auto;overflow:visible;display:block}
#adv .parte{transform-box:fill-box;transition:transform .8s cubic-bezier(.5,0,.3,1),opacity .8s}
#adv #lazoI{transform-origin:100% 60%}#adv #lazoD{transform-origin:0% 60%}#adv #nudo{transform-origin:50% 50%}
#adv #colaI{transform-origin:100% 0}#adv #colaD{transform-origin:0 0}
#adv #tapa{transform-origin:50% 100%;transition-duration:.9s}
#adv .s1 #lazoI{transform:rotate(-70deg) translate(-30px,10px) scale(.4);opacity:0}
#adv .s1 #lazoD{transform:rotate(70deg) translate(30px,10px) scale(.4);opacity:0}
#adv .s1 #nudo{transform:scale(0);opacity:0}
#adv .s1 #colaI{transform:translate(-30px,120px) rotate(-40deg);opacity:0}
#adv .s1 #colaD{transform:translate(30px,120px) rotate(40deg);opacity:0}
#adv .s2 #cintaV{transform:translateY(105%);opacity:0}
#adv .s2 #cintaH,#adv .s2 #cintaTapa{transform:translateX(110%);opacity:0}
#adv .s3 #tapa{transform:translate(70px,-150px) rotate(24deg);opacity:0}
#adv .atarj{position:absolute;left:4%;right:4%;top:40%;background:#fff;border:3px solid #ffd36e;border-radius:16px;padding:12px 12px 14px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.25);transform:translateY(40px) scale(.6);opacity:0;transition:transform .7s cubic-bezier(.2,1.4,.4,1),opacity .4s;z-index:-1}
#adv .s4 .atarj{transform:translateY(-92%) scale(1);opacity:1;z-index:4}
#adv .atarj small{display:block;color:#b8392f;font-size:12px;font-weight:600}
#adv .atarj b{display:block;color:var(--verde);font-size:19px;line-height:1.2;margin:4px 0 4px}
#adv .atarj .valido{font-size:11.5px}
#adv .atarj svg.acebo{display:block;margin:-6px auto 0;width:56px;height:auto}
#adv .chispa{position:absolute;width:8px;height:8px;border-radius:50%;opacity:0}
#adv .s4 .chispa{animation:adv-chispa 1s ease-out forwards}
@keyframes adv-chispa{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.3)}}
#adv .botones{display:flex;gap:10px;margin-top:26px;opacity:0;transition:opacity .4s .3s;position:relative;z-index:6}
#adv .botones.ver{opacity:1}
/* Papá Noel con sus renos (bajo la felicitación) y los Reyes Magos (bajo los botones): siluetas blancas que brillan y cruzan despacio */
#adv .vuelo{position:absolute;left:0;z-index:5;pointer-events:none;opacity:0;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 9px rgba(255,232,160,.85))}
#adv .vuelo svg{display:block;width:100%;height:auto;overflow:visible}
#adv .vuelo .flota{animation:adv-flota 1.6s ease-in-out infinite alternate}
@keyframes adv-flota{from{transform:translateY(-3px)}to{transform:translateY(3px)}}
#adv .vuelo.santa{width:250px;animation:adv-cruzaD 6s linear forwards}
#adv .vuelo.reyes{width:230px;animation:adv-cruzaI 6.5s linear forwards}
@keyframes adv-cruzaD{0%{left:-260px;opacity:1}100%{left:calc(100% + 10px);opacity:1}}
@keyframes adv-cruzaI{0%{left:calc(100% + 10px);opacity:1}100%{left:-240px;opacity:1}}
#adv .vuelo .estela{fill:#fff;animation:adv-titila .6s ease-in-out infinite alternate}
#adv .datos{position:fixed;inset:0;z-index:30;background:rgba(31,42,39,.5);display:flex;align-items:flex-end;justify-content:center}
#adv .datos form{background:#f6fcf9;width:100%;max-width:480px;border-radius:24px 24px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom))}
#adv .datos h3{margin:0 0 4px;font-size:19px}
#adv .datos label{display:block;font-size:13px;font-weight:600;margin:12px 0 4px}
#adv .datos input{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid #c9ecdf;font:inherit;background:#fff}
#adv .datos .err{color:#c0392b;font-size:13px;min-height:18px;margin-top:6px}
#adv .datos .fila-b{display:flex;gap:10px;margin-top:10px}
#adv .datos .ab.s{background:#e9efed;color:var(--ink)}
@media (prefers-reduced-motion:reduce){#adv .parte,#adv .atarj{transition:none}#adv .g.hoy svg,#adv .s4 .chispa{animation:none}}`;

  /* ---------- Dibujos ---------- */
  const PAPEL = [
    {f:"#2f7d68", p:"puntos", pc:"#cffae9", c:"#e0a43a"},
    {f:"#ff5caa", p:"rayas", pc:"#ffd0e6", c:"#ffffff"},
    {f:"#e0a43a", p:"estrellas", pc:"#fff3d6", c:"#2f7d68"},
    {f:"#8fd3bb", p:"rayas", pc:"#2f7d68", c:"#ff5caa"},
    {f:"#1f5c4c", p:"estrellas", pc:"#e0a43a", c:"#ff5caa"},
    {f:"#f6c6da", p:"puntos", pc:"#ffffff", c:"#2f7d68"}];
  const alturas = [1, .86, 1.1, .92, 1.04, .8];
  function regalo(i, id){
    const P = PAPEL[i % PAPEL.length], k = id ? "G" : "g" + i, h = Math.round(70 * alturas[i % 6]);
    const yB = 120 - h, wT = 100, yT = yB - 18;
    const patron = P.p === "puntos"
      ? `<circle cx="5" cy="5" r="2.2" fill="${P.pc}"/><circle cx="15" cy="15" r="2.2" fill="${P.pc}"/>`
      : P.p === "rayas" ? `<rect x="0" y="0" width="5" height="20" fill="${P.pc}" opacity=".7"/><rect x="10" y="0" width="5" height="20" fill="${P.pc}" opacity=".7"/>`
      : `<path d="M10 4l1.6 3.6 3.9.3-3 2.5 1 3.8L10 12.1 6.5 14.2l1-3.8-3-2.5 3.9-.3z" fill="${P.pc}"/>`;
    return `<svg viewBox="-10 ${yT - 46} 120 ${120 - yT + 50}" aria-hidden="true">
    <defs><pattern id="apt${k}" width="20" height="20" patternUnits="userSpaceOnUse" ${P.p==="rayas"?'patternTransform="rotate(35)"':''}>${patron}</pattern>
    <linearGradient id="ash${k}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>
    <ellipse cx="50" cy="121" rx="46" ry="4" fill="#000" opacity=".12"/>
    <g>
      <rect x="6" y="${yB}" width="88" height="${h}" rx="4" fill="${P.f}"/>
      <rect x="6" y="${yB}" width="88" height="${h}" rx="4" fill="url(#apt${k})"/>
      <rect x="6" y="${yB}" width="88" height="${h}" rx="4" fill="url(#ash${k})"/>
      <rect x="6" y="${yB}" width="88" height="6" fill="#000" opacity=".12"/>
      <g ${id?'id="cintaV"':""} class="parte"><rect x="43" y="${yB}" width="14" height="${h}" fill="${P.c}"/><rect x="43" y="${yB}" width="4" height="${h}" fill="#fff" opacity=".3"/></g>
      <g ${id?'id="cintaH"':""} class="parte"><rect x="6" y="${yB + h*0.45}" width="88" height="11" fill="${P.c}" opacity=".95"/></g>
    </g>
    <g ${id?'id="tapa"':""} class="parte">
      <rect x="${50 - wT/2}" y="${yT}" width="${wT}" height="20" rx="4" fill="${P.f}"/>
      <rect x="${50 - wT/2}" y="${yT}" width="${wT}" height="20" rx="4" fill="url(#apt${k})"/>
      <rect x="${50 - wT/2}" y="${yT}" width="${wT}" height="20" rx="4" fill="url(#ash${k})"/>
      <g ${id?'id="cintaTapa"':""} class="parte"><rect x="43" y="${yT}" width="14" height="20" fill="${P.c}"/></g>
      <g ${id?'id="colaI"':""} class="parte"><path d="M48 ${yT+2} C40 ${yT+16} 34 ${yT+26} 28 ${yT+36} L36 ${yT+38} C40 ${yT+28} 45 ${yT+18} 50 ${yT+4}Z" fill="${P.c}"/></g>
      <g ${id?'id="colaD"':""} class="parte"><path d="M52 ${yT+2} C60 ${yT+16} 66 ${yT+26} 72 ${yT+36} L64 ${yT+38} C60 ${yT+28} 55 ${yT+18} 50 ${yT+4}Z" fill="${P.c}"/></g>
      <g ${id?'id="lazoI"':""} class="parte"><path d="M50 ${yT+1} C38 ${yT-30} 12 ${yT-22} 20 ${yT-6} C26 ${yT+4} 40 ${yT+2} 50 ${yT+1}Z" fill="${P.c}"/><path d="M48 ${yT} C38 ${yT-18} 24 ${yT-16} 26 ${yT-8}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2"/></g>
      <g ${id?'id="lazoD"':""} class="parte"><path d="M50 ${yT+1} C62 ${yT-30} 88 ${yT-22} 80 ${yT-6} C74 ${yT+4} 60 ${yT+2} 50 ${yT+1}Z" fill="${P.c}"/><path d="M52 ${yT} C62 ${yT-18} 76 ${yT-16} 74 ${yT-8}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2"/></g>
      <g ${id?'id="nudo"':""} class="parte"><ellipse cx="50" cy="${yT+1}" rx="7" ry="6" fill="${P.c}"/><ellipse cx="48" cy="${yT-1}" rx="2.5" ry="2" fill="#fff" opacity=".45"/></g>
    </g></svg>`;
  }
  function abiertoSVG(i){
    const P = PAPEL[i % PAPEL.length];
    return `<svg viewBox="-10 40 120 86" aria-hidden="true"><ellipse cx="50" cy="121" rx="46" ry="4" fill="#000" opacity=".1"/>
      <rect x="6" y="66" width="88" height="54" rx="4" fill="${P.f}"/><rect x="2" y="58" width="96" height="10" rx="3" fill="${P.f}" opacity=".8"/>
      <path d="M30 60 l20 -14 l20 14" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></svg>`;
  }
  // Siluetas blancas: Papá Noel en su trineo con renos, y los tres Reyes Magos en sus camellos con la estrella
  const T = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  // Pata articulada: muslo que gira en la cadera y caña que gira en la rodilla (ángulos en grados; negativo = hacia delante)
  function pata(hx, hy, l1, l2, cadera, rodilla, dur, desfase, grosor){
    const sp = n => Array(n - 1).fill(".42 0 .58 1").join(";");
    const rot = (vals, cx, cy) => `<animateTransform attributeName="transform" type="rotate" values="${vals.map(a => `${a} ${cx} ${cy}`).join(";")}" dur="${dur}s" begin="${-desfase}s" repeatCount="indefinite" calcMode="spline" keySplines="${sp(vals.length)}"/>`;
    const ky = hy + l1;
    return `<g>${rot(cadera, hx, hy)}<path d="M${hx} ${hy} L${hx} ${ky}" ${T} stroke-width="${grosor}"/>
      <g>${rot(rodilla, hx, ky)}<path d="M${hx} ${ky} L${hx} ${ky + l2}" ${T} stroke-width="${grosor * .85}"/><circle cx="${hx}" cy="${ky + l2}" r="${grosor * .55}" fill="#fff"/></g></g>`;
  }
  // Galope del reno
  function reno(x, y, fase){
    const d = .52, o = fase * .13;
    const manoC = [-48, -12, 22, 34, -10, -48], manoR = [8, 0, 10, 70, 95, 8];
    const pieC  = [26, 38, 6, -34, -40, 26],   pieR  = [-12, -22, -40, -10, 0, -12];
    const cuerpo = `<animateTransform attributeName="transform" type="rotate" values="-4 22 18;3 22 18;-4 22 18" dur="${d}s" begin="${-o}s" repeatCount="indefinite"/>`;
    return `<g transform="translate(${x} ${y})"><g>${cuerpo}
      ${pata(31, 20, 6.5, 7, manoC, manoR, d, o + .05, 1.8)}${pata(12, 20, 6.5, 7, pieC, pieR, d, o + .05, 1.8)}
      <path d="M6 18 Q18 11 33 13 Q40 15 38 21 Q24 25 8 23 Q3 21 6 18Z" fill="#fff"/>
      <path d="M33 15 L39 5 L46 4.5 L47.5 7.5 L41 9 L38 18Z" fill="#fff"/>
      <path d="M39.5 5 L36 -3 M37.3 0.2 L33 -1.5 M41.5 4.6 L42 -4.5 M41.8 -1 L45.5 -3.5 M6 18 L1 15" ${T}/>
      ${pata(34, 20, 6.5, 7, manoC, manoR, d, o, 2.1)}${pata(9, 20, 6.5, 7, pieC, pieR, d, o, 2.1)}
    </g></g>`;
  }
  // Paso del camello con su Rey, que se mece, levanta su regalo y la corona destella
  function camello(x, y, fase){
    const d = 1.25, o = fase * .4;
    const cad = [-20, -6, 10, 20, 4, -20], rod = [6, 0, 0, 22, 40, 6];
    const cabeza = `<animateTransform attributeName="transform" type="rotate" values="-5 40 16;4 40 16;-5 40 16" dur="${d / 2}s" begin="${-o}s" repeatCount="indefinite" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1"/>`;
    return `<g transform="translate(${x} ${y})">
      ${pata(34, 21, 9.5, 10, cad, rod, d, o + d / 2, 1.8)}${pata(11, 21, 9.5, 10, cad, rod, d, o + d / 2, 1.8)}
      <path d="M4 22 Q6 12 14 12 Q18 4 23 9 Q27 3 32 10 Q36 12 38 15 L40 19 L40 23 Q24 25 4 22Z" fill="#fff"/>
      <g>${cabeza}<path d="M37 15 L43 6 L49 4 L51 8 L46 10 L41 21Z" fill="#fff"/></g>
      <path d="M4 19 L0 26" ${T}/>
      ${pata(37, 21, 9.5, 10, cad, rod, d, o, 2.1)}${pata(14, 21, 9.5, 10, cad, rod, d, o, 2.1)}
      <g><animateTransform attributeName="transform" type="rotate" values="-5 23 9;5 23 9;-5 23 9" dur="${d / 2}s" begin="${-o}s" repeatCount="indefinite" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1"/>
        <path d="M20 9 L18 -4 L29 -4 L28 8Z" fill="#fff"/><circle cx="23.5" cy="-9" r="4" fill="#fff"/>
        <path d="M19.5 -12 L19.5 -18 L22 -15 L23.5 -19.5 L25 -15 L27.5 -18 L27.5 -12Z" fill="#fff"/>
        <g><animateTransform attributeName="transform" type="rotate" values="8 27 -1;-14 27 -1;8 27 -1" dur="${d}s" begin="${-o}s" repeatCount="indefinite" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1"/>
          <path d="M27 -1 L35 -5" ${T} stroke-width="2.2"/>
          <rect x="34" y="-12" width="7.5" height="6.5" rx="1" fill="#fff"/><path d="M37.75 -12 L37.75 -5.5 M34 -8.75 L41.5 -8.75" stroke="#123b30" stroke-width="1"/>
          <path d="M37.75 -12 C35 -16 34 -13 37.75 -12 C41 -16 41.5 -13 37.75 -12" ${T} stroke-width="1"/></g>
        <path d="M23.5 -26 L24.4 -23 L27.5 -22.2 L24.4 -21.4 L23.5 -18.5 L22.6 -21.4 L19.5 -22.2 L22.6 -23Z" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.4s" begin="${-o * 2}s" repeatCount="indefinite"/></path>
      </g>
    </g>`;
  }
  function svgSanta(){
    return `<svg viewBox="-60 -24 330 66" aria-hidden="true"><g class="flota">
      <g><circle class="estela" cx="-50" cy="26" r="1.6"/><circle class="estela" cx="-34" cy="20" r="2.2" style="animation-delay:.2s"/><circle class="estela" cx="-20" cy="30" r="1.4" style="animation-delay:.4s"/><circle class="estela" cx="-8" cy="22" r="2" style="animation-delay:.1s"/></g>
      <path d="M-56 30 Q-30 22 -2 28" ${T} stroke-width="1.4" opacity=".7"/>
      <circle cx="22" cy="12" r="10" fill="#fff"/>
      <path d="M8 34 L68 34 Q76 34 78 22 L72 20 Q66 28 54 28 L28 28 Q16 28 13 14 L5 16 Q3 28 8 34Z" fill="#fff"/>
      <path d="M-2 42 L72 42 Q86 42 86 32 M20 42 L20 34 M58 42 L58 34" ${T}/>
      <circle cx="42" cy="16" r="9" fill="#fff"/>
      <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.8;0 0" dur=".52s" repeatCount="indefinite" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1"/>
        <circle cx="48" cy="3" r="5.5" fill="#fff"/>
        <g><animateTransform attributeName="transform" type="rotate" values="-12 50 -2;14 50 -2;-12 50 -2" dur=".9s" repeatCount="indefinite" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1"/>
          <path d="M43 1 L51 -9 L56 -1Z" fill="#fff"/><circle cx="52" cy="-10" r="2.4" fill="#fff"/></g>
      </g>
      <g><animateTransform attributeName="transform" type="rotate" values="-28 39 9;18 39 9;-28 39 9" dur=".8s" repeatCount="indefinite" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1"/>
        <path d="M39 9 L37 -4 L36 -12" ${T} stroke-width="3"/><circle cx="36" cy="-14.5" r="3" fill="#fff"/></g>
      <path d="M47 14 L70 10 L102 13 M70 10 L150 12 L200 12" ${T} stroke-width="1.4"/>
      ${reno(100, -6, 1)}${reno(150, -8, 0)}${reno(200, -6, 1)}
    </g></svg>`;
  }
  function svgReyes(){
    return `<svg viewBox="-34 -30 250 70" aria-hidden="true"><g class="flota"><g transform="translate(182 0) scale(-1 1)">
      ${camello(0, 2, 1)}${camello(62, 0, 0)}${camello(124, 2, 1)}
    </g>
      <path d="M-22 -20 L-19 -12 L-11 -12 L-17.5 -7 L-15 1 L-22 -4 L-29 1 L-26.5 -7 L-33 -12 L-25 -12Z" fill="#fff"/>
      <path d="M-12 -12 Q20 -18 60 -14" ${T} stroke-width="1.2" opacity=".6"/>
      <g><circle class="estela" cx="196" cy="20" r="1.6"/><circle class="estela" cx="208" cy="14" r="2" style="animation-delay:.3s"/><circle class="estela" cx="200" cy="30" r="1.3" style="animation-delay:.15s"/></g>
    </g></svg>`;
  }
  // Logo de La Ratita con gorro de Papá Noel
  const acebo = `<svg class="acebo" viewBox="0 0 400 367" role="img" aria-label="La Ratita con gorro de Papá Noel"><image href="img-raton.png" width="400" height="367"/><g transform="translate(6 -16) rotate(-14 185 96)"><path d="M142 92 C146 60 160 34 196 24 C222 18 246 30 262 52 C250 44 236 42 228 52 C222 64 226 80 228 92 Z" fill="#d62839"/><path d="M150 86 C158 58 176 40 200 34" fill="none" stroke="#ff6b78" stroke-width="5" stroke-linecap="round" opacity=".6"/><rect x="132" y="84" width="106" height="24" rx="12" fill="#fff" stroke="#e6e6e6" stroke-width="2"/><circle cx="264" cy="58" r="14" fill="#fff" stroke="#e6e6e6" stroke-width="2"/></g></svg>`;
  function nieve(el, n){
    el.innerHTML = Array.from({length:n}, (_, k) => { const s = 2 + (k * 13) % 5;
      return `<span class="copo" style="left:${(k * 37) % 100}%;width:${s}px;height:${s}px;--dx:${((k % 5) - 2) * 14}px;animation-duration:${6 + (k * 7) % 7}s;animation-delay:-${(k * 1.3) % 9}s;opacity:${.45 + (k % 4) * .15}"></span>`; }).join("");
  }
  function guirnalda(el){
    const cols = ["#ff4d4d","#ffd36e","#4fd1a5","#5fb4ff","#ff5caa"];
    const bombillas = Array.from({length:13}, (_, k) => { const x = 8 + k * 31.5, y = 14 + (k % 2 ? 16 : 10);
      return `<g><rect x="${x-2.5}" y="${y-6}" width="5" height="5" rx="1" fill="#2a3a35"/><ellipse class="bombilla" cx="${x}" cy="${y+3}" rx="5" ry="7" fill="${cols[k % 5]}" style="animation-delay:${(k % 3) * .4}s"/></g>`; }).join("");
    el.innerHTML = `<svg viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q 16 26 39 20 T 79 20 T 119 20 T 159 20 T 199 20 T 239 20 T 279 20 T 319 20 T 359 20 T 400 8" fill="none" stroke="#2a3a35" stroke-width="2"/>${bombillas}</svg>`;
  }

  /* ---------- Textos del premio ---------- */
  const precioHTML = a => `<span class="precio-adv"><s>${dinero(a.antes)}</s>${a.gratis ? "¡GRATIS!" : dinero(a.precio)}</span>
    ${a.ahorro > 0 ? `<span class="ahorro-adv">Ahorras ${dinero(a.ahorro)}${a.dto ? ` (−${a.dto} %)` : ""}${a.sesiones ? ` · ${a.sesiones} sesiones` : ""}</span>` : ""}`;
  const tituloPremio = a => `${a.titulo}${a.gratis ? " gratis" : ""}`;

  /* ---------- Pantalla ---------- */
  let raiz = null, timers = [], abriendo = false;
  const $a = s => raiz.querySelector(s);
  function aviso(t){ const el = $a(".atoast"); el.textContent = t; el.classList.add("ver"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("ver"), 2600); }

  function pintar(){
    const k0 = hoy(), m = mios();
    const porMes = [...new Set(DIAS.map(k => k.slice(0, 7)))].map(mes => [MESES[+mes.slice(5) - 1], DIAS.map((k, i) => i).filter(i => DIAS[i].startsWith(mes))]);
    $a("#estantes").innerHTML = porMes.map(([nombre, idx]) => `<h3 class="ames">${nombre[0].toUpperCase() + nombre.slice(1)}</h3>` + Array.from({length: Math.ceil(idx.length / 6)}, (_, r) => {
      const fila = idx.slice(r * 6, r * 6 + 6);
      const estilo = fila.length < 6 ? ` style="grid-template-columns:repeat(${fila.length},calc((100% - 48px) / 6));justify-content:center"` : "";
      return `<div class="estante"><div class="balda"${estilo}>${fila.map(i => {
        const k = DIAS[i], n = deClave(k).getDate(), reyes = i === DIAS.length - 1, a = m[k];
        const abierto = a && (a.premio || a.agotado), pasado = k < k0;
        const cls = abierto || pasado ? "abr" : k === k0 ? "hoy" : "cerrado";
        const lbl = abierto ? `${fechaTxt(k)}, abierto${a.premio ? ": " + tituloPremio(a) : ""}` : pasado ? `${fechaTxt(k)}, ya pasó` : k === k0 ? `${fechaTxt(k)}, abrir el regalo de hoy` : `${fechaTxt(k)}, todavía cerrado`;
        return `<button class="g ${cls}${reyes ? " reyes" : ""}" data-k="${k}" data-i="${i}" aria-label="${esc(lbl)}">${abierto || pasado ? abiertoSVG(i) : regalo(i)}<span class="n">${abierto ? "✓" : n}</span></button>`;
      }).join("")}</div></div>`;
    }).join("")).join("");
    // Regalo de hoy (si ya está abierto) y lista de lo que le ha tocado
    const h = m[k0];
    const cita = h && citaDe(h);
    $a("#hoyCard").innerHTML = !h ? "" : h.agotado
      ? `<div class="hoy-card"><small>${fechaTxt(k0)}</small><b>Hoy ya se han repartido todos los regalos 🎁</b><span class="valido">¡Vuelve mañana a por el tuyo!</span></div>`
      : `<div class="hoy-card"><small style="color:#b8392f;font-weight:600">Tu regalo de hoy · ${fechaTxt(k0)}</small><b>${esc(tituloPremio(h))}</b>${precioHTML(h)}
        ${cita ? `<span class="valido">✅ Ya lo has reservado: ${fechaLarga(cita.fecha)} a las ${cita.hora}${cita.estado === "pago" ? " (pendiente del Bizum)" : ""}.</span>`
          : `<span class="valido">Válido solo hoy: resérvalo antes de que acabe el día (la cita puede ser otro día).</span><button class="ab p" data-reservar>Reservar ahora</button>`}</div>`;
    const lista = DIAS.filter(k => m[k] && m[k].premio);
    $a("#mis").innerHTML = lista.length ? lista.map(k => { const a = m[k], usada = !!citaDe(a);
      return `<span class="achip ${k < k0 && !usada ? "pasado" : ""}">${fechaCorta(k)} · ${esc(tituloPremio(a))}${usada ? " ✅" : k < k0 ? " (caducado)" : ""}</span>`; }).join("")
      : `<span class="anota" style="padding:0">Aún no has abierto ningún regalo.</span>`;
    const sig = siguiente();
    $a("#sub").textContent = k0 < ADVIENTO.desde ? `Empieza el ${fechaTxt(ADVIENTO.desde)}: un regalo cada día hasta Reyes 🎄👑`
      : sig ? "Un regalo cada día del 5 de diciembre al 6 de enero 🎄👑" : "¡Gracias por jugar! Nos vemos el año que viene 💚";
  }

  // Pide nombre y teléfono si aún no los tiene (el premio va unido a su teléfono)
  function pedirDatos(){
    return new Promise(res => {
      const d = document.createElement("div"); d.className = "datos";
      d.innerHTML = `<form><h3>🎁 ¿Para quién es el regalo?</h3>
        <p style="margin:0;color:#5f706b;font-size:13.5px">Tu premio se guarda con tu teléfono para que puedas reservarlo.</p>
        <label for="adv-nom">Nombre</label><input id="adv-nom" autocomplete="name" placeholder="Ej. María López" value="${esc(perfil.nombre || "")}">
        <label for="adv-tel">Teléfono / WhatsApp</label><input id="adv-tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ej. 600 123 456" value="${esc(perfil.tel || "")}">
        <div class="err" id="adv-err"></div>
        <div class="fila-b"><button type="button" class="ab s" data-x style="flex:1">Ahora no</button><button class="ab p" style="flex:1">Abrir mi regalo</button></div></form>`;
      d.querySelector("[data-x]").onclick = () => { d.remove(); res(false); };
      d.querySelector("form").onsubmit = e => { e.preventDefault();
        const nom = d.querySelector("#adv-nom").value.trim(), tel = d.querySelector("#adv-tel").value.trim();
        if (nom.length < 2) return d.querySelector("#adv-err").textContent = "Escribe tu nombre.";
        if (tel.replace(/\D/g, "").length < 9) return d.querySelector("#adv-err").textContent = "Escribe un teléfono válido.";
        perfil = {...perfil, nombre: nom, tel}; store.set("perfil", perfil);
        if (Nube.activa) Nube.telefonoCambiado();
        d.remove(); res(true); };
      raiz.appendChild(d); setTimeout(() => d.querySelector(perfil.nombre ? "#adv-tel" : "#adv-nom").focus(), 50);
    });
  }
  // Espera a que la nube esté conectada (máximo unos segundos)
  async function esperarNube(ms){ const t0 = Date.now(); while (Nube.activa && !Nube.conectada && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 200)); return Nube.conectada; }
  // Saca el premio del día: en la nube (sin repetir entre clientas); en pruebas en el ordenador, al azar en el móvil
  async function sacarPremio(k){
    const ids = PREMIOS_ADVIENTO.map(p => p.id);
    let r = null;
    if (await esperarNube(6000)) r = await Nube.abrirAdviento(k, ids, perfil.nombre);
    if (!r && pruebaLocal) r = {premio: ids[Math.floor(Math.random() * ids.length)], local: true};
    if (!r) return null;
    if (r.agotado){ guardar(k, {agotado: true}); return {agotado: true}; }
    const a = datosPremio(r.premio); if (!a) return null;
    const g = {...a, premio: r.premio}; guardar(k, g); return g;
  }

  async function tocar(b){
    const k = b.dataset.k, i = +b.dataset.i, k0 = hoy(), a = mios()[k];
    if (a && a.premio) return k === k0 ? animar(i, k, a) : aviso(`${fechaTxt(k)}: ${tituloPremio(a)}${citaDe(a) ? " ✅" : " (caducado)"}`);
    if (a && a.agotado) return aviso("Ese día ya se habían repartido todos los regalos");
    if (k < k0) return aviso(`El regalo del ${fechaTxt(k)} ya no se puede abrir`);
    if (k > k0) return aviso(i === DIAS.length - 1 ? "El regalo de Reyes se abre el 6 de enero 👑" : `Este regalo se abre el ${fechaTxt(k)} 🎁`);
    if (abriendo) return;
    if (!perfil.tel && !(await pedirDatos())) return;
    abriendo = true; b.classList.add("abriendo");
    try {
      const p = await sacarPremio(k);
      if (!p) return aviso("Necesitas conexión a internet para abrir tu regalo. Inténtalo otra vez.");
      if (p.agotado){ pintar(); return aviso("¡Vaya! Hoy ya se han repartido todos los regalos. Vuelve mañana 🎁"); }
      animar(i, k, p);
    } finally { abriendo = false; b.classList.remove("abriendo"); }
  }

  function animar(i, k, a){
    timers.forEach(clearTimeout); timers = [];
    const escena = $a(".escena"), grande = $a(".grande"), bts = $a(".botones"), et = $a(".escena .t"), feliz = $a(".feliz"), cielo = $a(".cielo");
    et.textContent = fechaTxt(k); feliz.textContent = felicitacion(k);
    const colores = ["#ffd36e","#ffd36e","#fff6d8","#ffffff","#ff6b6b","#ffe9a8"];
    const estrellas = Array.from({length:34}, (_, n) => {
      const g = (n / 34) * Math.PI * 2 + (n % 2) * .25, r = 110 + ((n * 37) % 90), t = 10 + ((n * 7) % 18);
      return `<span class="estrella" style="--t:${t}px;--c:${colores[n % colores.length]};--x:${Math.round(Math.cos(g) * r)}px;--y:${Math.round(Math.sin(g) * r * .9 - 40)}px;--r:${(n % 2 ? 1 : -1) * (90 + n * 11)}deg;--d:${(n % 6) * 0.05}s"></span>`; }).join("");
    const chis = Array.from({length:14}, (_, n) => { const g = n / 14 * Math.PI * 2, r = 90 + (n % 3) * 25;
      return `<span class="chispa" style="left:50%;top:40%;background:${["#ffd36e","#ff6b6b","#ffffff"][n%3]};--x:${Math.round(Math.cos(g)*r)}px;--y:${Math.round(Math.sin(g)*r)}px"></span>`; }).join("");
    grande.className = "grande";
    grande.innerHTML = `<div class="luz"></div>` + regalo(i, true) + `<div class="atarj">${acebo}<small>¡Te ha tocado!</small><b>${esc(tituloPremio(a))}</b>${precioHTML(a)}<span class="valido">Válido solo hoy · resérvalo hoy en la app</span></div>` + estrellas + chis;
    const yaReservado = !!citaDe(a);
    $a("[data-res]").textContent = yaReservado ? "¡Genial!" : "Reservar ahora";
    feliz.classList.remove("ver"); cielo.classList.remove("ver"); cielo.innerHTML = "";
    // Cielo de estrellas que nunca tapa los textos ni la tarjeta
    const llenarCielo = () => {
      const E = escena.getBoundingClientRect(), pad = 14;
      const caja = el => { const r = el.getBoundingClientRect(); return [r.left - E.left - pad, r.top - E.top - pad, r.right - E.left + pad, r.bottom - E.top + pad]; };
      const zonas = [caja(feliz), caja(et), caja(bts)];
      const tj = grande.querySelector(".atarj"), G = grande.getBoundingClientRect();
      if (tj){ const h = tj.offsetHeight, top = G.top - E.top + G.height * .40 - h * .92;
        zonas.push([G.left - E.left + G.width * .04 - pad, top - pad, G.right - E.left - G.width * .04 + pad, top + h + pad]); }
      const libre = (x, y, t) => !zonas.some(([p, q, r2, s]) => x + t / 2 > p && x - t / 2 < r2 && y + t / 2 > q && y - t / 2 < s);
      const html = []; let n = 0, intentos = 0;
      while (n < 170 && intentos++ < 3000){
        const x = Math.random() * E.width, y = Math.random() * E.height;
        const t = Math.random() < .12 ? 18 + Math.random() * 10 : 5 + Math.random() * 11;
        if (!libre(x, y, t)) continue;
        const dist = Math.hypot((x / E.width - .5) * 100, (y / E.height - .5) * 160);
        html.push(`<span class="e" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--t:${t.toFixed(0)}px;--c:${colores[n % colores.length]};--r:${Math.round(Math.random() * 72)}deg;--d:${(dist * .014).toFixed(2)}s;--p:${(.5 + Math.random() * .9).toFixed(2)}s"></span>`); n++;
      }
      cielo.innerHTML = html.join("") + [[8,10,.4],[55,6,1.6],[20,30,2.7],[62,22,3.5]].map(([x, y, d]) => `<span class="fugaz" style="left:${x}%;top:${y}%;--d:${d}s"></span>`).join("");
    };
    bts.classList.remove("ver"); escena.classList.add("ver");
    const paso = (n, ms) => timers.push(setTimeout(() => grande.classList.add("s" + n), ms));
    paso(1, 500); paso(2, 1400); paso(3, 2200); paso(4, 3000);
    timers.push(setTimeout(() => { llenarCielo(); requestAnimationFrame(() => cielo.classList.add("ver")); }, 2200));
    timers.push(setTimeout(() => feliz.classList.add("ver"), 3100));
    escena.querySelectorAll(".vuelo").forEach(v => v.remove());
    timers.push(setTimeout(() => {
      const E = escena.getBoundingClientRect(), F = feliz.getBoundingClientRect(), B = bts.getBoundingClientRect();
      const s = document.createElement("div"); s.className = "vuelo santa"; s.innerHTML = svgSanta();
      s.style.top = (F.bottom - E.top + 4) + "px"; escena.appendChild(s);
      const r = document.createElement("div"); r.className = "vuelo reyes"; r.innerHTML = svgReyes();
      r.style.top = Math.min(B.bottom - E.top + 22, E.height - 60) + "px"; r.style.animationDelay = ".4s"; escena.appendChild(r);
    }, 3200));
    et.classList.remove("fuera");
    timers.push(setTimeout(() => et.classList.add("fuera"), 2850));
    timers.push(setTimeout(() => { bts.classList.add("ver"); $a("[data-res]").focus(); }, 3300));
    pintar();
  }
  function cerrarEscena(){ timers.forEach(clearTimeout); timers = []; $a(".escena").classList.remove("ver"); pintar(); }
  function reservar(){
    const a = deHoy(); if (!a) return;
    if (a.reservada){ cerrarEscena(); return; }
    cerrar(false); if (typeof iniciarPremioAdviento === "function") iniciarPremioAdviento();
  }

  function abrir(){
    if (!document.getElementById("adv-css")){ const st = document.createElement("style"); st.id = "adv-css"; st.textContent = CSS; document.head.appendChild(st); }
    if (raiz) return;
    raiz = document.createElement("div"); raiz.id = "adv"; raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-label", "Calendario de adviento");
    raiz.innerHTML = `<div class="adv-app">
      <div class="nieve nieve-app"></div><div class="guirnalda"></div>
      <button class="volver" data-cerrar aria-label="Volver">${ICON.back} Volver</button>
      <header><h1>Abre tu regalo de hoy</h1><p id="sub"></p></header>
      <div id="hoyCard"></div>
      <div id="estantes"></div>
      <div class="premios"><h2>Lo que te ha tocado</h2><div id="mis"></div></div>
      <p class="anota">Cada día te toca un regalo distinto al azar. Solo vale el mismo día que lo abres: resérvalo ese día desde la app (la cita puede ser otro día). Los regalos gratis no se pagan; el resto se paga por adelantado por Bizum, como todas las promos.</p>
      <div class="atoast" role="status"></div>
    </div>
    <div class="escena" role="dialog" aria-modal="true" aria-label="Abrir regalo">
      <div class="nieve"></div><div class="cielo"></div><div class="guirnalda"></div>
      <div class="feliz">¡Feliz Navidad!</div>
      <p class="t"></p>
      <div class="grande"></div>
      <div class="botones"><button class="ab s" data-cerrar-escena>Cerrar</button><button class="ab p" data-res>Reservar ahora</button></div>
    </div>`;
    document.body.appendChild(raiz);
    document.body.style.overflow = "hidden";
    nieve($a(".nieve-app"), 24); guirnalda($a(".adv-app .guirnalda"));
    nieve($a(".escena .nieve"), 46); guirnalda($a(".escena .guirnalda"));
    raiz.addEventListener("click", e => {
      if (e.target.closest("[data-cerrar]")) return cerrar(false);
      if (e.target.closest("[data-cerrar-escena]")) return cerrarEscena();
      if (e.target.closest("[data-res]") || e.target.closest("[data-reservar]")) return reservar();
      const g = e.target.closest(".g"); if (g) tocar(g);
    });
    pintar();
    history.pushState({adv: 1}, "");
  }
  function cerrar(desdeAtras){
    if (!raiz) return;
    timers.forEach(clearTimeout); timers = [];
    raiz.remove(); raiz = null; document.body.style.overflow = "";
    if (!desdeAtras && history.state && history.state.adv) history.back();
    if (typeof render === "function") render();
  }
  window.addEventListener("popstate", () => { if (raiz) cerrar(true); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && raiz){ if ($a(".escena.ver")) cerrarEscena(); else cerrar(); } });

  // Apunta que el premio de hoy se ha reservado con esta cita
  function usado(k, citaId){ const a = mios()[k]; if (a && a.premio){ a.usada = citaId; guardar(k, a); } }
  // ¿Se ve el calendario en Inicio? Desde 3 días antes hasta Reyes
  const visible = () => { const k = hoy(), d = deClave(ADVIENTO.desde); d.setDate(d.getDate() - 3); return k >= claveFecha(d) && k <= ADVIENTO.hasta; };
  return {abrir, cerrar, hoy, deHoy, usado, visible, citaDe, precioHTML, tituloPremio, fechaTxt};
})();
