const $ = (s, r = document) => r.querySelector(s);
const app = $("#app"), LLAVE = "cumple-adriana-v1";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------- estado ---------- */
const NUEVO = () => ({ retos: [0, 0, 0, 0], abiertos: [0, 0, 0, 0], reclamados: [0, 0, 0, 0], restaurante: null, sonido: true });
let E = NUEVO();
try { E = { ...E, ...JSON.parse(localStorage.getItem(LLAVE) || "{}") }; } catch {}
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(E)); } catch {} };
const libre = (i) => i === 0 || !!E.abiertos[i - 1];
const todos = () => E.abiertos.every(Boolean);
const regalo = (i) => {
  const r = CUMPLE.regalos[i];
  return {
    ...r,
    titulo: r.titulo || "Regalo sorpresa",
    detalle: r.detalle || (r.titulo ? "" : `Este vale se cambia por un regalo de verdad. Muéstraselo a ${CUMPLE.de} para que te lo entregue.`),
  };
};
const wa = (t) => "https://wa.me/?text=" + encodeURIComponent(t);

/* ---------- confeti de perforadora, a 12 cuadros por segundo ---------- */
const Confeti = (() => {
  const cv = $("#confeti"), g = cv.getContext("2d"), col = [...TINTAS, "#FFE800", "#FF3D5A"];
  let ps = [], corriendo = false, ultimo = 0;
  function cuadro(t) {
    if (!ps.length) { corriendo = false; g.clearRect(0, 0, cv.width, cv.height); return; }
    requestAnimationFrame(cuadro);
    if (t - ultimo < 1000 / 12) return;
    ultimo = t;
    const d = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(innerWidth * d) || cv.height !== Math.round(innerHeight * d)) { cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    ps = ps.filter((p) => {
      p.vy += 2.4; p.vx *= 0.94; p.vy *= 0.95; p.x += p.vx; p.y += p.vy; p.a += p.va;
      if (p.y > innerHeight + 20) return false;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c;
      if (p.r) { g.beginPath(); g.ellipse(0, 0, p.s, p.s * Math.abs(Math.cos(p.a)) + 1, 0, 0, 7); g.fill(); }
      else g.fillRect(-p.s, -p.s / 2, p.s * 2, p.s);
      g.restore();
      return true;
    });
  }
  function lanzar(x, y, n = 60, fuerza = 16) {
    if (quieto()) return;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = fuerza * (0.3 + Math.random());
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - fuerza * 0.7, a: Math.random() * 6, va: Math.random() - 0.5, s: 4 + Math.random() * 5, r: Math.random() < 0.6, c: col[Math.floor(Math.random() * col.length)] });
    }
    if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
  }
  return { lanzar, fiesta() { lanzar(innerWidth * 0.2, innerHeight * 0.45, 70, 26); lanzar(innerWidth * 0.8, innerHeight * 0.45, 70, 26); } };
})();

/* ---------- aviso ---------- */
let tAviso = 0;
function avisar(t) {
  const a = $("#aviso");
  a.textContent = t; a.classList.add("ver");
  clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver"), 2600);
}

/* ---------- vistas ---------- */
let limpiar = null;
const ir = (h) => { if (location.hash === h) ver(); else location.hash = h; };
const volver = `<a class="volver" href="#">Volver a los sobres</a>`;

