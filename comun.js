/* Datos y funciones compartidas por la app de clientas (index.html) y la Agenda (agenda.html) */

/* ============ CONFIGURACIÓN DEL SALÓN (edítala a tu gusto) ============ */
const SALON = {
  nombre: "La Ratita Presumida",
  direccion: "C/ Villa Ángeles 7, Alfacar (Granada) 18170",
  esteticista: "Rocío",
  // Ficha de Google Maps (de aquí salen el horario, la ubicación y las reseñas)
  maps: "https://www.google.com/maps/place/La+Ratita+Presumida/@37.2406863,-3.5658957,17z/data=!4m6!3m5!1s0xd71fbb399771da1:0x84618beea57569c9!8m2!3d37.2406863!4d-3.5658957!16s%2Fg%2F11smysr_z9",
  valoracion: {nota: 4.9, resenas: 16},   // ⚠ cópialo de Google de vez en cuando (no se actualiza solo)
  telefono: "34666145915",       // WhatsApp con código de país (España = 34), sin + ni espacios
  telefonoVisible: "666 145 915",
  instagram: "laratitapresumidaestetica",
  bizum: "666 145 915",          // número al que las clientas hacen Bizum para pagar las promociones
  // 0=domingo ... 6=sábado. null = cerrado. Cada día puede tener varios tramos (mañana y tarde).
  // Horario según la ficha de Google Maps (noviembre 2026)
  horario: {
    0: null,                                  // domingo: cerrado
    1: [["09:30","13:30"], ["16:00","20:00"]],
    2: [["09:30","13:30"], ["16:00","20:00"]],
    3: [["09:30","13:30"], ["16:00","20:00"]],
    4: [["09:30","13:30"], ["16:00","20:00"]],
    5: [["09:30","13:30"], ["16:00","20:00"]],
    6: null,                                  // sábado: cerrado
  },
  intervalo: 15,                 // minutos entre horarios disponibles
  diasAdelante: 365,             // cuántos días se pueden reservar por adelantado (1 año)
  maxPersonas: 2,   // como mucho 2 personas a la vez en el salón (sumando cabina y solárium)
  reservarHasta: "2027-12-31",   // las clientas pueden reservar al menos hasta este día (todo 2027)
  // Días cerrados para las clientas (Rocío sí puede dar cita desde su agenda).
  // Todos los años: Nochebuena, Navidad, Nochevieja y Año Nuevo.
  cierresAnuales: {"12-24": "Nochebuena", "12-25": "Navidad", "12-31": "Nochevieja", "01-01": "Año Nuevo"},
  // Festivos nacionales, de Andalucía y locales de Alfacar (BOJA). ⚠ Añade los de 2028 cuando salgan (oct. 2027).
  festivos: {
    "2026-12-07": "Día de la Constitución (lunes)", "2026-12-08": "Inmaculada Concepción",
    "2027-01-06": "Reyes", "2027-01-20": "Fiesta local de Alfacar", "2027-03-01": "Día de Andalucía (lunes)",
    "2027-03-25": "Jueves Santo", "2027-03-26": "Viernes Santo", "2027-05-01": "Fiesta del Trabajo",
    "2027-05-27": "Fiesta local de Alfacar", "2027-08-16": "La Asunción (lunes)", "2027-10-12": "Fiesta Nacional",
    "2027-11-01": "Todos los Santos", "2027-12-06": "Día de la Constitución", "2027-12-08": "Inmaculada Concepción"
  }
};
// Nombre del festivo/cierre de una fecha "AAAA-MM-DD" (o null si es un día normal)
const festivo = k => SALON.festivos[k] || SALON.cierresAnuales[k.slice(5)] || null;
// Diciembre y enero: al pedir cita se avisa de que hay que hacer el Bizum al momento para asegurarla
const bizumTemporada = () => [12, 1].includes(new Date().getMonth() + 1);
// En la agenda de Rocío los festivos se pueden reservar igualmente (agenda.html lo pone a true)
let reservarFestivos = false;
// Zonas del láser: la clienta elige cuál al pedir cita y a Rocío le llega en la cita
const ZONAS_LASER = {
  pequena: ["Axilas", "Ingles", "Línea alba", "Labio superior", "Barbilla", "Patillas", "Dedos", "Perfilado de barba"],
  mediana: ["Facial", "Medio brazo", "Medias piernas", "Hombros", "Glúteos", "Ingles completas"],
  grande:  ["Brazos completos", "Piernas completas", "Pecho", "Espalda"],
};
// precio: null = "Consultar".  dur = minutos que se reservan en la agenda.  desc = texto pequeño bajo el nombre (opcional)
// zonas: grupos de zonas a elegir al reservar [{tit, ops}] (una zona de cada grupo)
const SERVICIOS = [
  // Depilación láser
  {id:"laser-p", cat:"Depilación láser", ico:"laser-pequena", nom:"Láser SHR · zona pequeña", dur:10, precio:15,
    desc:"Axilas, ingles, línea alba, labio superior, barbilla, patillas, dedos o perfilado de barba",
    zonas:[{tit:"¿Qué zona pequeña?", ops:ZONAS_LASER.pequena}]},
  {id:"laser-m", cat:"Depilación láser", ico:"laser-mediana", nom:"Láser SHR · zona mediana", dur:15, precio:35,
    desc:"Facial, medio brazo, medias piernas, hombros, glúteos o ingles completas",
    zonas:[{tit:"¿Qué zona mediana?", ops:ZONAS_LASER.mediana}]},
  {id:"laser-g", cat:"Depilación láser", ico:"laser-grande",  nom:"Láser SHR · zona grande",  dur:45, precio:50, durTxt:"30–45 min",
    desc:"Brazos completos, piernas completas, pecho o espalda",
    zonas:[{tit:"¿Qué zona grande?", ops:ZONAS_LASER.grande}]},
  {id:"bono-3",  cat:"Depilación láser", ico:"bono", nom:"Bono tres zonas",    dur:60, precio:70, desc:"1 zona grande, 1 mediana y 1 pequeña",
    zonas:[{tit:"Zona grande", ops:ZONAS_LASER.grande}, {tit:"Zona mediana", ops:ZONAS_LASER.mediana}, {tit:"Zona pequeña", ops:ZONAS_LASER.pequena}]},
  {id:"bono-ce", cat:"Depilación láser", ico:"bono", nom:"Bono cuerpo entero", dur:45, precio:90},
  // Depilación con cera
  {id:"cera-cejas",  cat:"Depilación con cera", ico:"cera-cejas",    nom:"Cejas con cera",          dur:15, precio:4},
  {id:"cera-labio",  cat:"Depilación con cera", ico:"cera-labio",    nom:"Labio superior con cera", dur:5,  precio:3},
  {id:"cera-facial", cat:"Depilación con cera", ico:"cera-facial",   nom:"Facial con cera",         dur:15, precio:5},
  {id:"cera-axilas", cat:"Depilación con cera", ico:"cera-axilas",   nom:"Axilas con cera",         dur:15, precio:10},
  {id:"cera-brazos", cat:"Depilación con cera", ico:"cera-brazos",   nom:"Brazos con cera",         dur:15, precio:10},
  {id:"cera-ingles", cat:"Depilación con cera", ico:"cera-ingles",   nom:"Ingles con cera",         dur:15, precio:15},
  {id:"cera-piernas",cat:"Depilación con cera", ico:"cera-piernas",  nom:"Piernas con cera",        dur:30, precio:30},
  // Corporal
  // sesiones: es un bono. Rocío cambia el precio y el nº de sesiones desde la Agenda (Próximas → Bono anticelulítico)
  {id:"celu",    cat:"Corporal", ico:"corporal", nom:"Anticelulitis y reafirmante · bono 8 sesiones", base:"Anticelulitis y reafirmante", dur:60, precio:150, sesiones:8, sinBono:true, personasMax:2, capacidad:2},
  // Facial
  {id:"fac-exo",  cat:"Facial", ico:"facial", nom:"Exosomas",                        dur:60, precio:38},
  {id:"fac-rf",   cat:"Facial", ico:"facial", nom:"Radiofrecuencia facial",          dur:45, precio:38},
  {id:"fac-limp", cat:"Facial", ico:"facial", nom:"Limpieza facial",                 dur:90, precio:38},
  {id:"fac-hial", cat:"Facial", ico:"facial", nom:"Tratamiento con ácido hialurónico", dur:60, precio:45},
  {id:"fac-vit",  cat:"Facial", ico:"facial", nom:"Tratamiento multivitaminas",      dur:60, precio:38},
  {id:"fac-col",  cat:"Facial", ico:"facial", nom:"Tratamiento de colágeno",         dur:60, precio:38},
  {id:"fac-pen",  cat:"Facial", ico:"facial", nom:"Hyaluron pen",                    dur:30, precio:90},
  {id:"fac-hid",  cat:"Facial", ico:"facial", nom:"Tratamiento de hidratación",      dur:60, precio:38},
  // Pestañas
  {id:"pest-pp",  cat:"Pestañas", ico:"pestanas", nom:"Extensión de pestañas pelo a pelo", dur:90, precio:38},
  {id:"pest-vol", cat:"Pestañas", ico:"pestanas", nom:"Extensión de pestañas de volumen",  dur:90, precio:38},
  // Manicura
  {id:"mani-semi", cat:"Manicura", ico:"manicura", nom:"Esmaltado semipermanente", dur:45, precio:18},
  {id:"mani-niv",  cat:"Manicura", ico:"manicura", nom:"Esmaltado con nivelación", dur:60, precio:25},
  // Pedicura
  {id:"ped-comp",  cat:"Pedicura", ico:"manicura", nom:"Pedicura completa", dur:45, precio:25},
  {id:"ped-spa",   cat:"Pedicura", ico:"manicura", nom:"Pedicura spa",      dur:45, precio:25},
  // Solárium
  // aparte: máquina propia → no ocupa la cabina de los demás tratamientos, solo choca con otras sesiones de solárium
  {id:"solar",   cat:"Solárium", ico:"solarium", nom:"Sesión de solárium", dur:15, precio:6, aparte:"solarium"},
];
const nota = {};   // texto opcional por categoría que sale encima de la lista al reservar

