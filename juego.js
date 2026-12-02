/* Minijuego para la sala de espera: "¡Ratita Láser!"
   Un nivel por cada tratamiento del salón. La ratita, abajo, lleva una pistola láser que dispara sola.
   - Dispara a lo que estropea el tratamiento (cuchillas, tabaco, comida basura…): suma puntos.
     Si uno de esos llega al suelo, pierdes una vida.
   - Lo bueno (crema, agua, esmalte…) NO se dispara: atrápalo con la ratita para sumar puntos extra.
     Si le disparas, pierdes puntos.
   Se mueve arrastrando el dedo (o con las flechas). */
const Juego = (() => {
  // ---- Niveles (uno por tratamiento). Para añadir otro, copia un bloque y cambia los datos. ----
  const NIVELES = [
    {id:"laser", nom:"Depilación láser", ico:"ico-laser-mediana", servicio:"laser-m", meta:200,
      intro:"¡Dispara a las cuchillas y a las pinzas! Atrapa los destellos de luz.",
      malos:[{e:"🪒",pts:10,txt:"¡Adiós cuchilla!"},{e:"🧷",pts:10,txt:"¡Fuera pinchazos!"},{e:"🦔",pts:15,txt:"¡Adiós pelito!"}],
      buenos:[{e:"💡",pts:10},{e:"✨",pts:25}],
      consejo:"Con el láser SHR te olvidas de la cuchilla: no duele y cada sesión hay menos vello. Evita tomar el sol 48 h antes y después."},
    {id:"facial", nom:"Tratamiento facial", ico:"ico-facial", servicio:"fac-limp", meta:200,
      intro:"¡Dispara a lo que estropea tu piel! Atrapa el agua y las cremas.",
      malos:[{e:"🍟",pts:10,txt:"¡Fuera grasa!"},{e:"🚬",pts:15,txt:"¡Adiós tabaco!"},{e:"🦠",pts:10,txt:"¡Poros limpios!"}],
      buenos:[{e:"💧",pts:10},{e:"🥒",pts:10},{e:"✨",pts:25}],
      consejo:"Una limpieza facial cada 4–6 semanas mantiene los poros limpios. En casa: desmaquíllate siempre y usa protector solar a diario."},
    {id:"mani", nom:"Manicura", ico:"ico-manicura", servicio:"mani-semi", meta:200,
      intro:"¡Dispara a lo que rompe las uñas! Atrapa los esmaltes y los brillos.",
      malos:[{e:"🔨",pts:10,txt:"¡Uñas a salvo!"},{e:"🧽",pts:10,txt:"¡Usa guantes!"},{e:"🦷",pts:15,txt:"¡No te las muerdas!"}],
      buenos:[{e:"💅",pts:10},{e:"💎",pts:15},{e:"✨",pts:25}],
      consejo:"Para que tu manicura dure más, usa guantes al fregar y aplica aceite de cutículas cada noche."},
    {id:"pest", nom:"Pestañas", ico:"ico-pestanas", servicio:"pest-pp", meta:200,
      intro:"¡Dispara a la lluvia y al vapor! Atrapa lo que da volumen.",
      malos:[{e:"🌧️",pts:10,txt:"¡Nada de agua 24 h!"},{e:"♨️",pts:10,txt:"¡Fuera vapor!"},{e:"🧼",pts:15,txt:"¡Sin aceites!"}],
      buenos:[{e:"👁️",pts:10},{e:"🖤",pts:10},{e:"✨",pts:25}],
      consejo:"Después del lifting o las extensiones, no mojes las pestañas ni uses vapor durante 24 horas. Péinalas cada mañana."},
    {id:"solar", nom:"Solárium", ico:"ico-solarium", servicio:"solar", meta:200,
      intro:"¡Dispara a las tormentas y a las quemaduras! Atrapa el sol y las gafas.",
      malos:[{e:"🌩️",pts:10,txt:"¡Fuera nubes!"},{e:"🦀",pts:15,txt:"¡Nada de quemarse!"},{e:"🌫️",pts:10,txt:"¡Cielo despejado!"}],
      buenos:[{e:"☀️",pts:10},{e:"🕶️",pts:10},{e:"✨",pts:25}],
      consejo:"Usa siempre las gafas protectoras en el solárium e hidrata bien la piel después de cada sesión."},
    {id:"corporal", nom:"Anticelulitis", ico:"ico-corporal", servicio:"celu", meta:200,
      intro:"¡Dispara a la comida basura! Atrapa el agua, la fruta y el deporte.",
      malos:[{e:"🍩",pts:10,txt:"¡Menos azúcar!"},{e:"🍔",pts:10,txt:"¡Fuera comida basura!"},{e:"🛋️",pts:15,txt:"¡Arriba ese sofá!"}],
      buenos:[{e:"💧",pts:10},{e:"🍓",pts:10},{e:"✨",pts:25}],
      consejo:"El tratamiento funciona mejor si bebes 1,5–2 litros de agua al día y caminas al menos 30 minutos."},
  ];
  const VIDAS = 5, CADENCIA = 0.2, PENALIZA = 5;
  /* Dificultad progresiva: cada FASE_SEG segundos se sube de fase.
     En cada fase: todo cae más rápido, aparece más a menudo, hay más cosas malas y los puntos valen más.
     Desde la fase 3 lo malo baja en zigzag; desde la 5 a veces caen dos a la vez. */
  const FASE_SEG = 20;
  const dificultad = f => ({
    vel:     1 + 0.22 * (f - 1),                       // velocidad de caída (×)
    cada:    Math.max(0.26, 1.15 * Math.pow(0.86, f - 1)),   // segundos entre objetos
    bueno:   Math.max(0.14, 0.32 - 0.03 * (f - 1)),    // probabilidad de que caiga algo bueno
    zigzag:  f >= 3 ? Math.min(1, (f - 2) * 0.3) : 0,  // cuánto zigzaguean los malos
    doble:   f >= 5 ? Math.min(0.5, (f - 4) * 0.15) : 0,  // probabilidad de que caigan dos
    mult:    Math.ceil(f / 2),                         // multiplicador de puntos: ×1, ×1, ×2, ×2, ×3…
  });
  let cv, ctx, raf, w, h, dpr, estado, ultimo, contenedor, nivel;

  const records = () => { try { return JSON.parse(localStorage.getItem("ratita_juego_records")) || {}; } catch(e){ return {}; } };
  const guardarRecord = (id, n) => { try { const r = records(); r[id] = n; localStorage.setItem("ratita_juego_records", JSON.stringify(r)); } catch(e){} };
  const estrellas = (n, meta) => n >= meta * 2 ? 3 : n >= meta * 1.5 ? 2 : n >= meta ? 1 : 0;
  const pintaEstrellas = k => "★".repeat(k) + "☆".repeat(3 - k);
  const raton = new Image(); raton.src = "img-raton.png";

  // Qué cae: sobre todo "malos" (dianas); a veces algo bueno para atrapar
  function elegir(){
    if (Math.random() < dificultad(estado.fase).bueno){ const b = nivel.buenos; return {...(Math.random() < 0.12 ? b[b.length - 1] : b[Math.floor(Math.random() * (b.length - 1))])}; }
    return {...nivel.malos[Math.floor(Math.random() * nivel.malos.length)], malo:true};
  }

  function abrir(idNivel){
    contenedor = document.createElement("div");
    contenedor.className = "juego";
    contenedor.innerHTML = `
      <div class="juego-cab">
        <button class="juego-x" aria-label="Salir del juego">✕</button>
        <div class="juego-marcador"><span id="j-pts">0</span><small id="j-meta"></small><div id="j-fase"></div></div>
        <div id="j-vidas" aria-label="Vidas"></div>
      </div>
      <canvas id="j-cv" aria-label="Juego: mueve la ratita y dispara con su pistola láser"></canvas>
      <div class="juego-panel" id="j-panel"></div>`;
    document.body.appendChild(contenedor);
    document.body.style.overflow = "hidden";
    cv = contenedor.querySelector("#j-cv"); ctx = cv.getContext("2d");
    contenedor.querySelector(".juego-x").onclick = () => estado && estado.jugando ? pausa() : cerrar();
    medir(); window.addEventListener("resize", medir);
    // Se mueve arrastrando el dedo: la ratita se desplaza lo mismo que el dedo (no salta adonde tocas)
    let arrastre = null;
    cv.addEventListener("pointerdown", e => {
      if (!estado || !estado.jugando) return;
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      arrastre = {id: e.pointerId, x0: e.clientX, rata0: estado.x};
    });
    cv.addEventListener("pointermove", e => {
      if (!estado || !estado.jugando) return;
      if (e.pointerType === "mouse" && !arrastre){ estado.x = limitar(e.offsetX); return; }
      if (!arrastre || arrastre.id !== e.pointerId) return;
      estado.x = limitar(arrastre.rata0 + (e.clientX - arrastre.x0) * 1.15);
    });
    const soltar = e => { if (arrastre && arrastre.id === e.pointerId) arrastre = null; };
    cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
    window.addEventListener("keydown", teclas); window.addEventListener("keyup", teclas);
    document.addEventListener("visibilitychange", pausaSiOculta);
    const n = NIVELES.find(x => x.id === idNivel);
    n ? presentar(n) : menu();
  }
  function medir(){
    dpr = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect(); w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (estado) estado.x = limitar(estado.x); else dibujarFondo();
  }
  // Tamaños de la ratita y de los objetos, y hasta dónde puede ir la ratita:
  // lo justo para que la punta de la pistola llegue a los objetos pegados a cada pared
  const tamRata = () => Math.max(64, Math.min(88, w / 5));
  const tamCosa = () => Math.max(34, Math.min(46, w / 9));
  function limitar(x){
    const rw = tamRata(), tam = tamCosa();
    return Math.max(tam * 0.4 - rw * 0.36, Math.min(w - tam * 0.4 - rw * 0.36, x));
  }
  function teclas(e){
    if (!estado) return;
    if (e.key === "ArrowLeft")  estado.izq = e.type === "keydown";
    if (e.key === "ArrowRight") estado.der = e.type === "keydown";
  }
  function pausaSiOculta(){ if (document.hidden && estado && estado.jugando) pausa(); }
  function panel(html){ const p = contenedor.querySelector("#j-panel"); p.innerHTML = html; p.style.display = html ? "flex" : "none"; p.scrollTop = 0; }
  function marcadorVacio(){ contenedor.querySelector("#j-pts").textContent = "🐭"; contenedor.querySelector("#j-meta").textContent = ""; contenedor.querySelector("#j-vidas").textContent = ""; contenedor.querySelector("#j-fase").textContent = ""; }

  // ---- Pantallas ----
  function menu(){
    estado = null; nivel = null; dibujarFondo(); marcadorVacio();
    const r = records();
    const total = NIVELES.reduce((t,n) => t + estrellas(r[n.id] || 0, n.meta), 0);
    panel(`<h2 style="margin-top:0">¡Ratita Láser!</h2>
      <p>La ratita saca su <b>pistola láser</b> 🔫✨ para dejarte presumida. Elige un tratamiento:</p>
      <p class="muted" style="margin-top:-6px">⭐ ${total} de ${NIVELES.length * 3} estrellas</p>
      <div class="juego-niveles">${NIVELES.map(n => { const k = estrellas(r[n.id] || 0, n.meta); return `
        <button class="juego-nivel ${k ? "hecho" : ""}" data-n="${n.id}">
          <img src="img-${n.ico}.png" alt=""><span>${n.nom}</span>
          <small>${r[n.id] ? `<b class="est">${pintaEstrellas(k)}</b>` : "¡Juega!"}</small></button>`; }).join("")}</div>`);
    contenedor.querySelectorAll(".juego-nivel").forEach(b => b.onclick = () => presentar(NIVELES.find(n => n.id === b.dataset.n)));
  }
  function presentar(n){
    nivel = n; estado = null; dibujarFondo(); marcadorVacio();
    const rec = records()[n.id] || 0;
    panel(`<img src="img-${n.ico}.png" alt="" style="width:76px;height:76px;object-fit:contain">
      <h2>${n.nom}</h2>
      <p>${n.intro}</p>
      <div class="juego-leyenda"><b class="ley-tit">🔫 Dispara</b>${n.malos.map(m => `<span class="malo">${m.e} +${m.pts}</span>`).join("")}</div>
      <div class="juego-leyenda"><b class="ley-tit">🐭 Atrapa</b>${n.buenos.map(b => `<span>${b.e} +${b.pts}</span>`).join("")}</div>
      <p style="font-size:13px" class="muted">La pistola dispara sola: arrastra el dedo a los lados (en cualquier parte de la pantalla) para mover la ratita. No dejes que lo malo llegue al suelo y no dispares a lo bueno.</p>
      <p style="font-size:13px"><b>🚀 Cada ${FASE_SEG} segundos sube la fase:</b> todo va más rápido, hay más cosas malas… ¡y los puntos valen más!</p>
      <p>Consigue <b>${n.meta} puntos</b> para completar el tratamiento.</p>
      ${rec ? `<p class="muted">Tu récord: <b>${rec}</b> · ${pintaEstrellas(estrellas(rec, n.meta))}</p>` : ""}
      <button class="btn" id="j-go">¡A disparar!</button>
      <button class="btn sec2" id="j-menu" style="margin-top:10px">Otros tratamientos</button>`);
    contenedor.querySelector("#j-go").onclick = empezar;
    contenedor.querySelector("#j-menu").onclick = menu;
  }
  function empezar(){
    estado = {jugando:true, pts:0, vidas:VIDAS, x:w/2, cosas:[], rayos:[], chispas:[], t:0, sigue:0.5, disparo:0, golpe:0, retroceso:0, izq:false, der:false, meta:false, fase:1, aviso:0};
    panel(""); contenedor.querySelector("#j-meta").textContent = ` / ${nivel.meta}`; actualizarMarcador();
    ultimo = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
  }
  function pausa(){
    estado.jugando = false; cancelAnimationFrame(raf);
    panel(`<h2>Pausa</h2><button class="btn" id="j-seguir">Seguir jugando</button>
      <button class="btn sec2" id="j-menu" style="margin-top:10px">Salir al menú</button>`);
    contenedor.querySelector("#j-seguir").onclick = () => { panel(""); estado.jugando = true; ultimo = performance.now(); raf = requestAnimationFrame(bucle); };
    contenedor.querySelector("#j-menu").onclick = menu;
  }
  function fin(){
    estado.jugando = false; cancelAnimationFrame(raf);
    const n = nivel, pts = estado.pts, antes = records()[n.id] || 0, record = pts > antes;
    if (record) guardarRecord(n.id, pts);
    const k = estrellas(pts, n.meta), hecho = k > 0;
    const puedeReservar = typeof iniciarCon === "function" && typeof serv === "function" && serv(n.servicio);
    panel(`<h2>${hecho ? "¡Tratamiento completado!" : "¡Casi lo tienes!"}</h2>
      ${hecho ? `<div class="juego-estrellas">${pintaEstrellas(k)}</div>` : ""}
      <div class="juego-total">${pts}</div><p>puntos${record && antes ? " · ¡nuevo récord!" : ""}</p>
      <p class="muted" style="margin-top:-8px">Llegaste a la <b>fase ${estado.fase}</b> · ${Math.floor(estado.t / 60) ? Math.floor(estado.t / 60) + " min " : ""}${Math.floor(estado.t % 60)} s</p>
      ${!hecho ? `<p>Te faltaron <b>${n.meta - pts}</b> puntos para completar ${n.nom.toLowerCase()}.</p>` : ""}
      <div class="juego-consejo"><b>💡 Consejo de La Ratita</b><p>${n.consejo}</p></div>
      <button class="btn" id="j-otra">Jugar otra vez</button>
      ${puedeReservar ? `<button class="btn sec2" id="j-reservar" style="margin-top:10px">Reservar ${n.nom.toLowerCase()}</button>` : ""}
      <button class="btn sec2" id="j-menu" style="margin-top:10px">Otros tratamientos</button>`);
    contenedor.querySelector("#j-otra").onclick = empezar;
    contenedor.querySelector("#j-menu").onclick = menu;
    if (puedeReservar) contenedor.querySelector("#j-reservar").onclick = () => { cerrar(); iniciarCon(n.servicio); };
  }
  function cerrar(){
    cancelAnimationFrame(raf); estado = null;
    window.removeEventListener("resize", medir); window.removeEventListener("keydown", teclas); window.removeEventListener("keyup", teclas);
    document.removeEventListener("visibilitychange", pausaSiOculta);
    contenedor.remove(); document.body.style.overflow = "";
  }
  function actualizarMarcador(){
    contenedor.querySelector("#j-pts").textContent = estado.pts;
    contenedor.querySelector("#j-vidas").textContent = "💚".repeat(estado.vidas) + "🤍".repeat(VIDAS - estado.vidas);
    const m = dificultad(estado.fase).mult;
    contenedor.querySelector("#j-fase").textContent = `Fase ${estado.fase}${m > 1 ? ` · puntos ×${m}` : ""}`;
  }
  function sumar(n){
    estado.pts = Math.max(0, estado.pts + n);
    if (!estado.meta && estado.pts >= nivel.meta){ estado.meta = true; vibrar(60); chispas(w/2, h*0.4, "¡Meta conseguida! 🎉", "meta"); }
    actualizarMarcador();
  }

  // ---- Bucle del juego ----
  function bucle(ahora){
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
    const s = estado; s.t += dt;
    // ¿Toca subir de fase?
    const faseAhora = 1 + Math.floor(s.t / FASE_SEG);
    if (faseAhora > s.fase){
      s.fase = faseAhora; s.aviso = 2.2; vibrar([60, 60, 60]); actualizarMarcador();
    }
    const D = dificultad(s.fase);
    const tam = tamCosa();
    // Velocidad: la de la fase + un pequeño aumento continuo dentro de la fase
    const velBase = h * 0.16 * D.vel * (1 + (s.t % FASE_SEG) / FASE_SEG * 0.08);
    if (s.izq) s.x = limitar(s.x - w * 1.1 * dt);
    if (s.der) s.x = limitar(s.x + w * 1.1 * dt);
    const rw = tamRata(), ry = h - rw * 0.95;
    const bocaX = s.x + rw * 0.36, bocaY = ry + rw * 0.02;      // punta de la pistola

    // Aparecer cosas
    s.sigue -= dt;
    if (s.sigue <= 0){
      const cuantos = Math.random() < D.doble ? 2 : 1;
      for (let i = 0; i < cuantos; i++){
        const tipo = elegir(), x0 = tam/2 + Math.random() * (w - tam);
        s.cosas.push({...tipo, x: x0, x0, y: -tam - i * tam * 1.5, v: velBase * (0.8 + Math.random() * 0.5),
          giro: (Math.random() - .5) * 1.6, a: 0,
          zz: tipo.malo ? D.zigzag * (w * 0.12) : 0, fz: 1.5 + Math.random() * 1.5, f0: Math.random() * 6});
      }
      s.sigue = D.cada * (0.7 + Math.random() * 0.6);
    }
    s.aviso = Math.max(0, s.aviso - dt);
    // Disparo automático
    s.disparo -= dt;
    if (s.disparo <= 0){ s.rayos.push({x: bocaX, y: bocaY}); s.disparo = CADENCIA; s.retroceso = 0.06; }
    s.retroceso = Math.max(0, s.retroceso - dt);
    s.rayos.forEach(r => r.y -= h * 1.6 * dt);

    // Choques: rayos contra objetos
    s.rayos.forEach(r => {
      if (r.fuera) return;
      const c = s.cosas.find(c => !c.fuera && Math.abs(c.x - r.x) < tam * 0.55 && Math.abs(c.y - r.y) < tam * 0.6);
      if (!c) return;
      r.fuera = true; c.fuera = true;
      if (c.malo){ sumar(c.pts * D.mult); chispas(c.x, c.y, D.mult > 1 ? `${c.txt} ×${D.mult}` : c.txt, "bien"); explosion(c.x, c.y); }
      else { sumar(-PENALIZA); chispas(c.x, c.y, "¡Esa no! −" + PENALIZA, "mal"); vibrar(40); }
    });
    // Objetos: atrapar lo bueno con la ratita; lo malo que llega al suelo quita vida
    s.cosas.forEach(c => {
      if (c.fuera) return;
      c.y += c.v * dt; c.a += c.giro * dt;
      if (c.zz) c.x = Math.max(tam/2, Math.min(w - tam/2, c.x0 + Math.sin(c.f0 + s.t * c.fz) * c.zz));   // zigzag
      const toca = Math.abs(c.x - s.x) < rw * 0.5 && c.y > ry - tam * 0.1 && c.y < ry + rw * 0.6;
      if (!c.malo && toca){ c.fuera = true; sumar(c.pts * D.mult); chispas(c.x, c.y, `+${c.pts * D.mult}`, "bien"); }
      else if (c.malo && (toca || c.y > h - tam * 0.3)){
        c.fuera = true; s.vidas--; s.golpe = 0.5; vibrar(120); chispas(c.x, Math.min(c.y, h - 40), "¡Se te escapó!", "mal"); actualizarMarcador();
      }
    });
    s.cosas = s.cosas.filter(c => !c.fuera && c.y < h + tam);
    s.rayos = s.rayos.filter(r => !r.fuera && r.y > -20);
    s.chispas.forEach(c => { c.y -= (c.particula ? c.vy : 40) * dt; if (c.particula) c.x += c.vx * dt; c.vida -= dt; });
    s.chispas = s.chispas.filter(c => c.vida > 0);
    s.golpe = Math.max(0, s.golpe - dt);

    // ---- Dibujar ----
    dibujarFondo();
    // Rayos láser (brillo + núcleo)
    ctx.lineCap = "round";
    s.rayos.forEach(r => {
      ctx.strokeStyle = "rgba(255,92,170,.35)"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + 26); ctx.stroke();
      ctx.strokeStyle = "#ff5caa"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + 26); ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r.x, r.y + 2); ctx.lineTo(r.x, r.y + 22); ctx.stroke();
    });
    // Objetos (los malos llevan una diana roja para que se distingan)
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = 1;
    s.cosas.forEach(c => {
      if (c.malo){ ctx.strokeStyle = "rgba(181,74,60,.55)"; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(c.x, c.y, tam * 0.62, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(c.x, c.y, tam * 0.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = "#000";
      ctx.font = `${tam}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillText(c.e, 0, 2); ctx.restore();
    });
    // Ratita con su pistola
    ctx.fillStyle = "rgba(31,42,39,.10)"; ctx.beginPath(); ctx.ellipse(s.x, h - 10, rw * 0.4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    if (s.golpe > 0 && Math.floor(s.golpe * 20) % 2) ctx.globalAlpha = 0.35;
    if (raton.complete && raton.naturalWidth) ctx.drawImage(raton, s.x - rw/2, ry - rw*0.15, rw, rw * raton.naturalHeight / raton.naturalWidth);
    pistola(bocaX, bocaY + s.retroceso * 60, rw);
    ctx.restore();
    // Destello en la boca de la pistola
    if (s.retroceso > 0){ ctx.fillStyle = "rgba(255,92,170,.6)"; ctx.beginPath(); ctx.arc(bocaX, bocaY - 4, 7, 0, Math.PI * 2); ctx.fill(); }
    // Textos y partículas
    s.chispas.forEach(c => {
      ctx.globalAlpha = Math.max(0, c.vida / c.max);
      if (c.particula){ ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.x, c.y, 3, 0, Math.PI * 2); ctx.fill(); }
      else {
        ctx.font = `700 ${c.tipo === "meta" ? 20 : 16}px Montserrat, sans-serif`;
        ctx.fillStyle = c.tipo === "mal" ? "#b54a3c" : "#1f5c4c";
        ctx.fillText(c.t, Math.max(80, Math.min(w - 80, c.x)), c.y);
      }
      ctx.globalAlpha = 1;
    });
    // Aviso grande al subir de fase
    if (s.aviso > 0){
      const a = Math.min(1, s.aviso / 0.4), D2 = dificultad(s.fase);
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(31,42,39,.82)"; roundRect(w/2 - 130, h*0.32 - 44, 260, 96, 20); ctx.fill();
      ctx.fillStyle = "#cffae9"; ctx.font = `700 30px "Cormorant Garamond", serif`; ctx.fillText(`¡Fase ${s.fase}! 🚀`, w/2, h*0.32 - 10);
      ctx.fillStyle = "#fff"; ctx.font = `600 13px Montserrat, sans-serif`;
      ctx.fillText(s.fase === 3 ? "¡Ahora van en zigzag!" : s.fase === 5 ? "¡Caen de dos en dos!" : "Más rápido y más difícil", w/2, h*0.32 + 18);
      if (D2.mult > dificultad(s.fase - 1).mult){ ctx.fillStyle = "#e0a43a"; ctx.fillText(`Puntos ×${D2.mult}`, w/2, h*0.32 + 38); }
      ctx.globalAlpha = 1;
    }
    if (s.vidas <= 0) return fin();
    raf = requestAnimationFrame(bucle);
  }
  // Pistola láser dibujada (rosa y menta, con el cañón hacia arriba)
  function pistola(x, y, rw){
    const k = rw / 58;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = "#2f7d68"; roundRect(-7, 18, 12, 20, 4); ctx.fill();          // empuñadura
    ctx.fillStyle = "#ff5caa"; roundRect(-9, 2, 18, 22, 6); ctx.fill();           // cuerpo
    ctx.fillStyle = "#cffae9"; roundRect(-4, -14, 8, 20, 3); ctx.fill();          // cañón
    ctx.fillStyle = "#1f2a27"; roundRect(-5, -17, 10, 5, 2); ctx.fill();          // boca
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 12, 3, 0, Math.PI * 2); ctx.fill();   // luz
    ctx.restore();
  }
  function roundRect(x, y, w2, h2, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w2, y, x + w2, y + h2, r); ctx.arcTo(x + w2, y + h2, x, y + h2, r); ctx.arcTo(x, y + h2, x, y, r); ctx.arcTo(x, y, x + w2, y, r); ctx.closePath(); }
  function chispas(x, y, t, tipo){ const max = tipo === "meta" ? 1.6 : 0.9; estado.chispas.push({x, y, t, vida:max, max, tipo}); }
  function explosion(x, y){
    for (let i = 0; i < 10; i++){ const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 90;
      estado.chispas.push({particula:true, x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, vida:0.45, max:0.45, color: i % 2 ? "#ff5caa" : "#2f7d68"}); }
  }
  function vibrar(ms){ try { navigator.vibrate && navigator.vibrate(ms); } catch(e){} }
  // Un fondo distinto en cada fase (arriba, abajo, color de los círculos); después de la última vuelve a empezar
  const FONDOS = [
    ["#f4fdf9", "#cffae9", "#2f7d68"],   // 1 menta
    ["#fff5fa", "#ffd6ea", "#d14d8f"],   // 2 rosa
    ["#f7f3ff", "#ddd0fb", "#6f4fc2"],   // 3 lavanda
    ["#fff8f0", "#ffdcbf", "#d0713a"],   // 4 melocotón
    ["#f2f9ff", "#c9e5fb", "#2f6fa8"],   // 5 cielo
    ["#fffbea", "#fbe6a2", "#b8860b"],   // 6 dorado
    ["#fdf2f0", "#f3c4cf", "#8a3f6a"],   // 7 atardecer
  ];
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mezcla = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`; };
  function dibujarFondo(){
    if (!ctx) return;
    const s = estado, n = FONDOS.length;
    const ahora = FONDOS[((s ? s.fase : 1) - 1) % n];
    // Al cambiar de fase el color pasa poco a poco del fondo anterior al nuevo
    const t = s && s.fase > 1 ? Math.min(1, (s.t - (s.fase - 1) * FASE_SEG) / 1.5) : 1;
    const antes = s && s.fase > 1 ? FONDOS[(s.fase - 2) % n] : ahora;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, mezcla(antes[0], ahora[0], t)); g.addColorStop(1, mezcla(antes[1], ahora[1], t));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const [r, gg, b] = hex(ahora[2]);
    ctx.fillStyle = `rgba(${r},${gg},${b},.06)`;
    for (let i = 0; i < 6; i++){ ctx.beginPath(); ctx.arc((i * 97) % w, (i * 151) % (h * 0.8) + 30, 14 + (i % 3) * 8, 0, Math.PI * 2); ctx.fill(); }
  }
  return {abrir, NIVELES, dificultad};
})();