function portada() {
  const n = E.abiertos.filter(Boolean).length, r = E.restaurante != null ? CUMPLE.restaurantes[E.restaurante] : null;
  const intro = todos() ? "Ya abriste los cuatro sobres. Puedes volver a ver tus regalos cuando quieras."
    : n ? `Llevas ${n} de 4. Te ${4 - n === 1 ? "queda un sobre" : `quedan ${4 - n} sobres`} por abrir.`
    : "Hay cuatro sobres para ti, cada uno con un regalo. Para abrirlos tienes que superar un reto.";
  app.innerHTML = `<div class="portada">
    <header class="tapa">${trama()}
      <p class="fecha">${CUMPLE.fechaLarga}</p>
      <h1 tabindex="-1"><span class="feliz">Feliz cumpleaños,</span>
      <button type="button" class="nombre" id="nombre" aria-label="${CUMPLE.nombre}. Toca para que suene una nota">${CUMPLE.nombre}</button></h1>
      <p class="intro">${intro}</p>
      ${todos() ? `<a class="btn" href="#final">Leer la carta final</a>` : ""}
    </header>
    <ol class="pila">${[0, 1, 2, 3].map((i) => {
      const abierto = E.abiertos[i], ok = libre(i);
      const pie = abierto ? (E.reclamados[i] ? "Reclamado" : "Ver regalo") : !ok ? `Primero abre el sobre ${i}` : E.retos[i] ? "Listo para abrir" : NOMBRES_RETO[i];
      return `<li><button type="button" class="sobre ${abierto ? "abierto" : ok ? "turno" : "cerrado"}" data-i="${i}" aria-label="Sobre ${i + 1}. ${pie}">
        ${abierto ? sobreAbierto(i) : sobreCerrado(i)}<span class="cinta">${pie}</span></button></li>`;
    }).join("")}
    <li><a class="postal" href="#cena"><span class="postal-t">${r ? esc(r.nombre) : "¿Dónde vamos a comer?"}</span>
      <span class="postal-d">${r ? "Elegiste este restaurante. Toca para cambiarlo." : "Este no tiene reto: elige tú o deja que decida la ruleta."}</span></a></li></ol>
    ${n || E.retos[0] || r ? `<button type="button" class="enlace reinicio" id="reinicio">Empezar de nuevo</button>` : ""}
  </div>`;
  $("#nombre").onclick = (e) => {
    Sonido.despertar();
    setTimeout(() => Sonido.siguienteNota(), 30);
    const b = e.currentTarget, q = b.getBoundingClientRect();
    b.classList.remove("salta"); void b.offsetWidth; b.classList.add("salta");
    Confeti.lanzar(e.clientX || q.left + q.width / 2, e.clientY || q.top + q.height / 2, 14, 12);
  };
  app.querySelectorAll(".sobre").forEach((b) => (b.onclick = () => {
    const i = +b.dataset.i;
    if (!libre(i)) {
      Sonido.no(); b.classList.remove("no"); void b.offsetWidth; b.classList.add("no");
      return avisar(`Este se abre después del sobre ${i}.`);
    }
    ir(E.abiertos[i] ? `#vale-${i + 1}` : E.retos[i] ? `#sobre-${i + 1}` : `#reto-${i + 1}`);
  }));
  if ($("#reinicio")) $("#reinicio").onclick = () => {
    if (!confirm("Se borra el avance y los sobres se cierran otra vez. ¿Empezar de nuevo?")) return;
    E = { ...NUEVO(), sonido: E.sonido }; guardar(); ver();
  };
}

function reto(i) {
  app.innerHTML = `<section class="reto" style="--c:${TINTAS[i]}">${volver}
    <p class="paso">Reto ${i + 1} de 4</p><h1 tabindex="-1">${NOMBRES_RETO[i]}</h1><p class="ayuda">${Retos[i].ayuda}</p>
    <p class="mensaje" aria-live="polite"></p><div class="zona z${i + 1}"></div></section>`;
  const m = $(".mensaje");
  let hecho = false;
  return Retos[i].iniciar($(".zona"), () => {
    if (hecho) return;
    hecho = true; E.retos[i] = 1; guardar();
    Sonido.victoria(); Confeti.fiesta();
    const d = document.createElement("div");
    d.className = "logro";
    d.innerHTML = `<div class="logro-c"><p class="logro-t">¡Reto superado!</p><p>El sobre ${i + 1} es tuyo.</p><a class="btn" href="#sobre-${i + 1}">Abrir el sobre ${i + 1}</a></div>`;
    $(".reto").appendChild(d); $(".btn", d).focus();
  }, (t) => { m.textContent = t; m.classList.remove("cambia"); void m.offsetWidth; m.classList.add("cambia"); });
}