// Información de cada tratamiento y preparación previa (se ve antes de pedir la cita).
// info: qué es y para qué sirve · repite: cada cuánto / cuánto dura · prep: lo que hay que hacer antes (vacío = nada especial)
const PREP = {
  laser: ["Rasura la zona 24–48 h antes (con cuchilla, nunca con cera, pinzas ni crema depilatoria desde 4 semanas antes).",
          "No tomes el sol, rayos UVA ni autobronceador las 2 semanas anteriores.",
          "Ven con la piel limpia, sin cremas, desodorante ni maquillaje en la zona.",
          "Avísame si tomas medicación (sobre todo antibióticos o fotosensibilizantes) o hay embarazo."],
  cera:  ["El vello tiene que medir al menos 0,5 cm (unas 2–3 semanas sin depilar).",
          "No te exfolies ni te pongas crema en la zona el mismo día."],
  ceraCara: "Si usas retinoides o ácidos en la cara, avísame antes: la piel puede estar más sensible.",
  facial:["Si puedes, ven sin maquillaje.",
          "Avísame si usas retinoides, ácidos o tratamientos con receta, o si has tomado mucho sol estos días.",
          "Cuéntame si tienes alergias, embarazo o lactancia."],
  pest:  ["Ven sin máscara de pestañas ni maquillaje en los ojos.",
          "No te pongas aceites ni desmaquillante graso en la zona ese día.",
          "Si llevas lentillas, trae la funda: es mejor quitárselas durante la sesión."],
  mani:  ["Si llevas esmalte semipermanente de otro sitio, avísame en las notas para reservar tiempo de retirada.",
          "No cortes ni empujes las cutículas los días antes: de eso me encargo yo."],
  pedi:  ["Si llevas esmalte semipermanente en los pies, avísame en las notas para reservar tiempo de retirada.",
          "Ven con calzado abierto o cómodo para no estropear el esmaltado al salir."],
  solar: ["Ven con la piel limpia, sin cremas, perfume ni maquillaje.",
          "Te doy gafas protectoras: úsalas siempre durante la sesión.",
          "Solo para mayores de 18 años. Avísame si tomas medicación fotosensibilizante."],
};
const INFO_SERV = {
  "laser-p": {info:"Depilación con láser SHR: elimina el vello de forma progresiva y duradera, de manera suave y casi indolora.", repite:"Una sesión cada 4–6 semanas. Lo normal son 6–8 sesiones.", prep:PREP.laser},
  "laser-m": {info:"Depilación con láser SHR: elimina el vello de forma progresiva y duradera, de manera suave y casi indolora.", repite:"Una sesión cada 4–6 semanas. Lo normal son 6–8 sesiones.", prep:PREP.laser},
  "laser-g": {info:"Depilación con láser SHR: elimina el vello de forma progresiva y duradera, de manera suave y casi indolora.", repite:"Una sesión cada 6–8 semanas. Lo normal son 6–8 sesiones.", prep:PREP.laser},
  "bono-3":  {info:"Tres zonas de láser SHR en una misma sesión (una grande, una mediana y una pequeña) a mejor precio.", repite:"Una sesión cada 4–8 semanas, según la zona.", prep:PREP.laser},
  "bono-ce": {info:"Láser SHR en todo el cuerpo en una sola sesión. La forma más cómoda de olvidarte del vello.", repite:"Una sesión cada 6–8 semanas.", prep:PREP.laser},
  "cera-cejas":  {info:"Diseño y depilación de cejas con cera para dar forma a la mirada.", repite:"Cada 3–4 semanas.", prep:[...PREP.cera, PREP.ceraCara]},
  "cera-labio":  {info:"Depilación del labio superior con cera, rápida y de raíz.", repite:"Cada 3–4 semanas.", prep:[...PREP.cera, PREP.ceraCara]},
  "cera-facial": {info:"Depilación con cera de todo el rostro: labio, barbilla, patillas y mejillas.", repite:"Cada 3–4 semanas.", prep:[...PREP.cera, PREP.ceraCara]},
  "cera-axilas": {info:"Depilación de axilas con cera: el vello sale de raíz y vuelve más fino.", repite:"Cada 3–4 semanas.", prep:PREP.cera},
  "cera-brazos": {info:"Depilación de brazos completos con cera.", repite:"Cada 3–4 semanas.", prep:PREP.cera},
  "cera-ingles": {info:"Depilación de ingles con cera.", repite:"Cada 3–4 semanas.", prep:PREP.cera},
  "cera-piernas":{info:"Depilación de piernas completas con cera.", repite:"Cada 3–4 semanas.", prep:PREP.cera},
  "celu": {info:"Tratamiento corporal que combina técnicas para reducir la celulitis, mejorar la firmeza y activar la circulación.", repite:"Bono de 8 sesiones, mejor 1–2 por semana para notar el resultado.",
           prep:["Bebe bastante agua los días antes y después de cada sesión.", "Ven con ropa cómoda y sin cremas corporales en la zona.", "Avísame si hay embarazo, problemas de circulación, marcapasos o alguna enfermedad."]},
  "fac-exo":  {info:"Tratamiento regenerador con exosomas: estimula la renovación de la piel y mejora la textura, las manchas y la luminosidad.", repite:"Ideal en tanda de 3–4 sesiones, una cada 2–4 semanas.", prep:PREP.facial},
  "fac-rf":   {info:"Radiofrecuencia facial: calor suave que estimula el colágeno para reafirmar y tensar la piel.", repite:"Mejor en tanda de 6–8 sesiones, una por semana.", prep:[...PREP.facial, "Avísame si llevas marcapasos, prótesis metálicas en la cara o hilos tensores."]},
  "fac-limp": {info:"Limpieza facial profunda: elimina impurezas y puntos negros, y deja la piel limpia, hidratada y luminosa.", repite:"Una vez al mes.", prep:PREP.facial},
  "fac-hial": {info:"Tratamiento con ácido hialurónico que hidrata en profundidad, rellena líneas finas y da jugosidad a la piel.", repite:"Cada 3–4 semanas para mantener el efecto.", prep:PREP.facial},
  "fac-vit":  {info:"Cóctel de vitaminas que aporta energía y luz a la piel apagada o cansada.", repite:"Cada 3–4 semanas, o antes de un evento.", prep:PREP.facial},
  "fac-col":  {info:"Tratamiento con colágeno para mejorar la firmeza y la elasticidad de la piel.", repite:"Cada 3–4 semanas.", prep:PREP.facial},
  "fac-pen":  {info:"Aplicación de ácido hialurónico sin agujas con Hyaluron pen, para dar volumen e hidratación (por ejemplo, en labios).", repite:"El efecto dura varios meses. Se puede retocar a las 3–4 semanas.",
               prep:["Si tienes tendencia al herpes labial, avísame: puede ser necesario tomar medicación preventiva.", "No tomes aspirina ni antiinflamatorios las 48 h anteriores, si tu médico lo permite.", "No es apto durante el embarazo o la lactancia.", "Ven sin maquillaje ni pintalabios."]},
  "fac-hid":  {info:"Hidratación intensiva para pieles secas, tirantes o deshidratadas.", repite:"Cada 3–4 semanas.", prep:PREP.facial},
  "pest-pp":  {info:"Extensión de pestañas pelo a pelo: una extensión en cada pestaña natural, para un efecto natural y con más longitud.", repite:"Relleno cada 2–3 semanas.", prep:PREP.pest},
  "pest-vol": {info:"Extensión de pestañas de volumen: varias extensiones finas en cada pestaña, para una mirada más intensa.", repite:"Relleno cada 2–3 semanas.", prep:PREP.pest},
  "mani-semi":{info:"Esmaltado semipermanente: color con brillo que dura sin desconcharse.", repite:"Dura unas 2–3 semanas.", prep:PREP.mani},
  "mani-niv": {info:"Esmaltado con nivelación: una capa que refuerza y alisa la uña antes del color. Ideal para uñas finas o que se rompen.", repite:"Dura unas 3 semanas.", prep:PREP.mani},
  "ped-comp": {info:"Pedicura completa: corte y limado de uñas, cuidado de cutículas, eliminación de durezas e hidratación de los pies.", repite:"Cada 4–6 semanas.", prep:PREP.pedi},
  "ped-spa":  {info:"Pedicura spa: baño relajante de pies, exfoliación, mascarilla y masaje, además del cuidado de las uñas.", repite:"Cada 4–6 semanas, o cuando te apetezca mimarte.", prep:PREP.pedi},
  "solar":    {info:"Sesión de bronceado en solárium para un tono dorado uniforme.", repite:"Deja al menos 48 h entre sesiones.", prep:PREP.solar},
};
const infoServ = id => INFO_SERV[id] || null;

