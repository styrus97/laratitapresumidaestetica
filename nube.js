/* Conexión con la base de datos compartida (Firebase · Cloud Firestore).
   - Las clientas entran de forma anónima: ven las horas ocupadas (sin datos personales) y sus propios datos.
   - Rocío entra en la agenda con su email y contraseña y lo ve todo.
   La app sigue funcionando con los arrays de siempre (citas, bonos, movimientos, socias, publicaciones):
   este módulo los rellena desde la nube y sube los cambios cada vez que se llama a guardarCitas(), guardarBonos()…
   Si no hay conexión, se usa la copia guardada en el móvil. */
const Nube = (() => {
  const CONFIG = {
    apiKey: "AIzaSyDrOaQkQi4aGwOwVtcKHcEe0a-LntfM4ts",
    authDomain: "laratitapresumidaestetic-6f175.firebaseapp.com",
    projectId: "laratitapresumidaestetic-6f175",
    storageBucket: "laratitapresumidaestetic-6f175.firebasestorage.app",
    messagingSenderId: "202051648533",
    appId: "1:202051648533:web:1dceb176ed8fd039fb221c",
  };
  const ROCIO = "rociocastellanovelez@gmail.com";
  const COLS = ["citas", "bonos", "movimientos", "socias", "publicaciones", "deudas"];   // deudas: solo Rocío
  const activa = typeof firebase !== "undefined" && !!firebase.initializeApp;
  let db, auth, modo = null, usuario = null, telActivo = null, perfilListo = null, avisado = false;
  const remoto = {citas:{}, bonos:{}, movimientos:{}, socias:{}, publicaciones:{}, deudas:{}};   // id -> datos tal y como están en la nube
  let ajenas = {};                    // id -> cita "fantasma" (solo hora y tratamiento) de otras personas
  let quitar = [];                    // listeners activos
  const fuentes = {};                 // nombre de listener -> {id: datos}
  const cargadas = new Set();
  const vistos = {citas:new Set(), bonos:new Set(), movimientos:new Set(), socias:new Set(), publicaciones:new Set(), deudas:new Set()};   // ids que alguna vez han estado en la nube

  const tel9 = t => String(t || "").replace(/\D/g, "").slice(-9);
  const idDe = (col, x) => col === "socias" ? tel9(x.tel) : x.id;
  const get = col => ({citas, bonos, movimientos, socias, publicaciones, deudas})[col];
  const set = (col, v) => { if (col === "citas") citas = v; else if (col === "bonos") bonos = v; else if (col === "movimientos") movimientos = v;
    else if (col === "socias") socias = v; else if (col === "deudas") deudas = v; else publicaciones = v; store.set(col, v); };
  // Copia limpia para la nube (sin undefined) + campos que usan las reglas
  function limpio(col, x){
    const d = JSON.parse(JSON.stringify(x));
    delete d.ajena; delete d._local;
    if (d.tel) d.tel9 = tel9(d.tel);
    if (col === "citas" && d.amiga) d.amiga9 = tel9(d.amiga);
    return d;
  }
  // Comparación estable (el orden de los campos no importa)
  const ordenar = v => Array.isArray(v) ? v.map(ordenar) : v && typeof v === "object" ? Object.keys(v).sort().reduce((o, k) => (o[k] = ordenar(v[k]), o), {}) : v;
  const igual = (a, b) => JSON.stringify(ordenar(a)) === JSON.stringify(ordenar(b));
  // Lo que se publica de una cita para que las demás sepan que esa hora está ocupada
  const ocupacion = c => ({fecha:c.fecha, hora:c.hora, ini:aMin(c.hora), fin:aMin(c.hora) + durCita(c), servicio:c.servicio,
    extras:(c.extras || []).map(e => e.servicio), personas:c.personas || 1, solo:!(c.extras && c.extras.length), estado:c.estado});

  /* ---------- Repintar sin borrar lo que se está escribiendo ---------- */
  let pendiente = false;
  function repintar(){
    if (typeof render !== "function") return;
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && document.getElementById("app")?.contains(a)){
      if (!pendiente){ pendiente = true; a.addEventListener("blur", () => { pendiente = false; setTimeout(repintar, 50); }, {once:true}); }
      return;
    }
    render();
  }

  /* ---------- Escuchar cambios de la nube ---------- */
  function escuchar(nombre, query, col){
    fuentes[nombre] = {};
    const un = query.onSnapshot(snap => {
      const antes = fuentes[nombre] || {};
      // Agenda de Rocío: avisar de las citas nuevas y de las cancelaciones que llegan de las clientas
      if (nombre === "todo-citas" && cargadas.has(nombre) && typeof alAvisoCita === "function")
        snap.docChanges().forEach(ch => {
          if (ch.doc.metadata.hasPendingWrites) return;   // cambio hecho desde esta misma agenda
          const d = {...ch.doc.data(), id: ch.doc.id}, v = antes[ch.doc.id];
          if (ch.type === "added" && d.origen === "app" && ["confirmada", "pago"].includes(d.estado)) alAvisoCita("nueva", d);
          if (ch.type === "modified" && d.estado === "cancelada" && !d.canceladaPor && v && v.estado !== "cancelada") alAvisoCita("cancelada", d);
        });
      const m = {}; snap.forEach(doc => m[doc.id] = doc.data());
      fuentes[nombre] = m; combinar(col);
      // Primera vez: subir lo que este móvil tenía guardado y aún no está en la nube
      if (!cargadas.has(nombre)){ cargadas.add(nombre); if (/^(todo|mis)-/.test(nombre)) subir(col);
        if (nombre === "todo-citas" && typeof alCargarCitas === "function") alCargarCitas(); }
    }, err => { console.warn("Nube:", nombre, err.code || err); if (!avisado && err.code === "permission-denied"){ avisado = true; } });
    quitar.push(un);
  }
  function combinar(col){
    if (col === "ocupacion"){
      ajenas = {};
      Object.entries(fuentes.ocupacion || {}).forEach(([id, o]) => { if (o.estado !== "cancelada" && o.estado !== "pago")
        ajenas[id] = {id, ajena:true, fecha:o.fecha, hora:o.hora, servicio:o.servicio, extras:(o.extras || []).map(s => ({servicio:s})), personas:o.personas || 1, estado:"confirmada"}; });
      col = "citas";
    }
    const m = {};
    Object.keys(fuentes).filter(n => n.endsWith("-" + col)).forEach(n => Object.assign(m, fuentes[n]));
    remoto[col] = m;
    let lista = Object.entries(m).map(([id, d]) => col === "socias" ? d : {...d, id: d.id || id});
    if (col === "citas" && modo === "clienta") lista = [...lista, ...Object.values(ajenas).filter(a => !m[a.id])];
    // Lo creado en este móvil que aún no ha llegado a la nube se mantiene (lo que sí estuvo y ya no está, se ha borrado)
    Object.keys(m).forEach(id => vistos[col].add(id));
    get(col).filter(x => !x.ajena && !m[idDe(col, x)] && !vistos[col].has(idDe(col, x))).forEach(x => lista.push(x));
    set(col, lista);
    repintar();
  }

  /* ---------- Ajustes del salón (precio y sesiones del bono anticelulítico): los cambia Rocío, los leen todas ---------- */
  function escucharAjustes(){
    const un = db.collection("ajustes").doc("salon").onSnapshot(d => {
      if (!d.exists || typeof nuevosAjustes !== "function") return;
      const a = d.data(); if (igual(a, AJUSTES)) return;
      nuevosAjustes(a); repintar();
    }, err => console.warn("Nube: ajustes", err.code || err));
    quitar.push(un);
  }
  async function guardarAjustes(a){
    if (!activa || modo !== "rocio") return false;
    try { await db.collection("ajustes").doc("salon").set(JSON.parse(JSON.stringify(a))); return true; }
    catch (e){ console.warn("Nube: ajustes", e.code || e); return false; }
  }

  /* ---------- Subir cambios ---------- */
  async function asegurarPerfil(){
    const t = typeof perfil !== "undefined" ? tel9(perfil.tel) : "";
    if (!t || !usuario) return null;
    if (perfilListo && perfilListo.t === t) return perfilListo.p;
    const p = db.collection("perfiles").doc(usuario.uid).set({tel9: t}).then(() => t);
    perfilListo = {t, p}; return p;
  }
  // Qué puede cambiar cada uno (las reglas de Firestore lo comprueban igualmente)
  function permitido(col, nuevo, viejo){
    if (modo === "rocio") return true;
    const mio = tel9(nuevo ? nuevo.tel : viejo.tel) === tel9(perfil.tel);
    if (col === "citas") return mio && (!viejo ? ["confirmada", "pago"].includes(nuevo.estado) : nuevo && nuevo.estado === "cancelada");
    if (col === "bonos") return mio && !viejo && nuevo.origen === "premio";
    if (col === "movimientos") return mio && !viejo && nuevo.tipo === "canje";
    if (col === "socias") return mio && !!viejo;
    if (col === "publicaciones") return !nuevo ? mio : !viejo ? mio : true;
    return false;
  }
  let cola = Promise.resolve();
  function subir(col){
    if (!activa || !modo || !usuario) return;
    cola = cola.then(() => subirYa(col)).catch(e => console.warn("Nube:", e));
  }
  async function subirYa(col){
    if (modo === "clienta") await asegurarPerfil();
    const FV = firebase.firestore.FieldValue, lote = db.batch(); let n = 0;
    const vistos = new Set();
    get(col).filter(x => !x.ajena).forEach(x => {
      const id = idDe(col, x); if (!id) return; vistos.add(id);
      const nuevo = limpio(col, x), viejo = remoto[col][id];
      if (viejo && igual(nuevo, viejo)) return;
      if (!permitido(col, nuevo, viejo)) return;
      const ref = db.collection(col).doc(id);
      if (!viejo) lote.set(ref, nuevo);
      else { const cambios = {}; new Set([...Object.keys(nuevo), ...Object.keys(viejo)]).forEach(k => { if (!igual(nuevo[k], viejo[k])) cambios[k] = k in nuevo ? nuevo[k] : FV.delete(); });
        if (!Object.keys(cambios).length) return; lote.update(ref, cambios); }
      if (col === "citas"){
        const oref = db.collection("ocupacion").doc(id);
        if (!viejo || modo === "rocio") lote.set(oref, ocupacion(x)); else lote.update(oref, {estado: x.estado});
      }
      n++;
    });
    // Borrados (Rocío, o la clienta con sus publicaciones)
    Object.keys(remoto[col]).forEach(id => { if (vistos.has(id)) return; const viejo = remoto[col][id];
      if (modo === "clienta" && !(col === "publicaciones" && permitido(col, null, viejo))) return;
      lote.delete(db.collection(col).doc(id)); if (col === "citas") lote.delete(db.collection("ocupacion").doc(id)); n++; });
    if (!n) return;
    try { await lote.commit(); get(col).forEach(x => { delete x._local; }); }
    catch (e){ console.warn("Nube: no se pudo guardar", col, e.code || e);
      if (typeof toast === "function") toast(e.code === "permission-denied" ? "No se ha podido guardar ese cambio" : "Sin conexión: se guardará cuando vuelva internet"); }
  }
  // Citas que la clienta tenía guardadas solo en su móvil (de antes de la nube): se suben una vez
  let subidasLocales = false;
  function subirPendientesClienta(){
    if (modo !== "clienta" || subidasLocales || !cargadas.has("mis-citas")) return;
    subidasLocales = true;
    const t = tel9(perfil.tel); if (!t) return;
    const locales = (store.get("citas_locales", null) || []).filter(c => tel9(c.tel) === t && ["confirmada", "pago"].includes(c.estado) && c.fecha >= hoyClave() && !remoto.citas[c.id]);
    if (!locales.length) return;
    citas = [...get("citas"), ...locales.map(c => ({...c, origen:"app", _local:true}))]; subir("citas");
  }

  /* ---------- Arranque ---------- */
  function conectarClienta(){
    quitar.forEach(f => f()); quitar = []; Object.keys(fuentes).forEach(k => delete fuentes[k]);
    escuchar("ocupacion", db.collection("ocupacion").where("fecha", ">=", hoyClave()), "ocupacion");
    escuchar("aprobadas-publicaciones", db.collection("publicaciones").where("estado", "==", "aprobada"), "publicaciones");
    escucharAjustes();
    telActivo = tel9(perfil.tel);
    if (!telActivo) return;
    asegurarPerfil().then(() => {
      const t = telActivo;
      escuchar("mis-citas", db.collection("citas").where("tel9", "==", t), "citas");
      escuchar("amigas-citas", db.collection("citas").where("amiga9", "==", t), "citas");
      ["bonos", "movimientos", "socias", "publicaciones"].forEach(c => escuchar("mis-" + c, db.collection(c).where("tel9", "==", t), c));
    });
  }
  function conectarRocio(){
    quitar.forEach(f => f()); quitar = []; Object.keys(fuentes).forEach(k => delete fuentes[k]);
    COLS.forEach(c => escuchar("todo-" + c, db.collection(c), c));
    escucharAjustes();
    // Calendario de adviento: qué premio le ha tocado a cada clienta cada día (solo lo lee Rocío)
    quitar.push(db.collection("adviento_clientas").onSnapshot(s => {
      if (typeof alRepartoAdviento === "function"){ alRepartoAdviento(s.docs.map(d => d.data())); repintar(); }
    }, err => console.warn("Nube: adviento", err.code || err)));
  }

  /* ---------- Calendario de adviento: abrir el regalo del día ----------
     Cada clienta (por teléfono) saca 1 premio al día y dos clientas no pueden tener el mismo premio el mismo día.
     adviento/{fecha}_{premio}         → premio ya repartido (solo guarda el uid anónimo, sin datos personales)
     adviento_clientas/{fecha}_{tel9}  → el premio de esa clienta ese día (solo lo leen ella y Rocío)
     Se crean los dos a la vez: si otra clienta coge ese premio en el mismo instante, falla y se prueba con otro.
     Devuelve {premio} · {premio, ya:true} si ya lo había abierto · {agotado:true} · null si no hay conexión */
  async function abrirAdviento(fecha, ids, nombre){
    if (!activa || modo !== "clienta" || !usuario) return null;
    let t; try { t = await asegurarPerfil(); } catch(e){ return null; }
    if (!t) return null;
    const mia = db.collection("adviento_clientas").doc(fecha + "_" + t);
    const yaMio = async () => { try { const d = await mia.get(); return d.exists ? {premio: d.data().premio, ya: true} : false; } catch(e){ return e.code === "permission-denied" ? false : null; } };
    let r = await yaMio(); if (r !== false) return r;
    for (let intento = 0; intento < 8; intento++){
      let cogidos;
      try { cogidos = new Set((await db.collection("adviento").where("fecha", "==", fecha).get()).docs.map(d => d.data().premio)); }
      catch(e){ console.warn("Nube: adviento", e.code || e); return null; }
      const libres = ids.filter(i => !cogidos.has(i));
      if (!libres.length) return {agotado: true};
      const p = libres[Math.floor(Math.random() * libres.length)];
      const lote = db.batch();
      lote.set(db.collection("adviento").doc(fecha + "_" + p), {fecha, premio: p, uid: usuario.uid});
      lote.set(mia, {fecha, premio: p, tel9: t, uid: usuario.uid, nombre: String(nombre || "").slice(0, 60), t: Date.now()});
      try { await lote.commit(); return {premio: p}; }
      catch(e){
        console.warn("Nube: adviento", e.code || e);
        if (e.code !== "permission-denied") return null;
        r = await yaMio(); if (r) return r;           // lo abrió a la vez desde otro móvil
      }
    }
    return null;
  }
  // La clienta acaba de poner (o cambiar) su teléfono: empezar a escuchar sus datos
  function telefonoCambiado(){ if (modo === "clienta" && tel9(perfil.tel) !== telActivo) conectarClienta(); }

  function iniciar(m){
    if (!activa) return Promise.resolve(false);
    modo = null;
    if (!firebase.apps.length) firebase.initializeApp(CONFIG);
    db = firebase.firestore(); auth = firebase.auth();
    // Antes de la nube, lo de este móvil se guarda aparte por si hay que subirlo
    if (m === "clienta" && store.get("citas_locales", null) === null) store.set("citas_locales", store.get("citas", []));
    if (m === "rocio") COLS.forEach(c => { if (store.get(c + "_antes_nube", null) === null) store.set(c + "_antes_nube", store.get(c, [])); });
    return new Promise(resolve => {
      auth.onAuthStateChanged(u => {
        usuario = u;
        if (m === "clienta"){
          if (!u){ auth.signInAnonymously().catch(e => { console.warn("Nube:", e.code); resolve(false); }); return; }
          modo = "clienta"; conectarClienta(); resolve(true);
        } else {
          const ok = u && u.email === ROCIO;
          modo = ok ? "rocio" : null;
          if (ok) conectarRocio(); else { quitar.forEach(f => f()); quitar = []; }
          resolve(ok); if (typeof alCambiarSesion === "function") alCambiarSesion(ok);
        }
      });
    });
  }
  async function entrarRocio(clave){ await auth.signInWithEmailAndPassword(ROCIO, clave); }
  async function salir(){ if (auth) await auth.signOut(); }
  // Datos de este móvil que aún no están en la nube (para que Rocío los suba una vez)
  function pendientesLocales(){
    const res = {};
    COLS.forEach(c => { const l = (store.get(c + "_antes_nube", null) || []).filter(x => !remoto[c][idDe(c, x)]); if (l.length) res[c] = l; });
    return res;
  }
  function subirLocales(){
    const p = pendientesLocales();
    Object.entries(p).forEach(([c, l]) => { set(c, [...get(c), ...l]); subir(c); });
    COLS.forEach(c => store.set(c + "_antes_nube", []));
  }
  // Solo Rocío: teléfonos (últimas 9 cifras) de las clientas que tienen la app (perfiles)
  async function telefonosConApp(){
    if (modo !== "rocio") return null;
    const s = await db.collection("perfiles").get();
    return new Set(s.docs.map(d => d.data().tel9).filter(Boolean));
  }
  return {activa, iniciar, subir, telefonoCambiado, guardarAjustes, entrarRocio, salir, pendientesLocales, subirLocales, telefonosConApp, abrirAdviento, ROCIO,
    get modo(){ return modo; }, get conectada(){ return !!modo; }};
})();