/* Rasgar el sobre con el dedo */
function sobre(i) {
  const b = borde(i + 1);
  app.innerHTML = `<section class="abrir" style="--c:${TINTAS[i]}">${volver}
    <h1 tabindex="-1">Rasga el sobre</h1><p class="ayuda">Pon el dedo en la lengüeta y arrástralo hacia la derecha.</p>
    <svg class="rasgable" viewBox="-6 -70 372 316" role="img" aria-label="Sobre ${i + 1}, cerrado">
      <defs><clipPath id="cf"><polygon points="${clipAbajo(b)}"/></clipPath><clipPath id="cd"><polygon id="pd"/></clipPath><clipPath id="ci"><polygon id="pi"/></clipPath>
      <g id="arte">${arteSobre(i)}</g></defs>
      <rect y="30" width="360" height="208" fill="${SOMBRAS[i]}"/>
      <g id="carta"><rect x="20" y="44" width="320" height="186" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.6"/>
        <text x="42" y="92" font-family="Times New Roman,Times,serif" font-weight="700" font-style="italic" font-size="42" fill="${TINTA}">Regalo ${i + 1}</text></g>
      <g clip-path="url(#cf)"><use href="#arte"/></g>
      <g id="der"><g clip-path="url(#cd)"><use href="#arte"/></g></g>
      <g id="izq"><g clip-path="url(#ci)"><use href="#arte"/></g></g>
      <g id="lengua"><path d="M-2-4H46L62 17 46 38H-2Z" fill="#FFE800" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 17H38M29 8l10 9-10 9" fill="none" stroke="${TINTA}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>
    </svg>
    <button type="button" class="enlace" id="solo">Abrirlo sin arrastrar</button></section>`;
  const svg = $(".rasgable"), pd = $("#pd"), pi = $("#pi"), izq = $("#izq"), der = $("#der"), len = $("#lengua"), carta = $("#carta");
  let p = 0, arr = false, fin = false, dx = 0, sono = 0, vivo = true;
  const ts = [];
  function pintar() {
    const x = p * 360, q = Math.round(x / 6) * 6;
    pd.setAttribute("points", clipArriba(b, q, 366)); pi.setAttribute("points", clipArriba(b, -6, Math.max(-5, q)));
    izq.setAttribute("transform", `rotate(${(Math.min(1, p * 1.4) * 16).toFixed(1)} ${q} 38)`);
    len.setAttribute("transform", `translate(${Math.min(q, 302)} 0)`);
    if (Math.abs(p - sono) > 0.035) { sono = p; Sonido.rasgar(); }
    if (p > 0.93) terminar();
  }
  const X = (e) => { const r = svg.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 372 - 6; };
  const Y = (e) => { const r = svg.getBoundingClientRect(); return ((e.clientY - r.top) / r.height) * 316 - 70; };
  svg.addEventListener("pointerdown", (e) => {
    if (fin || Y(e) > 78) return;
    const x = X(e), t = p * 360;
    if (x < t - 40 || x > t + 100) return avisar("Empieza desde la lengüeta amarilla.");
    arr = true; dx = x - t; try { svg.setPointerCapture(e.pointerId); } catch {}
  });
  svg.addEventListener("pointermove", (e) => {
    if (!arr || fin) return;
    // la lengüeta mide 60: el rasgado termina cuando llega al borde
    const x = X(e), np = Math.min(1, (x - dx) / 296);
    if (np > p) { p = np; pintar(); }
  });
  const soltar = () => (arr = false);
  svg.addEventListener("pointerup", soltar); svg.addEventListener("pointercancel", soltar);
  $("#solo").onclick = () => {
    if (fin) return;
    const t = setInterval(() => { p = Math.min(1, p + 0.08); pintar(); if (fin || !vivo) clearInterval(t); }, 80);
    ts.push(t);
  };
  function terminar() {
    if (fin) return;
    fin = true; arr = false;
    E.abiertos[i] = 1; guardar();
    svg.setAttribute("aria-label", `Sobre ${i + 1}, abierto`);
    $("#solo").style.visibility = "hidden";
    der.style.display = len.style.display = "none";
    pi.setAttribute("points", clipArriba(b, -6, 366));
    let k = 0;
    const cae = setInterval(() => {
      k++;
      izq.setAttribute("transform", `translate(${k * 14} ${-14 + k * k * 5}) rotate(${16 + k * 9} 180 20)`);
      if (k > 11) { clearInterval(cae); izq.style.display = "none"; }
    }, 80);
    ts.push(cae);
    ts.push(setTimeout(() => {
      Sonido.papel();
      let c = 0;
      const sube = setInterval(() => { c++; carta.setAttribute("transform", `translate(0 ${-c * 16}) rotate(${c % 2 ? 0.8 : -0.8} 180 130)`); if (c >= 6) clearInterval(sube); }, 85);
      ts.push(sube);
    }, 450));
    ts.push(setTimeout(() => { if (vivo) { Confeti.fiesta(); Sonido.victoria(); recien = true; location.replace(`#vale-${i + 1}`); } }, 1450));
  }
  pintar();
  return () => { vivo = false; ts.forEach((t) => { clearTimeout(t); clearInterval(t); }); };
}