// Últimos vídeos de Instagram (el más nuevo primero). Para cambiarlos, pega aquí el código de cada reel:
// instagram.com/reel/<CÓDIGO>/
const INSTAGRAM_VIDEOS = ["DgNimPaoJXQ", "DgKshBmS2hq", "DgGMJvaytzv"];   // de reserva, si el feed no responde
// Feed automático de Behold.so (pega aquí la URL del "JSON feed"). Si está vacío se usan los de arriba.
const INSTAGRAM_FEED = "";
// Devuelve los códigos de los 3 últimos vídeos (del feed si hay; si no, la lista fija)
let videosIG = (() => { try { return JSON.parse(localStorage.getItem("ratita_videos_ig")) || INSTAGRAM_VIDEOS; } catch(e){ return INSTAGRAM_VIDEOS; } })();
async function cargarVideosIG(){
  if (!INSTAGRAM_FEED) return videosIG;
  try {
    const r = await fetch(INSTAGRAM_FEED, {cache:"no-cache"}); const d = await r.json();
    const posts = Array.isArray(d) ? d : (d.posts || []);
    const cods = posts.filter(p => p.mediaType === "VIDEO" || p.isReel || /\/reel\//.test(p.permalink || ""))
      .map(p => (String(p.permalink || "").match(/\/(?:reel|p)\/([\w-]+)/) || [])[1]).filter(Boolean).slice(0, 3);
    if (cods.length){ const cambia = cods.join() !== videosIG.join(); videosIG = cods; store.set("videos_ig", cods); if (cambia && typeof render === "function") render(); }
  } catch(e){}
  return videosIG;
}

/* PRODUCTOS que se venden en el salón (solo expositor: no se compran desde la app). Precios = PVP a cliente final (IVA incl.).
   cat: apartado de la Tienda · forma: dibujo que sale si no hay foto (tarro, serum, bote, tubo, gotero, pack, labial)
   fotos: rutas dentro de img-productos (opcional) · variantes: [[tamaño, precio], ...] cuando hay varios tamaños */
// Fotos oficiales de cada producto (img-productos). Clave: "marca|nombre".
const FOTOS_PROD = {
  "Rosee|Crema facial Eternel": ["r-crema-eternel.jpg"],
  "Rosee|Sérum facial Eternel": ["r-serum-eternel.jpg"],
  "Rosee|Crema facial Lig": ["r-crema-lig.jpg"],
  "Rosee|Sérum facial Lig": ["r-serum-lig.jpg"],
  "Rosee|Crema facial Renaissance": ["r-crema-renaissance.jpg"],
  "Rosee|Sérum facial Renaissance": ["r-serum-renaissance.jpg"],
  "Rosee|Crema facial Exosomas": ["r-crema-exosomas.jpg"],
  "Rosee|Sérum facial Exosomas": ["r-serum-exosomas.jpg"],
  "Rosee|Contorno bolsas, ojeras y botox": ["r-contorno.jpg"],
  "Rosee|Concentrado ácido hialurónico": ["r-conc-ah.jpg"],
  "Rosee|Concentrado Argireline + nanocelulosa": ["r-conc-argireline.jpg"],
  "Rosee|Concentrado bioplacenta": ["r-conc-bioplacenta.jpg"],
  "Rosee|Concentrado multivitaminas": ["r-conc-multivit.jpg"],
  "Rosee|Concentrado bakuchiol": ["r-conc-bakuchiol.jpg"],
  "Rosee|Concentrado despigmentante": ["r-conc-despig.jpg"],
  "Rosee|Concentrado alfahidroxiácidos": ["r-conc-aha.jpg"],
  "Rosee|Concentrado colágeno y elastina": ["r-conc-colageno.jpg"],
  "Rosee|Concentrado ácido azelaico": ["r-conc-azelaico.jpg"],
  "Rosee|Crema facial protección SPF 75": ["r-solar-75.jpg"],
  "Rosee|CC Cream SPF 95": ["r-cc-cream.jpg"],
  "Rosee|Crema solar corporal reafirmante": ["r-solar-corp-30.jpg", "r-solar-corp-50.jpg"],
  "Rosee|Mousse limpiador": ["r-mousse.jpg"],
  "Rosee|Leche limpiadora": ["r-leche.jpg"],
  "Rosee|Agua micelar": ["r-micelar.jpg"],
  "Rosee|Tónico": ["r-tonico.jpg"],
  "Rosee|Limpiador Multicleanser": ["r-multicleanser.jpg"],
  "Rosee|Gel limpiador": ["r-gel-limpiador.jpg"],
  "Rosee|Mascarilla crecimiento epidérmico": ["r-masc-crecimiento.jpg"],
  "Rosee|Mascarilla de arcilla Sophistique": ["r-arcilla-sophistique.jpg"],
  "Rosee|Crema anticelulítica reafirmante": ["r-cellulift.jpg"],
  "Rosee|Gel aloe + rosa mosqueta": ["r-aloe.jpg"],
  "Rosee|Crema reafirmante cuello y escote": ["r-lift-renew-50.jpg", "r-lift-renew-100.jpg"],
  "Ebella|Leche limpiadora aloe vera y rosa mosqueta": ["e-leche.jpg"],
  "Ebella|Loción oxigenante forte": ["e-locion-oxigenante.jpg"],
  "Ebella|Sérum ácido hialurónico": ["e-serum-ah.jpg"],
  "Ebella|Sérum colágeno marino": ["e-serum-colageno.jpg"],
  "Ebella|Sérum elastina": ["e-serum-elastina.jpg"],
  "Ebella|Sérum colágeno + elastina": ["e-serum-col-ela.jpg"],
  "Ebella|Sérum antiedad Argireline": ["e-serum-antiedad.jpg"],
  "Ebella|Sérum retinol 0,3 % + ácido hialurónico": ["e-serum-retinol.jpg"],
  "Ebella|Sérum hidroregenerador intensivo": ["e-serum-hidroreg.jpg"],
  "Ebella|Crema antiedad intensiva": ["e-crema-antiedad.jpg"],
  "Ebella|Crema hidronutritiva vinoterapia": ["e-crema-vinoterapia.jpg"],
  "Ebella|Crema Sensitive Comfort Cica": ["e-crema-cica.jpg"],
  "Ebella|Crema especial cuello y escote": ["e-crema-cuello.jpg"],
  "Ebella|Crema vitamina C + ácido hialurónico": ["e-crema-vitc.jpg"],
  "Ebella|Crema retinol 0,3 % + ácido hialurónico": ["e-crema-retinol.jpg"],
  "Ebella|Pantalla protección FPS 50+": ["e-solar-30.jpg"],
  "Ebella|Pantalla protección con color FPS 50+": ["e-solar-color.jpg"],
  "Ebella|Contorno de ojos reparador": ["e-contorno-reparador.jpg"],
  "Ebella|Contorno antiedad intensivo": ["e-contorno-antiedad.jpg"],
  "Ebella|Mascarilla descongestiva": ["e-masc-descongestiva.jpg"],
  "Ebella|Mascarilla de vitamina C": ["e-masc-vitc.jpg"],
  "Ebella|Peeling de vinoterapia": ["e-peeling-vino.jpg"],
  "Ebella|Aceite de rosa mosqueta": ["e-aceite-rosa.jpg"],
  "Ebella|Aceite de ricino": ["e-aceite-ricino.jpg"],
  "Ebella|Aceite de ámbar": ["e-aceite-ambar.jpg"],
  "Ebella|Aceites esenciales puros": ["e-esencial-lavanda.jpg", "e-esencial-naranja.jpg", "e-esencial-te.jpg"],
  "Ebella|Sérum hidroproteína regenerador": ["e-corp-hidroproteina.jpg"],
  "Ebella|Crema anticelulítica térmica": ["e-corp-termica.jpg"],
  "Ebella|Crema anticelulítica liporeductora": ["e-corp-liporeductora.jpg"],
  "Ebella|Crema reafirmante corporal antiestrías": ["e-corp-reafirmante.jpg"],
  "Ebella|Crema exfoliante corporal vinoterapia": ["e-corp-exfoliante.jpg"],
  "Ebella|Pack Edad de Oro": ["e-pack-edad-oro.jpg"],
};
// Packs: se enseñan las fotos de los productos que incluyen
Object.assign(FOTOS_PROD, {
  "Rosee|Pack rutina Lig": ["r-crema-lig.jpg", "r-serum-lig.jpg"],
  "Rosee|Pack rutina Eternel": ["r-crema-eternel.jpg", "r-serum-eternel.jpg"],
  "Rosee|Pack rutina Renaissance": ["r-crema-renaissance.jpg", "r-serum-renaissance.jpg"],
  "Rosee|Pack rutina Sophistique": ["sophistique-2.jpg", "sophistique-1.jpg"],
  "Ebella|Pack Antiage Botxlike": ["e-crema-antiedad.jpg", "e-serum-antiedad.jpg"],
  "Ebella|Pack Vitamin C": ["e-crema-vitc.jpg", "e-serum-vitc.jpg"],
  "Ebella|Pack Retinol": ["e-crema-retinol.jpg", "e-serum-retinol.jpg"],
  "Ebella|Pack Factor de Crecimiento": ["e-crema-factor.jpg", "e-serum-factor.jpg"],
});
const CATS_PROD = ["Limpieza y tónicos", "Sérums y concentrados", "Cremas faciales", "Contorno de ojos y labios", "Protección solar",
  "Mascarillas y exfoliantes", "Corporal", "Aceites", "Packs y rutinas"];
const LINEAS_ROSEE = {
  Eternel: "Línea reafirmante intensiva: devuelve firmeza y densidad a las pieles maduras o con flacidez.",
  Lig: "Línea oxigenante: aporta luz y frescor a las pieles apagadas, cansadas o expuestas a la contaminación.",
  Sophistique: "Línea antiarrugas efecto botox: suaviza las líneas de expresión y alisa la piel.",
  Renaissance: "Línea aclarante con vitamina C: unifica el tono, ilumina y ayuda a atenuar manchas.",
  Exosomas: "Línea anti-aging con exosomas: estimula la renovación de la piel para un aspecto más joven y descansado.",
};
const mkProd = (marca, cat, forma, nom, tam, precio, texto, extra = {}) => ({marca, cat, forma, nom, tipo: tam, precio, texto, ...extra});
const PRODUCTOS = [
  /* ===== ROSEE (skincare biotechnology) ===== */
  // Líneas faciales: crema 50 ml + sérum 30 ml
  ...["Eternel", "Lig", "Renaissance", "Exosomas"].flatMap(l => {
    const pr = {Eternel:[27.90, 28.90], Lig:[26.90, 27.90], Renaissance:[26.90, 28.90], Exosomas:[30.90, 30.90]}[l];
    return [
      mkProd("Rosee", "Cremas faciales", "tarro", `Crema facial ${l}`, "50 ml", pr[0], `${LINEAS_ROSEE[l]} Crema de uso diario.`, {linea:l, uso:"Mañana y noche, sobre la piel limpia y después del sérum."}),
      mkProd("Rosee", "Sérums y concentrados", "serum", `Sérum facial ${l}`, "30 ml", pr[1], `${LINEAS_ROSEE[l]} Sérum concentrado que potencia el efecto de la crema.`, {linea:l, uso:"Unas gotas en rostro y cuello, antes de la crema."}),
    ];
  }),
  mkProd("Rosee", "Sérums y concentrados", "serum", "Global Serum Sophistique", "30 ml", 30.90, `${LINEAS_ROSEE.Sophistique} Sérum concentrado que potencia el efecto de la crema.`,
    {linea:"Sophistique", fotos:["sophistique-1.jpg", "sophistique-2.jpg"], uso:"Unas gotas en rostro y cuello, mañana y noche, antes de la crema."}),
  mkProd("Rosee", "Cremas faciales", "tarro", "Pro-Botox Cream Sophistique", "50 ml", 30.90, `${LINEAS_ROSEE.Sophistique} Combina muy bien con el Global Serum.`,
    {linea:"Sophistique", fotos:["sophistique-2.jpg", "sophistique-1.jpg"], uso:"Después del sérum, en rostro y cuello, mañana y noche."}),
  mkProd("Rosee", "Contorno de ojos y labios", "tubo", "Contorno bolsas, ojeras y botox", "30 ml", 31.00, "Contorno de ojos que descongestiona las bolsas, aclara las ojeras y suaviza las patas de gallo.", {uso:"Con toques suaves del dedo anular, mañana y noche."}),
  // Concentrados faciales 30 ml
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado ácido hialurónico", "30 ml", 21.90, "Hidratación intensa: rellena la piel de agua y suaviza las líneas finas."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado Argireline + nanocelulosa", "30 ml", 23.90, "Efecto tensor tipo botox para relajar las arrugas de expresión."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado bioplacenta", "30 ml", 23.90, "Regenerador y nutritivo: revitaliza las pieles cansadas o desvitalizadas."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado multivitaminas", "30 ml", 20.90, "Cóctel de vitaminas que da energía y luminosidad a la piel apagada."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado bakuchiol", "30 ml", 20.90, "Alternativa vegetal al retinol: renueva y alisa la piel, apta para pieles sensibles."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado despigmentante", "30 ml", 21.00, "Ayuda a atenuar manchas y a unificar el tono de la piel."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado alfahidroxiácidos", "30 ml", 22.00, "Exfoliación suave diaria que afina la textura y da luminosidad. Usar con protector solar."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado colágeno y elastina", "30 ml", 18.90, "Mejora la firmeza y la elasticidad de la piel."),
  mkProd("Rosee", "Sérums y concentrados", "gotero", "Concentrado ácido azelaico", "30 ml", 18.00, "Para pieles con granitos, rojeces o manchas: equilibra y calma."),
  // Protección solar
  mkProd("Rosee", "Protección solar", "tubo", "Crema facial protección SPF 75", "50 ml", 19.00, "Protección solar muy alta para el rostro, de uso diario todo el año."),
  mkProd("Rosee", "Protección solar", "tubo", "CC Cream SPF 95", "50 ml", 19.00, "Protección solar con color que unifica el tono y disimula imperfecciones."),
  mkProd("Rosee", "Protección solar", "bote", "Crema solar corporal reafirmante", "250 ml", 33.00, "Protege del sol mientras reafirma la piel del cuerpo.", {variantes:[["SPF 30+ · 250 ml", 33.00], ["SPF 50+ · 250 ml", 39.00]]}),
  // Limpiadores faciales
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Mousse limpiador", "150 ml", 14.00, "Espuma ligera que limpia sin resecar. Ideal para el día a día."),
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Bifásico de ojos", "100 ml", 14.00, "Desmaquillante bifásico que elimina incluso el maquillaje resistente al agua."),
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Leche limpiadora", "250 ml", 12.00, "Limpieza suave y nutritiva, perfecta para pieles secas o sensibles."),
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Agua micelar", "250 ml", 8.00, "Limpia, desmaquilla y refresca en un solo paso, sin aclarado."),
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Tónico", "250 ml", 12.00, "Completa la limpieza, equilibra el pH y prepara la piel para el sérum."),
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Limpiador Multicleanser", "250 ml", 16.00, "Limpiador todo en uno para rostro y ojos.", {variantes:[["100 ml", 12.00], ["250 ml", 16.00]]}),
  mkProd("Rosee", "Limpieza y tónicos", "bote", "Gel limpiador", "250 ml", 14.00, "Gel que limpia en profundidad, ideal para pieles mixtas o grasas."),
  // Mascarillas
  mkProd("Rosee", "Mascarillas y exfoliantes", "tarro", "Mascarilla crecimiento epidérmico", "100 ml", 10.00, "Mascarilla regeneradora que ayuda a reparar y renovar la piel."),
  ...["Eternel", "Lig", "Sophistique", "Renaissance"].map(l => mkProd("Rosee", "Mascarillas y exfoliantes", "tarro", `Mascarilla de arcilla ${l}`, "200 ml", 18.00,
    `Mascarilla de arcilla que purifica y potencia los activos de la línea ${l}. ${LINEAS_ROSEE[l]}`, {linea:l, uso:"1–2 veces por semana: capa fina, dejar 10–15 min y retirar con agua tibia."})),
  // Corporal
  mkProd("Rosee", "Corporal", "bote", "Crema anticelulítica reafirmante", "250 ml", 25.00, "Ayuda a reducir la piel de naranja y a reafirmar.", {variantes:[["250 ml", 25.00], ["500 ml", 50.00]], uso:"Con masaje ascendente, 1–2 veces al día en las zonas a tratar."}),
  mkProd("Rosee", "Corporal", "bote", "Gel aloe + rosa mosqueta", "200 ml", 10.00, "Hidrata, calma y regenera. Ideal después de la depilación o del sol.", {variantes:[["200 ml", 10.00], ["500 ml", 16.00]]}),
  mkProd("Rosee", "Corporal", "bote", "Body aloe + rosa mosqueta", "500 ml", 16.00, "Loción corporal hidratante y regeneradora de absorción rápida."),
  mkProd("Rosee", "Corporal", "bote", "Sun Repair", "200 ml", 10.00, "Aftersun que calma, refresca e hidrata la piel después del sol."),
  mkProd("Rosee", "Corporal", "tarro", "Crema reafirmante cuello y escote", "50 ml", 25.90, "Reafirma y alisa la piel fina del cuello y el escote.", {variantes:[["50 ml", 25.90], ["100 ml", 46.00]]}),
  mkProd("Rosee", "Corporal", "tubo", "Crema Cannabilax", "100 ml", 10.90, "Crema de masaje para el alivio y el bienestar de músculos y articulaciones.",
    {variantes:[["Natural", 10.90], ["Efecto frío", 11.90], ["Efecto calor", 11.90]]}),
  // Packs de línea
  ...["Lig", "Eternel", "Sophistique", "Renaissance"].map(l => mkProd("Rosee", "Packs y rutinas", "pack", `Pack rutina ${l}`, "Pack", 49.90,
    `Rutina completa de la línea ${l} a mejor precio. ${LINEAS_ROSEE[l]}`, {linea:l, variantes:[["3 productos: crema, sérum y limpiador", 49.90], ["4 productos: + contorno de ojos", 59.90]]})),

  /* ===== JE COSMETIC y EBELLA NATURAL COSMETICS ===== */
  // Limpiadores y lociones
  mkProd("Ebella", "Limpieza y tónicos", "bote", "Leche limpiadora aloe vera y rosa mosqueta", "250 ml", 19.90, "Limpia, desmaquilla y calma, con aloe vera y rosa mosqueta."),
  mkProd("JE Cosmetic", "Limpieza y tónicos", "bote", "Loción oxigenante", "250 ml", 23.00, "Tónico que oxigena y revitaliza la piel después de la limpieza."),
  mkProd("Ebella", "Limpieza y tónicos", "bote", "Loción oxigenante forte", "250 ml", 19.90, "Tónico oxigenante de acción intensa para pieles apagadas o con impurezas."),
  mkProd("JE Cosmetic", "Limpieza y tónicos", "bote", "Mousse limpiador purificante", "200 ml", 19.90, "Espuma que purifica y elimina el exceso de grasa sin agredir la piel."),
  // Sérums 30 ml
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum ácido hialurónico", "30 ml", 28.95, "Hidratación profunda y efecto relleno de las líneas finas."),
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum colágeno marino", "30 ml", 28.95, "Aporta firmeza y elasticidad a la piel."),
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum elastina", "30 ml", 28.95, "Mejora la elasticidad y ayuda a prevenir la flacidez."),
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum colágeno + elastina", "30 ml", 28.95, "Doble acción reafirmante y elastizante."),
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum antiedad Argireline", "30 ml", 28.95, "Efecto botox: relaja y suaviza las arrugas de expresión."),
  mkProd("JE Cosmetic", "Sérums y concentrados", "serum", "Sérum vitamina C + ácido hialurónico", "30 ml", 21.00, "Ilumina, unifica el tono e hidrata."),
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum retinol 0,3 % + ácido hialurónico", "30 ml", 28.95, "Renueva la piel y suaviza arrugas mientras hidrata. Uso de noche y con protector solar de día."),
  mkProd("JE Cosmetic", "Sérums y concentrados", "serum", "Sérum factor de crecimiento", "30 ml", 21.00, "Regenera y estimula la renovación de la piel."),
  mkProd("Ebella", "Sérums y concentrados", "serum", "Sérum hidroregenerador intensivo", "30 ml", 28.95, "Hidrata y repara las pieles deshidratadas o sensibilizadas."),
  // Cremas faciales 60 ml
  mkProd("Ebella", "Cremas faciales", "tarro", "Crema antiedad intensiva", "60 ml", 37.90, "Tratamiento antiarrugas completo para pieles maduras."),
  mkProd("JE Cosmetic", "Cremas faciales", "tarro", "Crema Edad de Oro", "60 ml", 28.00, "Crema nutritiva y reafirmante para pieles maduras."),
  mkProd("Ebella", "Cremas faciales", "tarro", "Crema hidronutritiva vinoterapia", "60 ml", 29.90, "Hidrata y nutre con antioxidantes de la uva."),
  mkProd("Ebella", "Cremas faciales", "tarro", "Crema Sensitive Comfort Cica", "60 ml", 37.90, "Calma, repara y reduce las rojeces de las pieles sensibles."),
  mkProd("JE Cosmetic", "Cremas faciales", "tarro", "Crema factor de crecimiento epidérmico", "60 ml", 28.00, "Regeneradora: estimula la renovación de la piel."),
  mkProd("Ebella", "Cremas faciales", "tarro", "Crema especial cuello y escote", "60 ml", 37.90, "Reafirma y alisa la piel del cuello y el escote."),
  mkProd("Ebella", "Cremas faciales", "tarro", "Crema vitamina C + ácido hialurónico", "60 ml", 29.90, "Ilumina, unifica el tono e hidrata."),
  mkProd("Ebella", "Cremas faciales", "tarro", "Crema retinol 0,3 % + ácido hialurónico", "60 ml", 29.90, "Renovadora antiarrugas. Uso de noche y con protector solar de día."),
  // Protección solar
  mkProd("JE Cosmetic", "Protección solar", "tubo", "Pantalla protección FPS 50+", "50 ml", 23.00, "Protección solar muy alta para el rostro, de uso diario."),
  mkProd("Ebella", "Protección solar", "tubo", "Pantalla protección FPS 50+", "30 ml", 11.95, "Protección solar muy alta en formato de bolsillo."),
  mkProd("Ebella", "Protección solar", "tubo", "Pantalla protección con color FPS 50+", "50 ml", 21.95, "Protección muy alta con color que unifica el tono."),
  // Contornos y labios
  mkProd("Ebella", "Contorno de ojos y labios", "tubo", "Contorno de ojos reparador", "15 ml", 19.90, "Hidrata y repara la piel fina del contorno de los ojos."),
  mkProd("Ebella", "Contorno de ojos y labios", "tubo", "Contorno antiedad intensivo", "15 ml", 19.90, "Suaviza las patas de gallo y las líneas del contorno."),
  mkProd("JE Cosmetic", "Contorno de ojos y labios", "tubo", "Contorno tratamiento péptidos", "15 ml", 23.00, "Con péptidos para reducir bolsas, ojeras y arrugas."),
  mkProd("JE Cosmetic", "Contorno de ojos y labios", "labial", "Bálsamo labial ultrareparador", "15 ml", 12.95, "Repara y protege los labios secos o agrietados."),
  mkProd("Ebella", "Contorno de ojos y labios", "labial", "Labial de vinoterapia", "4 g", 4.50, "Barra de labios hidratante con antioxidantes de la uva."),
  // Mascarillas y peeling 200 ml
  mkProd("Ebella", "Mascarillas y exfoliantes", "tarro", "Mascarilla descongestiva", "200 ml", 39.90, "Calma y descongestiona las pieles enrojecidas o irritadas."),
  mkProd("JE Cosmetic", "Mascarillas y exfoliantes", "tarro", "Mascarilla factor de crecimiento regenerante", "200 ml", 39.00, "Regenera e hidrata en profundidad."),
  mkProd("Ebella", "Mascarillas y exfoliantes", "tarro", "Mascarilla de vitamina C", "200 ml", 39.90, "Aporta luminosidad y unifica el tono."),
  mkProd("Ebella", "Mascarillas y exfoliantes", "tarro", "Peeling de vinoterapia", "200 ml", 39.90, "Exfoliante facial que renueva y suaviza la piel."),
  // Aceites 15 ml
  mkProd("Ebella", "Aceites", "gotero", "Aceite de rosa mosqueta", "15 ml", 16.95, "Regenerador: ayuda a mejorar cicatrices, estrías y manchas."),
  mkProd("Ebella", "Aceites", "gotero", "Aceite de ricino", "15 ml", 16.95, "Nutre y fortalece pestañas, cejas y uñas."),
  mkProd("Ebella", "Aceites", "gotero", "Aceite de ámbar", "15 ml", 16.95, "Aceite de cuidado con aroma cálido para piel y masaje."),
  mkProd("Ebella", "Aceites", "gotero", "Aceites esenciales puros", "15 ml", 16.95, "Aceites esenciales para aromaterapia y masaje. Se usan siempre diluidos en un aceite base.",
    {variantes:["Árbol del té", "Clavo", "Lavanda", "Limón", "Naranja", "Pino", "Romero", "Ylang-ylang", "Pomelo blanco", "Ciprés", "Geranio", "Menta piperita"].map(a => [a, 16.95])}),
  // Corporal
  mkProd("Ebella", "Corporal", "bote", "Sérum hidroproteína regenerador", "200 ml", 34.00, "Sérum corporal que hidrata y regenera la piel."),
  mkProd("Ebella", "Corporal", "bote", "Crema anticelulítica térmica", "200 ml", 32.00, "Efecto calor que activa la circulación y ayuda contra la celulitis."),
  mkProd("Ebella", "Corporal", "bote", "Crema anticelulítica liporeductora", "200 ml", 32.00, "Ayuda a reducir la grasa localizada y la piel de naranja."),
  mkProd("Ebella", "Corporal", "bote", "Crema reafirmante corporal antiestrías", "200 ml", 32.00, "Reafirma y ayuda a prevenir y atenuar las estrías."),
  mkProd("Ebella", "Corporal", "tarro", "Crema exfoliante corporal vinoterapia", "200 ml", 39.90, "Exfolia y suaviza la piel del cuerpo con antioxidantes de la uva."),
  mkProd("JE Cosmetic", "Corporal", "bote", "Gel aloe vera", "200 ml", 15.00, "Hidrata, calma y refresca la piel."),
  mkProd("Ebella", "Corporal", "bote", "Aceite de masaje", "500 ml", 15.45, "Aceite corporal para masajes relajantes."),
  mkProd("Ebella", "Corporal", "bote", "Aceite de pepita de uva especial maderoterapia", "500 ml", 28.50, "Aceite ideal para maderoterapia y masaje reductor."),
  // Packs crema 60 ml + sérum 30 ml
  mkProd("Ebella", "Packs y rutinas", "pack", "Pack Edad de Oro", "Crema 60 ml + sérum 30 ml", 60.00, "Crema Edad de Oro y Sérum colágeno + elastina."),
  mkProd("Ebella", "Packs y rutinas", "pack", "Pack Antiage Botxlike", "Crema 60 ml + sérum 30 ml", 60.00, "Crema antiedad intensiva y Sérum antiedad Argireline."),
  mkProd("Ebella", "Packs y rutinas", "pack", "Pack Vitamin C", "Crema 60 ml + sérum 30 ml", 60.00, "Crema y sérum de vitamina C + ácido hialurónico."),
  mkProd("Ebella", "Packs y rutinas", "pack", "Pack Retinol", "Crema 60 ml + sérum 30 ml", 60.00, "Crema y sérum de retinol 0,3 % + ácido hialurónico."),
  mkProd("Ebella", "Packs y rutinas", "pack", "Pack Factor de Crecimiento", "Crema 60 ml + sérum 30 ml", 60.00, "Crema y sérum factor de crecimiento."),

  /* ===== COMFORT ZONE ===== */
  mkProd("Comfort Zone", "Protección solar", "tubo", "Sun Soul Face & Body Cream", "Cara y cuerpo", null, "Crema solar de alta protección para cara y cuerpo de Comfort Zone, marca italiana de cosmética consciente.",
    {linea:"Sun Soul", fotos:["sun-soul.jpg"], uso:"Aplicar generosamente antes de exponerte al sol y renovar con frecuencia."}),
].map(x => ({...x, fotos: x.fotos || FOTOS_PROD[x.marca + "|" + x.nom]})).map((x, i) => ({id: "pr" + i, ...x, precio: x.variantes ? Math.min(...x.variantes.map(v => v[1])) : x.precio, desde: !!(x.variantes && new Set(x.variantes.map(v => v[1])).size > 1)}));

