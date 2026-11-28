/* Minijuego "¡Ratita al vuelo!"
   La ratita vuela con su secador de pelo: cada toque en la pantalla le da un impulso hacia arriba.
   Hay que pasar entre los esmaltes (abajo) y las brochas de maquillaje (arriba) sin chocar.
   Cada hueco superado suma 1 punto; los diamantes 💎 suman 3. Con el tiempo va más rápido y los huecos se estrechan. */
const Vuelo = (() => {
  const COLORES = ["#f4a7b9", "#9fd8c4", "#c9b6f0", "#f7c98b", "#e88a9a"];   // colores de los esmaltes
  const MEDALLAS = [[10, "🥉", "Bronce"], [25, "🥈", "Plata"], [50, "🥇", "Oro"], [100, "💎", "Diamante"]];
  let cv, ctx, raf, w, h, dpr, est, ultimo, cont;
  const raton = new Image(); raton.src = "img-raton.png";
  const record = () => { try { return +localStorage.getItem("ratita_vuelo_record") || 0; } catch(e){ return 0; } };
  const guardarRecord = n => { try { localStorage.setItem("ratita_vuelo_record", n); } catch(e){} };
  const medalla = n => [...MEDALLAS].reverse().find(m => n >= m[0]);

  function abrir(){
    cont = document.createElement("div");
    cont.className = "juego";
    cont.innerHTML = `
      <div class="juego-cab">
        <button class="juego-x" aria-label="Salir del juego">✕</button>
        <div class="juego-marcador"><span id="v-pts">🐭</span><div id="v-rec" style="font-size:13px;color:#cfe9df;font-family:Montserrat,sans-serif;font-weight:500"></div></div>
        <div style="width:36px"></div>
      </div>
      <canvas id="v-cv" aria-label="Juego: toca para que la ratita vuele"></canvas>
      <div class="juego-panel" id="v-panel"></div>`;
    document.body.appendChild(cont);
    document.body.style.overflow = "hidden";
    cv = cont.querySelector("#v-cv"); ctx = cv.getContext("2d");
    cont.querySelector(".juego-x").onclick = cerrar;
    medir(); window.addEventListener("resize", medir);
    cv.addEventListener("pointerdown", e => { e.preventDefault(); aleteo(); });
    window.addEventListener("keydown", tecla);
    document.addEventListener("visibilitychange", pausaSiOculta);
    portada();
  }
  function medir(){
    dpr = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect(); w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!est || !est.jugando) dibujar();
  }
  function tecla(e){ if (e.key === " " || e.key === "ArrowUp"){ e.preventDefault(); aleteo(); } }
  function pausaSiOculta(){ if (document.hidden && est && est.jugando){ est.jugando = false; cancelAnimationFrame(raf); portada("⏸️ Pausa"); } }
  function panel(html){ const p = cont.querySelector("#v-panel"); p.innerHTML = html; p.style.display = html ? "flex" : "none"; }

  function portada(titulo){
    const rec = record();
    cont.querySelector("#v-rec").textContent = rec ? `Récord: ${rec}` : "";
    panel(`<img src="img-raton.png" alt="" style="width:80px">
      <h2>${titulo || "¡Ratita al vuelo!"}</h2>
      <p>La ratita vuela con su <b>secador</b> 💨. <b>Toca la pantalla</b> para darle impulso y pasa entre los esmaltes y las brochas sin chocar.</p>
      <div class="juego-leyenda"><span>Cada hueco +1</span><span>💎 +3</span></div>
      <p style="font-size:13px" class="muted">Cuanto más aguantes, más rápido va y más estrechos son los huecos.</p>
      <p style="font-size:13px">🥉 10 · 🥈 25 · 🥇 50 · 💎 100</p>
      ${rec ? `<p class="muted">Tu récord: <b>${rec}</b> ${medalla(rec) ? medalla(rec)[1] : ""}</p>` : ""}
      <button class="btn" id="v-go">¡A volar!</button>`);
    cont.querySelector("#v-go").onclick = empezar;
    est = null; dibujar();
  }
  function empezar(){
    panel("");
    est = {jugando:true, listo:false, y:h * 0.42, v:0, ang:0, pts:0, t:0, col:[], gemas:[], chispas:[], sigue:0, suelo:0, muerte:0};
    cont.querySelector("#v-pts").textContent = "0";
    ultimo = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
  }
  function aleteo(){
    if (!est || !est.jugando) return;
    est.listo = true; est.v = -Math.max(330, h * 0.62);
    for (let i = 0; i < 4; i++) est.chispas.push({x:w * 0.28 - 18, y:est.y + 8, vx:-60 - Math.random() * 80, vy:(Math.random() - .5) * 60, vida:.35, txt:"💨"});
  }

  // Dificultad: cada 10 puntos un poco más rápido y con el hueco más estrecho
  const vel = () => Math.min(w * 0.62, w * 0.36 + est.pts * w * 0.006);
  const hueco = () => Math.max(h * 0.24, h * 0.36 - est.pts * h * 0.0018);

  function bucle(ahora){
    const dt = Math.min(0.033, (ahora - ultimo) / 1000); ultimo = ahora;
    if (est.jugando) actualizar(dt); else est.muerte += dt;
    dibujar();
    if (est.jugando || est.muerte < 0.8) raf = requestAnimationFrame(bucle);
    else fin();
  }
  function actualizar(dt){
    est.t += dt;
    const rx = w * 0.28, r = Math.min(w, h) * 0.04;
    if (!est.listo){ est.y = h * 0.42 + Math.sin(est.t * 4) * 8; return; }   // flota hasta el primer toque
    est.v += h * 1.9 * dt; est.y += est.v * dt;
    est.ang = Math.max(-0.45, Math.min(1.1, est.v / (h * 1.2)));
    est.suelo = (est.suelo + vel() * dt) % 40;
    // columnas
    est.sigue -= dt;
    if (est.sigue <= 0){
      const g = hueco(), cy = h * 0.18 + g / 2 + Math.random() * (h * 0.64 - g);
      est.col.push({x:w + 40, cy, g, color:COLORES[Math.floor(Math.random() * COLORES.length)], pasada:false});
      if (Math.random() < 0.35) est.gemas.push({x:w + 40 + w * 0.32, y:cy + (Math.random() - .5) * g * 0.4});
      est.sigue = (w * 0.55) / vel();
    }
    const ancho = Math.max(52, w * 0.15);
    est.col.forEach(c => {
      c.x -= vel() * dt;
      if (!c.pasada && c.x + ancho / 2 < rx){ c.pasada = true; sumar(1, rx, est.y - 30); }
      // choque: la ratita (círculo) contra los dos rectángulos
      if (rx + r > c.x - ancho / 2 && rx - r < c.x + ancho / 2 && (est.y - r < c.cy - c.g / 2 || est.y + r > c.cy + c.g / 2)) chocar();
    });
    est.col = est.col.filter(c => c.x > -ancho);
    est.gemas.forEach(g => { g.x -= vel() * dt; if (!g.cogida && Math.hypot(g.x - rx, g.y - est.y) < r + 16){ g.cogida = true; sumar(3, g.x, g.y); } });
    est.gemas = est.gemas.filter(g => g.x > -30 && !g.cogida);
    est.chispas.forEach(c => { c.x += c.vx * dt; c.y += c.vy * dt; c.vida -= dt; });
    est.chispas = est.chispas.filter(c => c.vida > 0);
    if (est.y + r > h - 26 || est.y - r < 0) chocar();
  }
  function sumar(n, x, y){
    est.pts += n; cont.querySelector("#v-pts").textContent = est.pts;
    est.chispas.push({x, y, vx:0, vy:-50, vida:.7, txt:`+${n}`});
    if (navigator.vibrate && n > 1) navigator.vibrate(15);
  }
  function chocar(){
    if (!est.jugando) return;
    est.jugando = false; est.muerte = 0;
    if (navigator.vibrate) navigator.vibrate(60);
  }
  function fin(){
    const rec = record(), nuevo = est.pts > rec;
    if (nuevo) guardarRecord(est.pts);
    const m = medalla(est.pts);
    cont.querySelector("#v-rec").textContent = `Récord: ${Math.max(rec, est.pts)}`;
    panel(`<div class="juego-estrellas">${m ? m[1] : "🐭"}</div>
      <div class="juego-total">${est.pts}</div>
      <h2 style="margin-top:4px">${nuevo && est.pts ? "¡Nuevo récord!" : m ? `¡Medalla de ${m[2]}!` : "¡Uy, chocaste!"}</h2>
      <p class="muted">${m ? "" : `Consigue 10 para la medalla de bronce. `}Tu récord: <b>${Math.max(rec, est.pts)}</b></p>
      <div class="juego-consejo"><b>💡 Consejo de ${typeof SALON !== "undefined" ? SALON.esteticista : "Rocío"}</b><p>Seca el pelo con el aire templado y a unos 15 cm: lo cuidas y te dura más el peinado.</p></div>
      <button class="btn" id="v-otra">Otra vez</button>
      <button class="btn sec2" id="v-salir" style="margin-top:10px">Salir</button>`);
    cont.querySelector("#v-otra").onclick = empezar;
    cont.querySelector("#v-salir").onclick = cerrar;
  }

  // ---- Dibujo ----
  function dibujar(){
    if (!ctx) return;
    const cielo = ctx.createLinearGradient(0, 0, 0, h);
    cielo.addColorStop(0, "#dff8ee"); cielo.addColorStop(1, "#f4fdf9");
    ctx.fillStyle = cielo; ctx.fillRect(0, 0, w, h);
    // nubes suaves que se mueven despacio
    const t = est ? est.t : 0;
    ctx.fillStyle = "rgba(255,255,255,.8)";
    [[0.15, 0.14, 1], [0.6, 0.08, 0.8], [0.85, 0.24, 1.2]].forEach(([x, y, s]) => {
      const cx = ((x * w - t * 12 * s) % (w + 120) + w + 120) % (w + 120) - 60, cy = y * h;
      ctx.beginPath(); ctx.arc(cx, cy, 18 * s, 0, 7); ctx.arc(cx + 20 * s, cy - 8 * s, 22 * s, 0, 7); ctx.arc(cx + 42 * s, cy, 16 * s, 0, 7); ctx.fill();
    });
    if (est){
      const ancho = Math.max(52, w * 0.15);
      est.col.forEach(c => { brocha(c.x, c.cy - c.g / 2, ancho); esmalte(c.x, c.cy + c.g / 2, ancho, c.color); });
      ctx.font = "26px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.globalAlpha = 1;
      est.gemas.forEach(g => ctx.fillText("💎", g.x, g.y + Math.sin(est.t * 5 + g.x) * 3));
    }
    // suelo (baldosas del salón)
    ctx.fillStyle = "#cdeee2"; ctx.fillRect(0, h - 26, w, 26);
    ctx.fillStyle = "#b5e3d2";
    for (let x = -(est ? est.suelo : 0); x < w; x += 40) ctx.fillRect(x, h - 26, 20, 26);
    // ratita con su secador
    const rx = w * 0.28, ry = est ? est.y : h * 0.42, tam = Math.min(w, h) * 0.13;
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(est ? est.ang : 0);
    ctx.font = `${tam * 0.42}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000";
    ctx.fillText("💨", -tam * 0.55, tam * 0.12);
    if (raton.complete && raton.naturalWidth) ctx.drawImage(raton, -tam / 2, -tam / 2, tam, tam);
    ctx.restore();
    if (est){
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      est.chispas.forEach(c => {
        ctx.globalAlpha = Math.max(0, Math.min(1, c.vida * 2));
        if (c.txt.startsWith("+")){ ctx.font = "bold 18px Montserrat, sans-serif"; ctx.fillStyle = "#1f5c4c"; } else { ctx.font = "14px system-ui"; ctx.fillStyle = "#000"; }
        ctx.fillText(c.txt, c.x, c.y);
      });
      ctx.globalAlpha = 1;
      if (est.jugando && !est.listo){ ctx.font = "600 16px Montserrat, sans-serif"; ctx.fillStyle = "#1f2a27"; ctx.fillText("Toca para volar 👆", w / 2, h * 0.62); }
    }
  }
  // Brocha de maquillaje colgando desde arriba hasta "fondo"
  function brocha(x, fondo, ancho){
    const mango = ancho * 0.42;
    ctx.fillStyle = "#c69c72"; ctx.fillRect(x - mango / 2, 0, mango, Math.max(0, fondo - ancho * 0.9));
    ctx.fillStyle = "#b9bfc4"; ctx.fillRect(x - ancho * 0.32, fondo - ancho * 0.95, ancho * 0.64, ancho * 0.3);
    ctx.fillStyle = "#3a2f33";
    ctx.beginPath(); ctx.moveTo(x - ancho * 0.36, fondo - ancho * 0.66); ctx.quadraticCurveTo(x - ancho * 0.5, fondo, x, fondo);
    ctx.quadraticCurveTo(x + ancho * 0.5, fondo, x + ancho * 0.36, fondo - ancho * 0.66); ctx.fill();
  }
  // Bote de esmalte desde "techo" hasta el suelo
  function esmalte(x, techo, ancho, color){
    const tapon = ancho * 0.5, alto = ancho * 0.55;
    ctx.fillStyle = "#2b2b2b"; ctx.fillRect(x - tapon / 2, techo, tapon, alto);
    ctx.fillStyle = color;
    const y0 = techo + alto, r = ancho * 0.18;
    ctx.beginPath(); ctx.moveTo(x - ancho / 2 + r, y0); ctx.lineTo(x + ancho / 2 - r, y0); ctx.quadraticCurveTo(x + ancho / 2, y0, x + ancho / 2, y0 + r);
    ctx.lineTo(x + ancho / 2, h); ctx.lineTo(x - ancho / 2, h); ctx.lineTo(x - ancho / 2, y0 + r); ctx.quadraticCurveTo(x - ancho / 2, y0, x - ancho / 2 + r, y0); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(x - ancho * 0.32, y0 + 10, ancho * 0.12, Math.max(0, h - y0 - 40));
  }

  function cerrar(){
    cancelAnimationFrame(raf); est = null;
    window.removeEventListener("resize", medir); window.removeEventListener("keydown", tecla);
    document.removeEventListener("visibilitychange", pausaSiOculta);
    cont.remove(); document.body.style.overflow = "";
  }
  return {abrir};
})();