let recien = false;
function vale(i) {
  const r = regalo(i), rec = E.reclamados[i];
  app.innerHTML = `<section class="vista-vale ${recien ? "llega" : ""}" style="--c:${TINTAS[i]}">${volver}
    <article class="vale"><p class="paso">Regalo ${i + 1} de 4</p><h1 tabindex="-1">${esc(r.titulo)}</h1>
      <p class="vale-d">${esc(r.detalle)}</p>
      ${r.datos ? `<dl>${r.datos.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>` : ""}
      <p class="firma">Para ${esc(CUMPLE.nombreCompleto)}<br>De ${esc(CUMPLE.de)}</p>
      <div class="sello ${rec ? "puesto" : ""}" ${rec ? "" : "hidden"}>Reclamado<small>${rec ? new Date(rec).toLocaleDateString("es-CO", { day: "numeric", month: "long" }) : ""}</small></div>
    </article>
    <div class="acciones">${
      rec
        ? `${(r.enlaces || []).map((l, k) => `<a class="${k ? "enlace" : "btn"}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.texto)}</a>`).join("")}
           <a class="${r.enlaces ? "enlace" : "btn"}" target="_blank" rel="noopener" href="${wa(`Reclamo mi regalo ${i + 1}: ${r.titulo}. Firma: ${CUMPLE.nombre}`)}">Avisarle a ${esc(CUMPLE.de)} por WhatsApp</a>
           ${i < 3 ? (E.abiertos[i + 1] ? "" : `<a class="enlace" href="#${E.retos[i + 1] ? "sobre" : "reto"}-${i + 2}">Ir al reto ${i + 2}</a>`) : `<a class="enlace" href="#final">Leer la carta final</a>`}`
        : `<button type="button" class="btn" id="reclamar">Reclamar regalo</button>`
    }</div></section>`;
  recien = false;
  if (!rec) $("#reclamar").onclick = () => {
    E.reclamados[i] = Date.now(); guardar();
    vale(i);
    $(".sello").classList.add("cae");
    setTimeout(() => { Sonido.sello(); $(".vale")?.classList.add("golpeado"); }, 160);
    $(".vista-vale .acciones .btn").focus({ preventScroll: true });
  };
}

function cena() {
  const R = CUMPLE.restaurantes;
  app.innerHTML = `<section class="cena">${volver}<h1 tabindex="-1">¿Dónde vamos a comer?</h1>
    <p class="ayuda">Elige el que más se te antoje. Si no te decides, gira la ruleta.</p>
    <div class="cena-g"><div class="rueda">${ruleta()}<button type="button" class="btn" id="girar">Girar la ruleta</button></div>
    <fieldset><legend>Restaurantes</legend>${R.map((r, k) => `<div class="rest" style="--c:${COL_RULETA[k]}"><label><input type="radio" name="rest" value="${k}" ${E.restaurante === k ? "checked" : ""}><span><b>${esc(r.nombre)}</b><em>${esc(r.tipo)}</em></span></label>
      <a class="enlace" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.mapa)}" aria-label="Ver ${esc(r.nombre)} en el mapa">Mapa</a></div>`).join("")}
      <div id="elegido" aria-live="polite"></div></fieldset></div></section>`;
  const disco = $("#disco");
  let ang = 0, girando = false, raf = 0;
  function mostrar() {
    if (E.restaurante == null) return;
    const r = R[E.restaurante];
    $("#elegido").innerHTML = `<p><b>${esc(r.nombre)}</b>, listo. Ahora falta la reserva.</p><a class="btn" target="_blank" rel="noopener" href="${wa(`Quiero ir a comer a ${r.nombre}. ¿Haces la reserva?`)}">Decirle a ${esc(CUMPLE.de)}</a>`;
  }
  function elegir(k) { E.restaurante = k; guardar(); app.querySelectorAll("[name=rest]")[k].checked = true; mostrar(); }
  app.querySelectorAll("[name=rest]").forEach((x) => (x.onchange = () => { if (!girando) { Sonido.tic(); elegir(+x.value); } }));
  mostrar();
  $("#girar").onclick = (e) => {
    if (girando) return;
    girando = true; e.currentTarget.disabled = true;
    const k = Math.floor(Math.random() * R.length), sec = 360 / R.length;
    const meta = Math.ceil(ang / 360) * 360 + 360 * 5 - (k * sec + sec * (0.2 + Math.random() * 0.6)), ini = ang, dur = quieto() ? 300 : 4200;
    let t0 = 0, u = 0, marca = 0;
    (function cuadro(t) {
      raf = requestAnimationFrame(cuadro);
      if (!t) return;
      t0 ||= t;
      const f = Math.min(1, (t - t0) / dur);
      if (t - u < 1000 / 14 && f < 1) return;
      u = t; ang = ini + (meta - ini) * (1 - (1 - f) ** 3);
      disco.setAttribute("transform", `rotate(${ang.toFixed(1)})`);
      const m = Math.floor(ang / 30); if (m !== marca) { marca = m; Sonido.tic(); }
      if (f < 1) return;
      cancelAnimationFrame(raf); girando = false; $("#girar").disabled = false;
      elegir(k); Sonido.victoria(); Confeti.fiesta(); avisar(`¡Nos vamos para ${R[k].nombre}!`);
    })();
  };
  return () => cancelAnimationFrame(raf);
}

function final() {
  const r = E.restaurante != null ? CUMPLE.restaurantes[E.restaurante].nombre : null;
  app.innerHTML = `<section class="final">${volver}<article class="vale carta-final"><h1 tabindex="-1">Feliz cumpleaños</h1>
    ${CUMPLE.mensajeFinal.map((p) => `<p class="vale-d">${esc(p)}</p>`).join("")}<p class="firma">${esc(CUMPLE.de)}</p></article>
    <div class="acciones"><button type="button" class="btn" id="cancion">Tocar el Feliz cumpleaños</button></div>
    <h2>Tus regalos</h2><ul class="lista">${[0, 1, 2, 3].map((i) => `<li style="--c:${TINTAS[i]}"><a href="#vale-${i + 1}">${esc(regalo(i).titulo)}</a></li>`).join("")}
    <li style="--c:#FFE800"><a href="#cena">${r ? `Comida en ${esc(r)}` : "Elegir dónde vamos a comer"}</a></li></ul></section>`;
  Confeti.fiesta();
  const ts = [];
  $("#cancion").onclick = (e) => {
    const b = e.currentTarget; b.disabled = true;
    Sonido.despertar();
    ts.push(setTimeout(() => {
      const d = Sonido.cancion();
      for (let k = 0; k < d; k += 1.7) ts.push(setTimeout(() => Confeti.lanzar(innerWidth * Math.random(), innerHeight * 0.4, 30, 20), k * 1000));
      ts.push(setTimeout(() => (b.disabled = false), d * 1000));
    }, 60));
  };
  return () => ts.forEach(clearTimeout);
}

/* ---------- rutas ---------- */
function ver() {
  if (limpiar) limpiar();
  limpiar = null;
  const [, v, n] = location.hash.match(/^#(reto|sobre|vale)-([1-4])$/) || [], i = n - 1;
  document.body.style.setProperty("--fondo", "");
  if (v === "reto" && libre(i) && !E.abiertos[i]) limpiar = reto(i);
  else if (v === "sobre" && libre(i) && E.retos[i] && !E.abiertos[i]) limpiar = sobre(i);
  else if (v === "vale" && E.abiertos[i]) vale(i);
  else if (location.hash === "#cena") limpiar = cena();
  else if (location.hash === "#final" && todos()) limpiar = final();
  else { if (location.hash) history.replaceState(null, "", location.pathname + location.search); portada(); }
  scrollTo(0, 0);
  if (ver.ya) $("h1")?.focus({ preventScroll: true });
  ver.ya = true;
}
addEventListener("hashchange", ver);
addEventListener("pointerdown", () => Sonido.despertar());
addEventListener("keydown", () => Sonido.despertar());

const bs = $("#sonido");
const pintarSonido = () => { Sonido.on = E.sonido; bs.textContent = `Sonido: ${E.sonido ? "sí" : "no"}`; bs.setAttribute("aria-pressed", E.sonido); };
bs.onclick = () => { E.sonido = !E.sonido; guardar(); pintarSonido(); };
pintarSonido();
ver();