// Dibujo del producto cuando no tiene foto (línea fina en el verde de la marca)
function dibujoProd(forma){
  const f = {
    tarro:'<rect x="22" y="44" width="56" height="34" rx="8"/><rect x="26" y="34" width="48" height="11" rx="4"/><path d="M34 60h32"/>',
    serum:'<rect x="34" y="42" width="32" height="38" rx="7"/><path d="M42 42v-8h16v8"/><rect x="45" y="18" width="10" height="16" rx="5"/><path d="M42 60h16"/>',
    gotero:'<path d="M36 46h28v30a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z"/><rect x="40" y="36" width="20" height="10" rx="2"/><path d="M50 36V22"/><circle cx="50" cy="19" r="4"/>',
    bote:'<rect x="32" y="36" width="36" height="46" rx="9"/><path d="M44 36v-8h12v8M56 28h8v-4"/><path d="M40 56h20"/>',
    tubo:'<path d="M36 22h28l-4 46H40z"/><rect x="42" y="68" width="16" height="12" rx="3"/><path d="M42 40h16"/>',
    pack:'<rect x="22" y="38" width="56" height="40" rx="5"/><path d="M22 50h56M50 38v40M36 38l14-10 14 10"/>',
    labial:'<rect x="40" y="48" width="20" height="32" rx="4"/><path d="M42 48V34l16-8v22"/>',
  }[forma] || "";
  return `<svg viewBox="0 0 100 100" fill="none" stroke="#2f7d68" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${f}</svg>`;
}
const fotoProd = (x, cls = "") => x.fotos && x.fotos.length ? `<img src="img-productos-${x.fotos[0]}" alt="${esc(x.nom)}" loading="lazy">`
  : `<div class="prod-dibujo ${cls}">${dibujoProd(x.forma)}<span>${esc(x.marca)}</span></div>`;
const precioProd = x => x.precio == null ? "" : (x.desde ? "desde " : "") + dinero(x.precio);

/* FRASES DE LA CABECERA: cada vez que la clienta abre la app sale una distinta (nunca la misma dos veces seguidas).
   Añade, quita o cambia las que quieras. */
const FRASES = [
  "Cuidarte no es un capricho, es una forma de quererte.",
  "Hoy es un buen día para dedicarte un ratito solo para ti.",
  "Tu piel cuenta tu historia: mímala como se merece.",
  "Regálate calma, regálate tiempo… regálate a ti.",
  "Sentirte bien por fuera empieza por quererte por dentro.",
  "Te mereces esa pausa que siempre dejas para luego.",
  "La belleza empieza el día que decides cuidarte.",
  "Respira, relájate… y déjate mimar un poquito.",
  "Un ratito para ti también es una prioridad.",
  "Cuidarte es tu mejor accesorio. ¡Brilla a tu manera!",
  "Quererte bonito también se nota en la piel.",
  "Hoy toca mimarte, y sin sentirte culpable.",
  "Tu bienestar no puede esperar a «cuando tenga tiempo».",
  "Pequeños mimos, grandes cambios.",
  "Tómate un respiro: tú también eres importante.",
  "Cuidarte hoy es darle las gracias a tu yo de mañana.",
  "Ponte presumid@ para ti, que te lo mereces.",
  "La mejor versión de ti empieza con un poquito de cariño.",
  "Quien se cuida florece en cualquier estación. 🌸",
  "Date permiso para parar, respirar y sentirte bien.",
];

/* PROMOCIONES —se muestran en Inicio solo entre "desde" y "hasta" (ambos incluidos).
   Se pagan por adelantado por Bizum: la cita queda "pendiente de pago" y NO ocupa la hora
   hasta que la esteticista pulsa "Pago recibido" en la Agenda.
   Campos: titulo, texto, servicio (id de SERVICIOS, opcional: añade botón "Reservar"),
           precio y antes (opcionales, en €), desde y hasta ("AAAA-MM-DD", opcionales),
           sesiones (opcional: si es un bono de varias sesiones, la clienta ve cuántas le quedan).
   Ejemplo:
   {titulo:"2×1 en láser zona pequeña", texto:"Dos zonas pequeñas al precio de una.",
    servicio:"laser-p", precio:15, antes:30, desde:"2026-12-01", hasta:"2026-12-07"}, */
const PROMOS = [
  {titulo:"Exosomas a 25 € solo hoy", texto:"Tratamiento regenerador con exosomas a precio especial. ¡Solo por hoy!",
   servicio:"fac-exo", precio:25, antes:38, desde:"2026-12-04", hasta:"2026-12-04",
   whatsapp:"¡Hola, {nombre}! 🐭✨\n\nHoy, *viernes 4 de diciembre*, tengo una promo especial *solo por hoy*:\n\n💆‍♀️ *Tratamiento de exosomas por 25 €* (en vez de 38 €)\n\nSi te apetece, reserva tu hora desde la app o contéstame por aquí. Hoy estoy de 9:30 a 13:30 y de 16:00 a 20:00.\n\n¡Te espero! 💚\nRocío · La Ratita Presumida\n\n_Si prefieres no recibir promociones, dímelo y no te escribo más._"},
];
const promosActivas = () => { const h = hoyClave();
  return PROMOS.filter(p => (!p.desde || p.desde <= h) && (!p.hasta || p.hasta >= h)); };

/* CALENDARIO DE ADVIENTO (del 5 de diciembre al 6 de enero, Día de Reyes)
   Cada día cada clienta abre 1 regalo al azar; ese día no se repite ningún premio entre clientas (lo reparte la nube).
   El premio solo vale para RESERVAR ese mismo día (la cita puede ser otro día). Los gratis no se pagan; el resto, Bizum por adelantado.
   Cada premio: servicio (id) + precio fijo (precio), descuento en % (dto), euros menos (menos) o gratis.
   sesiones: si es un bono de varias sesiones. El precio normal ("antes") sale del catálogo. */
const ADVIENTO = {desde:"2026-12-05", hasta:"2027-01-06"};
// Tratamientos que solo se reservan con un premio del calendario (no salen en la lista normal).
// Precio normal confirmado por la usuaria (2026-12-04): despigmentante 38 €, labios 38 €, pedicura con semipermanente 25 €
const SERV_ADVIENTO = [
  {id:"adv-desp",   cat:"Facial",   ico:"facial",   nom:"Tratamiento despigmentante", dur:60, precio:38},
  {id:"adv-labios", cat:"Facial",   ico:"facial",   nom:"Tratamiento de hidratación de labios", dur:30, precio:38},
  {id:"adv-l3m",    cat:"Depilación láser", ico:"laser-mediana", nom:"Láser SHR · 3 zonas medianas", dur:45, precio:105,
    zonas:[{tit:"Zona mediana 1", ops:ZONAS_LASER.mediana}, {tit:"Zona mediana 2", ops:ZONAS_LASER.mediana}, {tit:"Zona mediana 3", ops:ZONAS_LASER.mediana}]},
  {id:"adv-piernas",cat:"Depilación láser", ico:"laser-grande",  nom:"Láser SHR · piernas completas", dur:45, precio:50},
  {id:"adv-ingles", cat:"Depilación láser", ico:"laser-pequena", nom:"Láser SHR · ingles", dur:10, precio:15},
  {id:"adv-facial", cat:"Depilación láser", ico:"laser-mediana", nom:"Láser SHR · facial", dur:15, precio:35},
  {id:"adv-pest",   cat:"Pestañas", ico:"pestanas", nom:"Extensión de pestañas", dur:90, precio:38,
    zonas:[{tit:"¿Qué tipo de pestañas?", ops:["Pelo a pelo", "Volumen"]}]},
  {id:"adv-pedsemi",cat:"Pedicura", ico:"manicura", nom:"Pedicura con esmaltado semipermanente", dur:60, precio:25},
];
const PREMIOS_ADVIENTO = [
  {id:"exo",      titulo:"Tratamiento de exosomas",               servicio:"fac-exo",    precio:29},
  {id:"labhid",   titulo:"Tratamiento de hidratación de labios",  servicio:"adv-labios", precio:29},
  {id:"celu95",   titulo:"Bono anticelulítico",                   servicio:"celu",       precio:95,  bonoCelu:true},
  {id:"rf",       titulo:"Radiofrecuencia facial",                servicio:"fac-rf",     precio:25},
  {id:"desp",     titulo:"Tratamiento despigmentante",            servicio:"adv-desp",   precio:31},
  {id:"hial",     titulo:"Tratamiento de ácido hialurónico",      servicio:"fac-hial",   precio:35},
  {id:"l3m",      titulo:"Depilación láser 3 zonas medianas",     servicio:"adv-l3m",    precio:50},
  {id:"lp",       titulo:"Depilación láser zona pequeña",         servicio:"laser-p",    precio:10},
  {id:"ce2",      titulo:"Láser cuerpo entero · 2 sesiones",      servicio:"bono-ce",    precio:90,  sesiones:2},
  {id:"ce1",      titulo:"Láser cuerpo entero · 1 sesión",        servicio:"bono-ce",    precio:80},
  {id:"cejas",    titulo:"Depilación de cejas",                   servicio:"cera-cejas", gratis:true},
  {id:"ingles",   titulo:"Depilación de ingles",                  servicio:"cera-ingles",gratis:true},
  {id:"limp25",   titulo:"Limpieza facial",                       servicio:"fac-limp",   precio:25},
  {id:"limp0",    titulo:"Limpieza facial",                       servicio:"fac-limp",   gratis:true},
  {id:"limp10",   titulo:"Limpieza facial",                       servicio:"fac-limp",   dto:10},
  {id:"pedi15",   titulo:"Pedicura completa",                     servicio:"ped-comp",   menos:15},
  {id:"pedsemi",  titulo:"Pedicura con esmaltado semipermanente", servicio:"adv-pedsemi",dto:10},
  {id:"semi10",   titulo:"Esmaltado semipermanente",              servicio:"mani-semi",  dto:10},
  {id:"semiref",  titulo:"Esmaltado semipermanente con refuerzo", servicio:"mani-niv",   precio:22},
  {id:"uva",      titulo:"Bono de rayos UVA · 5 sesiones",        servicio:"solar",      dto:20, sesiones:5},
  {id:"rayos0",   titulo:"Sesión de rayos UVA",                   servicio:"solar",      gratis:true},
  {id:"semi0",    titulo:"Esmaltado semipermanente",              servicio:"mani-semi",  gratis:true},
  {id:"celu80",   titulo:"Bono corporal anticelulítico",          servicio:"celu",       precio:80,  bonoCelu:true},
  {id:"celu130",  titulo:"Bono corporal anticelulítico",          servicio:"celu",       precio:130, bonoCelu:true},
  {id:"lab0",     titulo:"Tratamiento de labios",                 servicio:"adv-labios", gratis:true},
  {id:"piernas0", titulo:"Depilación láser de piernas",           servicio:"adv-piernas",gratis:true},
  {id:"lingles0", titulo:"Depilación láser de ingles",            servicio:"adv-ingles", gratis:true},
  {id:"axilas0",  titulo:"Depilación de axilas",                  servicio:"cera-axilas",gratis:true},
  {id:"lfacial0", titulo:"Depilación láser facial",               servicio:"adv-facial", gratis:true},
  {id:"pest30",   titulo:"Extensión de pestañas",                 servicio:"adv-pest",   precio:30},
  {id:"pest25",   titulo:"Extensión de pestañas",                 servicio:"adv-pest",   precio:25},
  {id:"pest80",   titulo:"Extensión de pestañas",                 servicio:"adv-pest",   dto:80},
  {id:"pest70",   titulo:"Extensión de pestañas",                 servicio:"adv-pest",   dto:70},
  {id:"celu30",   titulo:"Bono anticelulítico",                   servicio:"celu",       dto:30, bonoCelu:true},
  {id:"celu60",   titulo:"Bono anticelulítico",                   servicio:"celu",       dto:60, bonoCelu:true},
];
// Precio normal, precio con el premio, ahorro y textos de un premio (se calcula con los precios de hoy del catálogo)
function datosPremio(id){
  const p = PREMIOS_ADVIENTO.find(x => x.id === id); if (!p) return null;
  const s = serv(p.servicio);
  const ses = p.bonoCelu ? s.sesiones : (p.sesiones || 1);
  const antes = Math.round(s.precio * (p.bonoCelu ? 1 : ses) * 100) / 100;
  const precio = p.gratis ? 0 : p.precio != null ? p.precio : p.dto ? Math.round(antes * (100 - p.dto)) / 100 : Math.max(0, Math.round((antes - p.menos) * 100) / 100);
  const dto = antes ? Math.round((1 - precio / antes) * 100) : 0;
  const titulo = p.bonoCelu ? `${p.titulo} · ${ses} sesiones` : p.titulo;
  const oferta = p.gratis ? "¡GRATIS!" : p.dto ? `−${p.dto} %` : p.menos ? `−${dinero(p.menos)}` : dinero(precio);
  return {id, titulo, servicio:p.servicio, sesiones: ses > 1 ? ses : null, antes, precio, dto, ahorro: Math.round((antes - precio) * 100) / 100, oferta, gratis: !!p.gratis};
}
const enAdviento = k => k >= ADVIENTO.desde && k <= ADVIENTO.hasta;

/* PUNTOS Y PREMIOS  ⚠ VALORES PROVISIONALES: ajústalos a tu gusto */
const FIDELIDAD = {
  visita: 10,          // puntos por cada cita completada
  resena: 20,          // puntos por dejar una reseña en Google (los da la esteticista)
  amiga: 30,           // puntos por traer a una amiga (cuando la amiga completa Y paga su primera cita)
  descuentoApp: 10,    // % de regalo en la próxima sesión al abrir el enlace de la app que envía Rocío (una sola vez)
  descuentoAmiga: 10,  // % de descuento para la amiga invitada en su primera cita (no se suma a promos ni bonos)
  diasInactiva: 45,    // días sin venir para avisar de que una clienta "se está escapando"
  // Enlace para dejar reseña. Cámbialo por el de tu ficha de Google (Perfil de empresa → "Pedir reseñas")
  enlaceResena: "https://www.google.com/maps/place/La+Ratita+Presumida/@37.2406863,-3.5658957,17z/data=!4m6!3m5!1s0xd71fbb399771da1:0x84618beea57569c9!8m2!3d37.2406863!4d-3.5658957!16s%2Fg%2F11smysr_z9",
};
const PREMIOS = [
  // vale: € que se descuentan solos en la siguiente cita · servicio: se crea un bono de 1 sesión gratis
  {id:"desc5",  nom:"5 € de descuento",              puntos:100, vale:5},
  {id:"laserp", nom:"Láser zona pequeña gratis",     puntos:150, servicio:"laser-p"},
  {id:"desc15", nom:"15 € de descuento",             puntos:200, vale:15},
  {id:"mani",   nom:"Manicura gratis",               puntos:250, servicio:"mani-semi"},
];
/* BONOS POR VOLUMEN: descuento al comprar varias sesiones del mismo servicio (por adelantado, por Bizum).
   Solo servicios con precio fijo. Pon sinBono:true en un servicio para que no se ofrezca. */
const BONOS_VOLUMEN = [
  {sesiones:3,  dto:5},
  {sesiones:5,  dto:10},
];
const admiteBono = s => s && s.precio != null && !s.sinBono && SERVICIOS.includes(s);
const dtoSesiones = n => (BONOS_VOLUMEN.filter(b => n >= b.sesiones).pop() || {dto:0}).dto;
function precioVolumen(s, n){
  const sin = s.precio * n, dto = dtoSesiones(n), con = Math.round(sin * (100 - dto)) / 100;
  return {sin, con, dto, ahorro: Math.round((sin - con) * 100) / 100};
}
/* CLUB (membresía mensual)  ⚠ PROVISIONAL: precio y ventajas */
const CLUB = {
  nombre: "Club Ratita",
  precio: 25,          // € al mes, por Bizum
  dto: 10,             // % de descuento en los servicios (no se suma a promociones ni bonos)
  diasAdelante: 365,   // igual que el resto: ya todas pueden reservar con 1 año de antelación
  dtoCumple: 30,       // % de descuento en UNA sesión por su cumpleaños
  diasCumple: 7,       // ... válido desde el día de su cumpleaños y los 7 días siguientes
  ventajas: ["10 % de descuento en todos los servicios", "Puntos dobles en cada visita", "30 % de descuento en una sesión por tu cumpleaños 🎂"],
};
// Las ventajas solo funcionan si la cuota del mes está pagada.
/* ===================================================================== */

const RATON = (s=46) => `<img src="img-raton.png" alt="" width="${s}" style="display:block;margin:0 auto">`;
const icoServ = s => `<img src="img-${s.ico === "raton" ? "raton" : "ico-" + s.ico}.png" alt="">`;

const ICON = {
  home:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  plus:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M12 12v6M9 15h6"/></svg>',
  list:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1.3"/><circle cx="4" cy="12" r="1.3"/><circle cx="4" cy="18" r="1.3"/></svg>',
  dia:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/><rect x="7" y="12" width="4" height="4" rx="1"/></svg>',
  star:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>',
  users:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2"/></svg>',
  bolsa:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
  heart:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.3 3.8 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.4 0 5.6 3.3 4.4 6.7C19.5 15.4 12 20 12 20z"/></svg>',
  camara:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  back:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  pin:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f7d68" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  clock:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f7d68" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  tel:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f7d68" stroke-width="2" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  ig:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f7d68" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#2f7d68"/></svg>',
  check:'<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2f7d68" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};

/* ---------- Almacenamiento ----------
   ⚠ Por ahora las citas se guardan en el navegador del propio teléfono.
   Para que la Agenda reciba las citas de todas las clientas hay que conectar una base de datos en línea. */
const store = {
  get(k, def){ try{ const v = localStorage.getItem("ratita_"+k); return v ? JSON.parse(v) : def; }catch(e){ return def; } },
  set(k, v){ try{ localStorage.setItem("ratita_"+k, JSON.stringify(v)); return true; }catch(e){ return false; } }
};
let citas = store.get("citas", []);
const enNube = col => { if (typeof Nube !== "undefined") Nube.subir(col); };   // sube el cambio a la base de datos compartida
const guardarCitas = () => { store.set("citas", citas); enNube("citas"); };
// Si se reserva en otra pestaña del mismo teléfono, refrescar
window.addEventListener("storage", e => { if (e.key === "ratita_citas"){ citas = store.get("citas", []); if (typeof render === "function") render(); } });

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2,"0");
const claveFecha = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const deClave = k => { const [y,m,d] = k.split("-").map(Number); return new Date(y, m-1, d); };
const aMin = h => { const [a,b] = h.split(":").map(Number); return a*60+b; };
const aHora = m => `${pad(Math.floor(m/60))}:${pad(m%60)}`;
// Fecha larga; si no es de este año, lleva el año detrás ("lunes, 3 de marzo de 2027")
const fechaLarga = k => { const d = deClave(k);
  return d.toLocaleDateString("es-ES", d.getFullYear() === new Date().getFullYear() ? {weekday:"long", day:"numeric", month:"long"} : {weekday:"long", day:"numeric", month:"long", year:"numeric"}); };
// Calendario por meses: "2027-03" ↔ fechas
const mesDe = k => k.slice(0, 7);
const mesSumar = (m, n) => { const [y, mm] = m.split("-").map(Number); const d = new Date(y, mm - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; };
const nombreMes = m => { const [y, mm] = m.split("-").map(Number); return new Date(y, mm - 1, 1).toLocaleDateString("es-ES", {month:"long", year:"numeric"}); };
// Días de un mes entre dos fechas límite (claves "AAAA-MM-DD", incluidas)
function diasDelMes(m, desde, hasta){
  const [y, mm] = m.split("-").map(Number), out = [];
  for (let d = new Date(y, mm - 1, 1); d.getMonth() === mm - 1; d.setDate(d.getDate() + 1)){
    const k = claveFecha(d); if (k >= desde && k <= hasta) out.push(new Date(d));
  }
  return out;
}
const diaCorto = d => d.toLocaleDateString("es-ES",{weekday:"short"}).replace(".","");
const mesCorto = d => d.toLocaleDateString("es-ES",{month:"short"}).replace(".","");
const dinero = n => n == null ? "Consultar" : n.toLocaleString("es-ES", n % 1 ? {minimumFractionDigits:2, maximumFractionDigits:2} : {}) + " €";
const durTxt = m => m < 60 ? `${m} min` : `${Math.floor(m/60)} h${m%60 ? " "+(m%60)+" min" : ""}`;
const durServ = s => s.durTxt || durTxt(s.dur);   // duración que se enseña (p. ej. "30–45 min")
// Texto de las zonas elegidas: "Axilas"  o  "Grande: Espalda · Mediana: Glúteos · Pequeña: Axilas"
const textoZona = (s, sel) => !s.zonas || !sel ? "" : s.zonas.length === 1 ? sel[0]
  : s.zonas.map((g, i) => `${g.tit.replace(/^Zona /, "").replace(/^\w/, l => l.toUpperCase())}: ${sel[i]}`).join(" · ");
// Servicio por id. Los bonos pueden tener un tratamiento propio que no está en la lista (id "bx-<id del bono>")
const serv = id => SERVICIOS.find(s => s.id === id) || SERV_ADVIENTO.find(s => s.id === id) || servBono(id);
function servBono(id){
  const b = String(id).startsWith("bx-") && bonos.find(x => "bx-" + x.id === id);
  return b ? {id, cat:"Bonos", ico:"bono", nom:b.otro.nom, dur:b.otro.dur, precio:null}
           : {id, cat:"", ico:"raton", nom:"Servicio", dur:SALON.intervalo, precio:null};
}
// Precio de una cita: el de la promo si viene de una promoción; 0 si es una sesión de un bono ya pagado
// (si es una amiga invitada en su primera cita, con su descuento aplicado)
const conDescuento = (p, dto) => p != null && dto ? Math.round(p * (100 - dto)) / 100 : p;
const conVale = (p, euros) => p != null && euros ? Math.max(0, Math.round((p - euros) * 100) / 100) : p;
/* Varios tratamientos en una misma cita: c.servicio es el primero y c.extras = [{servicio, zona?}] los añadidos.
   La duración y el precio de la cita son la suma de todos. */
const serviciosCita = c => [c.servicio, ...(c.extras || []).map(e => e.servicio)];
// personas: solo en los tratamientos con personasMax (anticelulítico, hasta 2). Se hacen a la vez: el precio es por persona y el tiempo no cambia.
const personasCita = c => Math.min(c.personas || 1, serv(c.servicio).personasMax || 1);
const durCita = c => serviciosCita(c).reduce((t, id) => t + (serv(id).dur || 0), 0);   // varias personas: a la vez, mismo tiempo
// Datos para compartir hora (solo citas de un único tratamiento con capacidad > 1)
// Qué "espacios" usa una cita: la cabina de Rocío y/o el solárium (que va aparte)
const carriles = ids => [...new Set(ids.map(id => serv(id).aparte || "cabina"))];
const carrilesCita = c => carriles(serviciosCita(c));
const compartenCarril = (a, b) => a.some(x => b.includes(x));
const compartirCita = c => (serv(c.servicio).capacidad || 1) > 1 && !(c.extras && c.extras.length) ? {servicio: c.servicio, personas: personasCita(c)} : null;
const nombreCita = c => serviciosCita(c).map(id => serv(id).nom).join(" + ") + (personasCita(c) > 1 ? ` (${personasCita(c)} personas)` : "");
const sumaPrecios = (ids, personas = 1) => ids.some(id => serv(id).precio == null) ? null : Math.round(ids.reduce((t, id, i) => t + serv(id).precio * (i === 0 ? personas : 1), 0) * 100) / 100;
// Sesión ya pagada con un bono. La primera cita de un bono de tratamiento (la que lo crea) es la que cobra el bono entero.
const sesionDeBono = c => !!(c.bono && !c.promo && c.bono !== c.id);
// precioBono: precio del bono (por persona) guardado al pedir la cita, por si Rocío lo cambia después
const precioBase = c => {
  if (c.promo && c.promo.precio != null) return c.promo.precio;
  if (c.precioBono == null) return sumaPrecios(serviciosCita(c), personasCita(c));
  const ex = sumaPrecios((c.extras || []).map(e => e.servicio));
  return ex == null ? null : Math.round((c.precioBono * personasCita(c) + ex) * 100) / 100;
};
// Si Rocío ha cambiado el precio de un bono que se paga con su primera cita, esa cita cobra el precio nuevo (con lo que ya tuviera de extras)
const bonoEditado = c => { if (c.bono !== c.id) return null; const b = bonos.find(x => x.id === c.id); return b && b.precioEditado && b.precio != null ? b : null; };
const precioCita = c => { if (sesionDeBono(c)) return 0;
  const be = bonoEditado(c), ex = () => sumaPrecios((c.extras || []).map(e => e.servicio)) || 0;
  if (be) return Math.round((be.precio + ex()) * 100) / 100;
  // precioBonoFinal: precio del bono que Rocío ha puesto a mano en la primera cita (antes de completarla)
  if (c.precioBonoFinal != null && !c.promo) return Math.round((c.precioBonoFinal + ex()) * 100) / 100;
  return conVale(conDescuento(precioBase(c), c.descuento), c.vale); };

/* ---------- Bonos de sesiones ----------
   Los crea la esteticista desde la Agenda (con su título, descripción, servicios incluidos, nº de sesiones,
   precio y caducidad) o se crean solos al cobrar una promo con "sesiones".
   Cada cita de un bono lleva bono:<id>. Se descuenta una sesión cuando se marca como "Completada". */
let bonos = store.get("bonos", []);   // {id, tel, nombre, email, titulo, descripcion, servicios:[ids], otro?:{nom,dur}, sesiones, precio, caduca, cobrado, creado, origen, anulado?}
const guardarBonos = () => { store.set("bonos", bonos); enNube("bonos"); };
// Bonos de promo creados con la versión anterior (vivían dentro de la primera cita): pasarlos a la lista de bonos
citas.filter(c => c.promo && c.promo.sesiones > 1 && c.pagada && !bonos.some(b => b.id === c.id)).forEach(c => { bonoDePromo(c); });
if (citas.some(c => c.bono)) guardarCitas();
window.addEventListener("storage", e => { if (e.key === "ratita_bonos"){ bonos = store.get("bonos", []); if (typeof render === "function") render(); } });
const serviciosBono = b => [...b.servicios, ...(b.otro ? ["bx-" + b.id] : [])];
function infoBono(id){
  const bono = bonos.find(b => b.id === id);
  const ses = citas.filter(c => c.bono === id && c.estado !== "cancelada" && c.estado !== "pago").sort(porFecha);
  const total = bono.sesiones;
  // previas: sesiones que hizo antes de tener la app (las apunta Rocío al crear o editar el bono)
  const usadas = (bono.previas || 0) + ses.filter(c => c.estado === "completada").length;
  const reservadas = ses.filter(c => c.estado === "confirmada").length;
  const caducado = !!(bono.caduca && bono.caduca < hoyClave());
  return {bono, ses, total, usadas, reservadas, quedan: total - usadas, caducado,
          porReservar: caducado ? 0 : Math.max(0, total - usadas - reservadas)};
}
const bonoActivo = b => !b.anulado && !infoBono(b.id).caducado && infoBono(b.id).quedan > 0;
const bonosDe = tel => bonos.filter(b => mismoTel(b.tel, tel) && bonoActivo(b));
const puntosBono = b => `<div class="sesiones">${Array.from({length:b.total}, (_,i) => `<span class="${i < b.usadas ? "usada" : ""}"></span>`).join("")}</div>`;
function lineaBono(c){
  if (!c.bono || !bonos.find(b => b.id === c.bono)) return "";
  const b = infoBono(c.bono), i = b.ses.indexOf(b.ses.find(x => x.id === c.id)), n = i < 0 ? 0 : (b.bono.previas || 0) + i + 1;
  return `<div class="muted" style="margin-top:2px">🎟️ ${esc(b.bono.titulo)}: sesión ${n || "–"} de ${b.total} · ${b.quedan === 1 ? "queda 1" : "quedan " + b.quedan}</div>`;
}
// Crea el bono de una promo con sesiones cuando se cobra (la primera cita es la sesión 1)
function bonoDePromo(c){
  if (!(c.promo && c.promo.sesiones > 1) || bonos.some(b => b.id === c.id)) return;
  bonos.push({id:c.id, tel:c.tel, nombre:c.nombre, email:c.email||"", titulo:c.promo.titulo, descripcion:c.promo.texto||"",
    servicios:[c.servicio], sesiones:c.promo.sesiones, precio:c.promo.precio, caduca:null, cobrado:true, creado:hoyClave(), origen:"promo"});
  c.bono = c.id; guardarBonos();
}
/* Tratamientos que se venden como bono (anticelulítico): al completar la primera cita se crea el bono
   con las sesiones que tenía al pedirla. Las siguientes se reservan desde el bono y se van descontando.
   El bono entero se paga en la primera sesión. */
function bonoDeServicio(c){
  const s = serv(c.servicio);
  if (!s.sesiones || c.bono || c.promo || bonos.some(b => b.id === c.id)) return null;
  // Si ya tiene un bono abierto de este tratamiento (p. ej. uno que empezó antes de la app), la cita va a ese bono
  const ya = bonosDe(c.tel).find(b => serviciosBono(b).includes(c.servicio));
  if (ya){ c.bono = ya.id; delete c.bonoSes; delete c.precioBono; delete c.precioBonoFinal; delete c.bonoPrevias; return null; }
  const n = c.bonoSes || s.sesiones, precio = c.precioBonoFinal != null ? c.precioBonoFinal : conDescuento(precioBase(c), c.descuento);
  const b = {id:c.id, tel:c.tel, nombre:c.nombre, email:c.email||"", titulo:`Bono ${n} sesiones · ${s.base || s.nom}`,
    descripcion:"", servicios:[c.servicio], sesiones:n, precio, caduca:null, cobrado:!!c.pagada, creado:hoyClave(), origen:"servicio"};
  if (c.bonoPrevias) b.previas = c.bonoPrevias;   // sesiones que ya había hecho antes de esta (las apunta Rocío)
  if (personasCita(c) > 1){ b.personas = personasCita(c); if (c.acompanante) b.acompanante = c.acompanante; }
  bonos.push(b); c.bono = c.id; guardarBonos();
  return b;
}
/* Bonos ya preparados que crea Rocío desde la Agenda (luego puede cambiar lo que quiera en el formulario).
   servicios: los que la clienta puede elegir en cada sesión. */
const BONOS_SALON = [
  {id:"facial3", titulo:"Bono facial 3 sesiones", sesiones:3, precio:90,
   descripcion:"3 tratamientos faciales a elegir: en cada sesión eliges el que quieras.",
   servicios: () => SERVICIOS.filter(s => s.cat === "Facial" && s.id !== "fac-pen").map(s => s.id)},
];

/* ---------- Lo que deben las clientas (pagos a medias). Solo lo ve Rocío en la agenda ----------
   {id, tel, nombre, tipo:"cita"|"bono", ref, concepto, total, debe, fecha, abonos:[{fecha, importe}], saldada?:fecha}
   Se guarda aparte (colección "deudas") para que no llegue nunca a la app de las clientas. */
let deudas = store.get("deudas", []);
const guardarDeudas = () => { store.set("deudas", deudas); enNube("deudas"); };
const pendienteDeuda = d => Math.max(0, Math.round((d.debe - (d.abonos || []).reduce((t, a) => t + a.importe, 0)) * 100) / 100);
const deudaDe = ref => deudas.find(d => d.ref === ref && !d.saldada);

/* ---------- Ajustes que cambia Rocío desde la Agenda (se guardan en la nube y los ven todas) ---------- */
let AJUSTES = store.get("ajustes", {});   // {celu:{precio, sesiones}}
function aplicarAjustes(){
  const s = SERVICIOS.find(x => x.id === "celu"), a = AJUSTES.celu || {};
  if (s){
    s.def = s.def || {precio: s.precio, sesiones: s.sesiones};   // valores de fábrica
    s.precio = a.precio != null ? a.precio : s.def.precio;
    s.sesiones = a.sesiones || s.def.sesiones;
    s.nom = `${s.base} · bono ${s.sesiones} sesiones`;
    if (INFO_SERV.celu) INFO_SERV.celu.repite = `Bono de ${s.sesiones} sesiones, mejor 1–2 por semana para notar el resultado. La app te va contando las que te quedan.`;
  }
}
aplicarAjustes();
function nuevosAjustes(a){ AJUSTES = a || {}; store.set("ajustes", AJUSTES); aplicarAjustes(); }
const conceptoBizum = c => `${c.promo ? (c.promo.volumen ? "Bono" : "Promo") : "Cita"} ${c.nombre.split(" ")[0]} ${c.fecha.slice(8)}/${c.fecha.slice(5,7)} ${c.hora}`;
const ahoraMin = () => { const d = new Date(); return d.getHours()*60 + d.getMinutes(); };
const hoyClave = () => claveFecha(new Date());
const esPasada = c => c.fecha < hoyClave() || (c.fecha === hoyClave() && aMin(c.hora) + durCita(c) <= ahoraMin());
const porFecha = (a,b) => (a.fecha+a.hora).localeCompare(b.fecha+b.hora);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
// Teléfono para WhatsApp: si son 9 cifras (España) se añade el 34
const telWhats = t => { const d = String(t).replace(/\D/g,""); return d.length === 9 ? "34"+d : d; };

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}
function confirmar(titulo, texto, okTxt, onOk){
  const bg = document.createElement("div"); bg.className = "modal-bg";
  bg.innerHTML = `<div class="modal"><h3>${titulo}</h3><p class="muted">${texto}</p>
    <div class="bts"><button class="btn sec2" data-x>Volver</button><button class="btn peligro" data-ok>${okTxt}</button></div></div>`;
  bg.addEventListener("click", e => {
    if (e.target === bg || e.target.hasAttribute("data-x")) bg.remove();
    if (e.target.hasAttribute("data-ok")) { bg.remove(); onOk(); }
  });
  document.body.appendChild(bg);
}

/* ---------- Disponibilidad ---------- */
/* compartir = {servicio, personas}: para tratamientos con "capacidad" (anticelulítico: 2 a la vez) una hora con citas
   del MISMO tratamiento sigue libre mientras no se pase de la capacidad. */
/* ids = tratamientos de la cita nueva: el solárium solo choca con otras sesiones de solárium (y al revés).
   margen = minutos mínimos de antelación para pedir cita hoy (las clientas: 30). */
function horasDisponibles(fecha, dur, margen = 30, ignorar = null, compartir = null, ids = null){
  const tramos = !reservarFestivos && festivo(fecha) ? [] : tramosDia(deClave(fecha).getDay());
  if (!tramos.length) return [];
  const mios = carriles(ids && ids.length ? ids : compartir ? [compartir.servicio] : ["?"]);
  // Las citas pendientes de pago (Bizum) también ocupan la hora: si no llega el pago, Rocío la cancela y se libera
  const ocupadas = citas.filter(c => c.fecha === fecha && c.estado !== "cancelada" && c.id !== ignorar && compartenCarril(carrilesCita(c), mios))
                        .map(c => ({a: aMin(c.hora), b: aMin(c.hora) + durCita(c), sid: c.servicio, solo: !(c.extras && c.extras.length), pers: personasCita(c)}));
  // Todas las citas del día (de cualquier tratamiento) para no pasar de SALON.maxPersonas a la vez
  const todas = citas.filter(c => c.fecha === fecha && c.estado !== "cancelada" && c.id !== ignorar)
                     .map(c => ({a: aMin(c.hora), b: aMin(c.hora) + durCita(c), pers: personasCita(c)}));
  const nuevas = (compartir && compartir.personas) || 1, tope = SALON.maxPersonas || 2;
  const res = [];
  // Una cita tiene que caber entera dentro de un tramo (no puede empezar por la mañana y acabar por la tarde)
  tramos.forEach(([ini, fin]) => {
    for (let m = ini; m + dur <= fin; m += SALON.intervalo){
      const pasada = fecha === hoyClave() && m < ahoraMin() + margen;
      const encima = ocupadas.filter(o => m < o.b && m + dur > o.a);
      let choca = encima.length > 0;
      if (choca && compartir){
        const cap = serv(compartir.servicio).capacidad || 1;
        const mismas = encima.every(o => o.sid === compartir.servicio && o.solo);
        choca = !(mismas && encima.reduce((t, o) => t + o.pers, 0) + (compartir.personas || 1) <= cap);
      }
      if (!choca){
        // Personas en el salón en cada momento de la cita nueva (basta mirar cuando empieza cada cita que se cruza)
        const cruzan = todas.filter(o => m < o.b && m + dur > o.a);
        const pico = Math.max(0, ...[m, ...cruzan.map(o => o.a)].filter(t => t >= m && t < m + dur)
          .map(t => cruzan.filter(o => o.a <= t && t < o.b).reduce((s, o) => s + o.pers, 0)));
        choca = pico + nuevas > tope;
      }
      res.push({hora: aHora(m), libre: !pasada && !choca});
    }
  });
  return res;
}
// Tramos de un día en minutos: [[570, 810], [960, 1200]]. Acepta también el formato antiguo ["10:00","20:00"].
function tramosDia(d){
  const h = SALON.horario[d];
  if (!h) return [];
  return (Array.isArray(h[0]) ? h : [h]).map(([a, b]) => [aMin(a), aMin(b)]);
}
// Texto del horario de un día: "9:30–13:30 y 16:00–20:00"
const horarioTxt = d => tramosDia(d).map(([a, b]) => `${aHora(a).replace(/^0/,"")}–${aHora(b).replace(/^0/,"")}`).join(" y ");
// "Abierto ahora · cierra a las 13:30" / "Cerrado · abre hoy a las 16:00" / "Cerrado · abre el lunes a las 9:30"
function estadoAhora(){
  const ahora = new Date(), d = ahora.getDay(), m = ahora.getHours() * 60 + ahora.getMinutes();
  const fHoy = festivo(hoyClave());
  const tramosHoy = fHoy ? [] : tramosDia(d);
  const t = tramosHoy.find(([a, b]) => m >= a && m < b);
  if (t) return {abierto:true, txt:`Abierto ahora · cierra a las ${aHora(t[1]).replace(/^0/,"")}`};
  const luego = tramosHoy.find(([a]) => a > m);
  if (luego) return {abierto:false, txt:`Cerrado ahora · abre hoy a las ${aHora(luego[0]).replace(/^0/,"")}`};
  for (let i = 1; i <= 14; i++){
    const f = new Date(ahora); f.setDate(f.getDate() + i);
    const dd = f.getDay(), p = festivo(claveFecha(f)) ? null : tramosDia(dd)[0];
    if (p) return {abierto:false, txt:`Cerrado ${fHoy ? `hoy (${fHoy})` : "ahora"} · abre ${i === 1 ? "mañana" : i < 7 ? "el " + ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"][dd] : "el " + f.getDate() + "/" + (f.getMonth() + 1)} a las ${aHora(p[0]).replace(/^0/,"")}`};
  }
  return {abierto:false, txt:"Cerrado"};
}
// Próximos festivos/cierres (para avisar en Inicio)
function proximosCierres(dias = 21){
  const r = [], d = new Date();
  for (let i = 0; i <= dias; i++){ const k = claveFecha(d); const f = festivo(k); if (f && SALON.horario[d.getDay()]) r.push({k, f}); d.setDate(d.getDate() + 1); }
  return r;
}

/* ---------- Citas ---------- */
function etiquetaEstado(c){
  if (c.estado === "cancelada") return `<span class="estado canc">Cancelada</span>`;
  if (c.estado === "pago") return esPasada(c) ? `<span class="estado canc">Sin pagar</span>` : `<span class="estado pend">Pendiente de pago</span>`;
  if (c.estado === "completada" || esPasada(c)) return `<span class="estado hecha">Completada</span>`;
  return `<span class="estado prox">Próxima</span>`;
}
// acciones: HTML de los botones que pone cada app;  verCliente: mostrar nombre y teléfono
function tarjetaCita(c, acciones, verCliente){
  const s = serv(c.servicio), d = deClave(c.fecha);
  return `<div class="card cita ${c.estado === "cancelada" ? "apagada" : ""}">
    <div class="fecha"><div class="n">${d.getDate()}</div><div class="m">${mesCorto(d)}</div></div>
    <div class="cuerpo">
      <div class="t">${esc(s.nom)}${personasCita(c) > 1 ? ` <span class="muted">· 👥 ${personasCita(c)} personas</span>` : ""} ${etiquetaEstado(c)}</div>
      ${(c.extras || []).map(e => `<div class="extra-cita">➕ ${esc(serv(e.servicio).nom)}${e.zona ? ` <span class="muted">· 📍 ${esc(e.zona)}</span>` : ""}</div>`).join("")}
      <div class="muted">${c.hora} – ${aHora(aMin(c.hora)+durCita(c))}${c.extras && c.extras.length ? ` (${durTxt(durCita(c))})` : ""} · ${sesionDeBono(c) ? "incluida en el bono" : dinero(precioCita(c))}</div>
      ${c.promo && !c.bono ? `<div class="muted" style="margin-top:2px">${c.promo.adviento ? "🎄 Calendario de adviento: " : "🏷️ "}${esc(c.promo.titulo)}${c.promo.antes != null ? ` <s>${dinero(c.promo.antes)}</s> ${c.promo.precio ? dinero(c.promo.precio) : "gratis"}` : ""}</div>` : ""}
      ${c.zona ? `<div class="zona-cita">📍 ${esc(c.zona)}</div>` : ""}
      ${lineaBono(c)}
      ${c.descuento ? `<div class="muted" style="margin-top:2px">${({cumple:"🎂", club:"✨", app:"📲"})[c.motivoDto] || "🎁"} ${c.descuento} % de descuento: ${({cumple:"regalo de cumpleaños del Club", club:CLUB.nombre, app:"regalo por descargar la app"})[c.motivoDto] || "primera cita con invitación"}</div>` : ""}
      ${verCliente ? `<div style="margin-top:4px;font-size:14.5px">👤 ${esc(c.nombre)} · ${esc(c.tel)}${c.origen === "salon" ? ' <span class="muted">(añadida en el salón)</span>' : ""}</div>` : ""}
      ${verCliente && c.dobleCita ? `<div class="muted" style="margin-top:2px">🔁 Coincide con otra cita (la añadiste tú)</div>` : ""}
      ${verCliente && c.fueraHorario ? `<div class="muted" style="margin-top:2px">🌙 Cita fuera de horario</div>` : ""}
      ${verCliente && c.bizumAviso && !c.pagada && c.estado === "confirmada" ? `<div style="margin-top:4px"><span class="pend-bizum">💶 Bizum pendiente</span></div>` : ""}
      ${verCliente && c.acompanante ? `<div class="muted" style="margin-top:2px">👥 Viene con ${esc(c.acompanante)}</div>` : ""}
      ${verCliente && c.prepAceptada ? `<div class="muted" style="margin-top:2px">✅ Ha aceptado la preparación previa</div>` : ""}
      ${c.vale ? `<div class="muted" style="margin-top:2px">🎁 Vale de ${dinero(c.vale)} canjeado con puntos</div>` : ""}
      ${c.notas ? `<div class="muted" style="margin-top:4px">📝 ${esc(c.notas)}</div>` : ""}
      ${acciones ? `<div class="acciones">${acciones}</div>` : ""}
    </div></div>`;
}
/* ---------- Fidelización: puntos, amigas, club ----------
   Los puntos por visita y por amiga se calculan a partir de las citas completadas;
   las reseñas, canjes y ajustes se guardan en "movimientos". */
let movimientos = store.get("movimientos", []);   // {id, tel, tipo:"resena"|"canje"|"ajuste", puntos, nota, fecha}
let socias = store.get("socias", []);             // {tel, nombre, desde:"AAAA-MM-DD", pagos:["AAAA-MM", ...], baja?}
const guardarMov = () => { store.set("movimientos", movimientos); enNube("movimientos"); };
const guardarSocias = () => { store.set("socias", socias); enNube("socias"); };
window.addEventListener("storage", e => {
  if (e.key === "ratita_movimientos") movimientos = store.get("movimientos", []);
  if (e.key === "ratita_socias") socias = store.get("socias", []);
  if ((e.key === "ratita_movimientos" || e.key === "ratita_socias") && typeof render === "function") render();
});
const mismoTel = (a, b) => String(a||"").replace(/\D/g,"").slice(-9) === String(b||"").replace(/\D/g,"").slice(-9) && String(a||"").replace(/\D/g,"").length >= 9;
const mesActual = () => hoyClave().slice(0,7);
const esSocia = tel => socias.some(s => mismoTel(s.tel, tel) && !s.baja);
// Socia con la cuota de ESTE mes pagada: solo entonces se aplican las ventajas
const clubActivo = tel => { const s = socias.find(s => mismoTel(s.tel, tel) && !s.baja); return !!(s && s.pagos.includes(mesActual())); };
const diasReserva = tel => tel && clubActivo(tel) ? CLUB.diasAdelante : SALON.diasAdelante;
/* Cumpleaños (s.cumple = "MM-DD"). La ventana va desde el día del cumpleaños hasta CLUB.diasCumple días después. */
function ventanaCumple(tel, fecha){
  const s = socia(tel); if (!s || !s.cumple) return null;
  const f = deClave(fecha), y = f.getFullYear();
  for (const año of [y, y - 1]){   // por si el cumpleaños fue a final de año y la cita es en enero
    const ini = deClave(`${año}-${s.cumple}`), fin = new Date(ini); fin.setDate(fin.getDate() + CLUB.diasCumple);
    if (f >= ini && f <= fin) return {ini: claveFecha(ini), fin: claveFecha(fin), año};
  }
  return null;
}
const esCumpleHoy = tel => { const s = socia(tel); return !!(s && s.cumple && hoyClave().slice(5) === s.cumple); };
/* Mejor descuento para una cita normal (sin promo ni bono). No se suman: se aplica el mayor.
   ignorar = id de la cita que se está editando (para no contarla como "ya usado"). */
function mejorDescuento(tel, fecha, opciones = {}){
  const posibles = [];
  if (opciones.amiga) posibles.push({dto: opciones.amiga, motivo: "amiga", txt: "por venir con invitación"});
  if (opciones.app) posibles.push({dto: opciones.app, motivo: "app", txt: "de regalo por descargar la app"});
  if (tel && clubActivo(tel)){
    posibles.push({dto: CLUB.dto, motivo: "club", txt: `por ser del ${CLUB.nombre}`});
    const v = fecha && ventanaCumple(tel, fecha);
    const usado = v && citas.some(c => c.id !== opciones.ignorar && mismoTel(c.tel, tel) && c.motivoDto === "cumple" && c.estado !== "cancelada" && c.fecha >= v.ini && c.fecha <= v.fin);
    if (v && !usado) posibles.push({dto: CLUB.dtoCumple, motivo: "cumple", txt: "¡regalo de cumpleaños!"});
  }
  return posibles.sort((a, b) => b.dto - a.dto)[0] || null;
}
const socia = tel => socias.find(s => mismoTel(s.tel, tel) && !s.baja);
// Amigas traídas: teléfonos distintos que vinieron con su enlace y ya tienen su primera cita COMPLETADA Y PAGADA
const citaAmigaHecha = c => c.amiga && c.estado === "completada" && c.pagada;
const amigasDe = tel => [...new Set(citas.filter(c => citaAmigaHecha(c) && mismoTel(c.amiga, tel) && !mismoTel(c.tel, tel)).map(c => c.tel.replace(/\D/g,"").slice(-9)))];
// Amigas que ya han pedido cita con su enlace pero aún no la han completado y pagado (puntos en espera)
const amigasEnEspera = tel => [...new Set(citas.filter(c => c.amiga && mismoTel(c.amiga, tel) && !mismoTel(c.tel, tel) && c.estado !== "cancelada" && !citaAmigaHecha(c)).map(c => c.tel.replace(/\D/g,"").slice(-9)))]
  .filter(t => !amigasDe(tel).includes(t));
function historialPuntos(tel){
  const h = [];
  citas.filter(c => mismoTel(c.tel, tel) && c.estado === "completada").forEach(c =>
    h.push({fecha:c.fecha, puntos: FIDELIDAD.visita * (c.dobles ? 2 : 1), txt:`Visita · ${nombreCita(c)}${c.dobles ? " (puntos dobles Club)" : ""}`}));
  amigasDe(tel).forEach(t => { const c = citas.filter(x => x.tel.replace(/\D/g,"").slice(-9) === t && citaAmigaHecha(x) && mismoTel(x.amiga, tel)).sort(porFecha)[0];
    h.push({fecha:c.fecha, puntos:FIDELIDAD.amiga, txt:`Has traído a ${c.nombre.split(" ")[0]}`}); });
  movimientos.filter(m => mismoTel(m.tel, tel)).forEach(m => h.push({fecha:m.fecha, puntos:m.puntos, txt:m.nota}));
  return h.sort((a,b) => b.fecha.localeCompare(a.fecha));
}
/* Reseña en Google: se pide UNA sola vez, después de la primera sesión completada de cada clienta */
const primeraSesion = tel => citas.filter(c => mismoTel(c.tel, tel) && c.estado === "completada").sort(porFecha)[0];
const esPrimeraSesion = c => c.estado === "completada" && primeraSesion(c.tel)?.id === c.id;
const textoResena = nombre => `¡Hola ${String(nombre||"").split(" ")[0]}! 💚 Gracias por venir a ${SALON.nombre}. ¿Qué tal tu primera visita? Si te ha gustado, me ayudarías muchísimo dejando tu opinión en Google: ${FIDELIDAD.enlaceResena} 🐭🌿`;
const puntosDe = tel =>historialPuntos(tel).reduce((t,m) => t + m.puntos, 0);
/* Premios canjeados desde la app. Un vale (m.vale = €) se gasta en la primera cita que no esté cancelada y lo use (c.valeId). */
const valesLibres = tel => movimientos.filter(m => m.vale && mismoTel(m.tel, tel) && !citas.some(c => c.valeId === m.id && c.estado !== "cancelada"));
function canjearPremioApp(tel, nombre, email, pid){
  const p = PREMIOS.find(x => x.id === pid);
  if (!p || puntosDe(tel) < p.puntos) return null;
  const m = {id:uid(), tel, tipo:"canje", puntos:-p.puntos, nota:`Canje: ${p.nom}`, fecha:hoyClave(), premio:p.id, ...(p.vale ? {vale:p.vale} : {})};
  movimientos.push(m); guardarMov();
  if (p.servicio){
    bonos.push({id:m.id, tel, nombre, email:email||"", titulo:`🎁 Premio: ${p.nom}`, descripcion:"Canjeado con tus puntos. ¡Disfrútalo!",
      servicios:[p.servicio], sesiones:1, precio:0, caduca:null, cobrado:true, creado:hoyClave(), origen:"premio"});
    guardarBonos();
  }
  return {premio:p, mov:m};
}
// Resumen de cada clienta (para el panel de la Agenda)
function clientas(){
  const m = new Map();
  citas.filter(c => c.tel).forEach(c => {
    const k = c.tel.replace(/\D/g,"").slice(-9);
    if (!m.has(k)) m.set(k, {tel:c.tel, nombre:c.nombre, visitas:0, ultima:null, proxima:null, gastado:0});
    const x = m.get(k); x.nombre = c.nombre; if (c.email) x.email = c.email;
    if (c.estado === "completada"){ x.visitas++; x.gastado += precioCita(c) || 0; if (!x.ultima || c.fecha > x.ultima) x.ultima = c.fecha; }
    if (c.estado === "confirmada" && !esPasada(c) && (!x.proxima || c.fecha+c.hora < x.proxima.fecha+x.proxima.hora)) x.proxima = c;
  });
  return [...m.values()].map(x => ({...x, puntos: puntosDe(x.tel), socia: esSocia(x.tel),
    diasSin: x.ultima ? Math.round((deClave(hoyClave()) - deClave(x.ultima)) / 864e5) : null}));
}
const seEscapan = () => clientas().filter(x => x.ultima && !x.proxima && x.diasSin >= FIDELIDAD.diasInactiva).sort((a,b) => b.diasSin - a.diasSin);

/* ---------- Comunidad: resultados que publican las clientas ----------
   Cada publicación la revisa el salón antes de que la vean las demás (estado "pendiente" → "aprobada" / "rechazada"). */
let publicaciones = store.get("publicaciones", []);  // {id, tel, nombre, servicio, texto, fotos:[{src, etiqueta}], estado, fecha, megusta:[], respuesta?:{texto, fecha}, salon?:true}
// salon:true = antes y después que sube Rocío desde la agenda (sin teléfono, se publica directamente)
function guardarPubs(){
  enNube("publicaciones");
  if (store.set("publicaciones", publicaciones) || (typeof Nube !== "undefined" && Nube.conectada)) return true;
  toast("No queda espacio en este móvil para más fotos"); return false;
}
window.addEventListener("storage", e => { if (e.key === "ratita_publicaciones"){ publicaciones = store.get("publicaciones", []); if (typeof render === "function") render(); } });
// "María López" → "María L." (privacidad: nunca se muestra el apellido completo ni el teléfono)
const nombreCorto = n => { const p = String(n||"").trim().split(/\s+/); return p[0] + (p[1] ? " " + p[1][0].toUpperCase() + "." : ""); };
const hace = f => { const d = Math.round((deClave(hoyClave()) - deClave(f)) / 864e5);
  return d <= 0 ? "hoy" : d === 1 ? "ayer" : d < 30 ? `hace ${d} días` : fechaLarga(f).replace(/^\S+\s/, ""); };
// Tarjeta de una publicación. yo = teléfono de quien mira (para el "me gusta"); extra = botones al pie
function tarjetaPub(p, yo, extra){
  const s = p.servicio && serv(p.servicio), gusta = yo && p.megusta.includes(k9tel(yo));
  return `<div class="card pub${p.salon ? " pub-salon" : ""}">
    <div class="pub-cab">${p.salon ? `<div class="pub-avatar">${RATON(30)}</div>` : `<div class="pub-avatar">${esc(nombreCorto(p.nombre)[0] || "?")}</div>`}
      <div style="flex:1"><b>${p.salon ? esc(SALON.nombre) : esc(nombreCorto(p.nombre))}</b><div class="muted" style="font-size:12px">${hace(p.fecha)}${s ? ` · ${esc(s.nom)}` : ""}</div></div>
      ${p.estado !== "aprobada" ? `<span class="estado ${p.estado === "pendiente" ? "pend" : "canc"}">${p.estado === "pendiente" ? "En revisión" : "No publicada"}</span>` : ""}</div>
    ${p.fotos.length ? `<div class="pub-fotos n${p.fotos.length}">${p.fotos.map(f => `<figure><img src="${f.src}" alt="${esc(f.etiqueta || "Foto del resultado")}" loading="lazy" onclick="verFoto(this.src)">${f.etiqueta ? `<figcaption>${esc(f.etiqueta)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}
    ${p.texto ? `<p class="pub-texto">${esc(p.texto)}</p>` : ""}
    ${p.respuesta ? `<div class="pub-resp"><b>🐭 ${esc(SALON.nombre)}</b><div>${esc(p.respuesta.texto)}</div></div>` : ""}
    <div class="pub-pie">
      ${p.estado === "aprobada" ? `<button class="megusta ${gusta ? "on" : ""}" ${yo ? `onclick="meGusta('${p.id}')"` : "disabled"}>${ICON.heart}<span>${p.megusta.length || ""}</span></button>` : "<span></span>"}
      <div class="acciones" style="margin:0">${extra || ""}</div>
    </div>
  </div>`;
}
const k9tel = t => String(t).replace(/\D/g,"").slice(-9);
function meGusta(id){
  const p = publicaciones.find(x => x.id === id), yo = k9tel(typeof perfil !== "undefined" && perfil.tel || "salon");
  p.megusta = p.megusta.includes(yo) ? p.megusta.filter(t => t !== yo) : [...p.megusta, yo];
  guardarPubs(); render();
}
function verFoto(src){
  const bg = document.createElement("div"); bg.className = "modal-bg visor";
  bg.innerHTML = `<img src="${src}" alt="Foto ampliada">`; bg.onclick = () => bg.remove();
  document.body.appendChild(bg);
}
// Reduce la foto a 900 px como máximo y la pasa a JPEG para que ocupe poco
function comprimirFoto(file){
  return new Promise((ok, mal) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); ok(cv.toDataURL("image/jpeg", 0.72)); };
    img.onerror = () => { URL.revokeObjectURL(url); mal(); };
    img.src = url;
  });
}

/* ---------- Recordatorio en el calendario del móvil (.ics con avisos 1 día y 2 h antes) ---------- */
function anadirCalendario(id){
  const c = citas.find(x => x.id === id), s = serv(c.servicio);
  const f = (k, h) => k.replace(/-/g,"") + "T" + h.replace(":","") + "00";
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//La Ratita Presumida//Citas//ES","BEGIN:VEVENT",
    `UID:${c.id}@laratitapresumida`, `DTSTAMP:${f(hoyClave(), "00:00")}`,
    `DTSTART:${f(c.fecha, c.hora)}`, `DTEND:${f(c.fecha, aHora(aMin(c.hora)+durCita(c)))}`,
    `SUMMARY:${nombreCita(c)} · ${SALON.nombre}`, `LOCATION:${SALON.direccion.replace(/,/g,"\\,")}`,
    `DESCRIPTION:Si no puedes venir avísame por WhatsApp al ${SALON.telefonoVisible}`,
    "BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:Mañana tienes cita en La Ratita Presumida","END:VALARM",
    "BEGIN:VALARM","TRIGGER:-PT2H","ACTION:DISPLAY","DESCRIPTION:En 2 horas tienes cita en La Ratita Presumida","END:VALARM",
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], {type:"text/calendar"}));
  a.download = "cita-la-ratita.ics"; document.body.appendChild(a); a.click(); a.remove();
  toast("Ábrelo para guardarla en tu calendario");
}

/* ---------- Avisos al móvil de Rocío con la app ntfy (aunque tenga la agenda cerrada) ----------
   Rocío instala la app "ntfy" y se suscribe al tema NTFY_TEMA. El tema se ve en el código,
   así que el aviso NUNCA lleva nombres ni teléfonos: solo tratamiento, día y hora. */
const NTFY_TEMA = "ratita-avisos-2d7t5j96lbizkw";
function avisarRocio(tipo, c){
  if (!NTFY_TEMA || typeof alAvisoCita === "function") return;   // desde la agenda no hace falta avisarse a sí misma
  const cuando = `${fechaLarga(c.fecha)} a las ${c.hora}`;
  const msg = tipo === "cancelada"
    ? {title: "❌ Cita cancelada", message: `${nombreCita(c)} · ${cuando}`, tags: ["x"]}
    : c.estado === "pago"
      ? {title: "💸 Nueva solicitud (pendiente de Bizum)", message: `${nombreCita(c)} · ${cuando}`, tags: ["moneybag"]}
      : {title: "📅 Nueva cita", message: `${nombreCita(c)} · ${cuando}`, tags: ["calendar"]};
  try {
    fetch("https://ntfy.sh/", {method: "POST", keepalive: true,
      body: JSON.stringify({topic: NTFY_TEMA, ...msg, priority: 4, click: new URL("agenda.html", location.href).href})}).catch(() => {});
  } catch(e){}
}
function cancelarCita(id){
  const c = citas.find(x => x.id === id), s = serv(c.servicio);
  confirmar("¿Cancelar esta cita?", `${esc(nombreCita(c))} · ${fechaLarga(c.fecha)} a las ${c.hora}`, "Sí, cancelar", () => {
    c.estado = "cancelada";
    if (typeof alAvisoCita === "function") c.canceladaPor = "salon";   // desde la agenda (la clienta solo puede cambiar el estado)
    guardarCitas(); render(); toast("Cita cancelada");
    avisarRocio("cancelada", c);
  });
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
