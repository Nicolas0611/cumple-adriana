/* Retos de la vida real (grabarse, llamar, bailar) y los dos más difíciles. */
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* GRABARSE DICIENDO UNA FRASE ---------------------------------------- */
Retos.grabarse = {
  nombre: "Dilo frente a la cámara",
  ayuda: "Grábate diciendo esta frase con todo el drama de una novela. El video no se sube a ninguna parte.",
  iniciar(zona, listo, mensaje) {
    const frases = CUMPLE.frases;
    let f = 0, stream = null, rec = null, url = null, vivo = true, reloj = 0, blob = null;
    zona.innerHTML = `<blockquote class="frase"></blockquote>
      <div class="camara" hidden><video playsinline muted></video><b class="cuenta" hidden></b></div>
      <div class="acciones"></div>`;
    const frase = zona.querySelector(".frase"), caja = zona.querySelector(".camara"), v = zona.querySelector("video"), cuenta = zona.querySelector(".cuenta"), acc = zona.querySelector(".acciones");
    const pintarFrase = () => (frase.textContent = `“${frases[f]}”`);
    pintarFrase();
    const apagar = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; v.srcObject = null; Sonido.microfono(false); };
    function inicio() {
      caja.hidden = true;
      acc.innerHTML = `<button class="btn" id="prender" type="button">Prender la cámara</button><button class="enlace" id="otra" type="button">Quiero otra frase</button>`;
      acc.querySelector("#otra").onclick = () => { f = (f + 1) % frases.length; pintarFrase(); Sonido.tic(); };
      acc.querySelector("#prender").onclick = prender;
    }
    async function prender(e) {
      e.currentTarget.disabled = true;
      if (!window.MediaRecorder || !navigator.mediaDevices) return conCelular();
      Sonido.microfono(true);
      let s;
      try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 720 } }, audio: true }); }
      catch { Sonido.microfono(false); if (vivo) conCelular(); return; }
      if (!vivo) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;
      caja.hidden = false; caja.classList.add("espejo");
      v.controls = false; v.muted = true; v.removeAttribute("src"); v.srcObject = stream; v.play().catch(() => {});
      mensaje("Ensaya la cara. Cuando quieras, graba.");
      acc.innerHTML = `<button class="btn" id="grabar" type="button">Grabar</button>`;
      acc.querySelector("#grabar").onclick = grabar;
    }
    async function grabar(e) {
      e.currentTarget.disabled = true;
      for (const n of [3, 2, 1]) { cuenta.hidden = false; cuenta.textContent = n; await espera(700); if (!vivo) return; }
      cuenta.hidden = true;
      const tipo = ["video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
      const partes = [];
      try { rec = new MediaRecorder(stream, tipo ? { mimeType: tipo } : undefined); rec.start(); }
      catch { apagar(); return conCelular(); }
      rec.ondataavailable = (x) => x.data.size && partes.push(x.data);
      rec.onstop = () => { clearInterval(reloj); if (vivo) { const t = (rec.mimeType || "video/mp4").split(";")[0]; apagar(); mostrar(new Blob(partes, { type: t })); } };
      caja.classList.add("grabando");
      let s = 15;
      acc.innerHTML = `<button class="btn" id="parar" type="button">Parar (15)</button>`;
      const b = acc.querySelector("#parar");
      const parar = () => { caja.classList.remove("grabando"); if (rec.state !== "inactive") rec.stop(); };
      b.onclick = parar;
      mensaje("¡Acción! Dilo con sentimiento.");
      reloj = setInterval(() => { b.textContent = `Parar (${--s})`; if (s <= 0) parar(); }, 1000);
    }
    function mostrar(x) {
      blob = x;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      caja.hidden = false; caja.classList.remove("espejo");
      v.srcObject = null; v.src = url; v.muted = false; v.controls = true;
      v.play().catch(() => {});
      mensaje("¡Qué actriz! Mírate.");
      const ext = blob.type.includes("webm") ? "webm" : blob.type.includes("quicktime") ? "mov" : "mp4";
      const archivo = new File([blob], `adriana-cumple.${ext}`, { type: blob.type });
      const puede = !!(navigator.canShare && navigator.canShare({ files: [archivo] }));
      acc.innerHTML = `<button class="btn" id="ok" type="button">Quedó perfecto</button>
        ${puede ? `<button class="enlace" id="mandar" type="button">Compartir el video</button>` : `<a class="enlace" href="${url}" download="${archivo.name}">Guardar el video</a>`}
        <button class="enlace" id="repetir" type="button">Grabar otra vez</button>`;
      if (puede) acc.querySelector("#mandar").onclick = () => navigator.share({ files: [archivo] }).catch(() => {});
      acc.querySelector("#ok").onclick = () => { v.pause(); listo(); };
      acc.querySelector("#repetir").onclick = () => { v.pause(); inicio(); };
    }
    /* Sin permiso de cámara: se abre la cámara normal del celular. */
    function conCelular() {
      caja.hidden = true;
      mensaje("Usemos la cámara de tu celular.");
      acc.innerHTML = `<label class="btn">Abrir la cámara<input type="file" accept="video/*" capture="user" class="oculto"></label><button class="enlace" id="yo" type="button">Ya lo dije en voz alta</button>`;
      acc.querySelector("input").onchange = (e) => e.target.files[0] && mostrar(e.target.files[0]);
      acc.querySelector("#yo").onclick = listo;
    }
    inicio();
    return () => { vivo = false; clearInterval(reloj); if (rec && rec.state !== "inactive") rec.stop(); apagar(); v.pause(); if (url) URL.revokeObjectURL(url); };
  },
};

/* LLAMAR Y HACER UNA PILATUNA ---------------------------------------- */
Retos.llamada = {
  nombre: "Haz una pilatuna",
  ayuda: "Llama a alguien de confianza y hazle una pilatuna. Escoge cuál, léela bien y no te rías.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `<div class="pilatunas">${CUMPLE.pilatunas.map((p, k) => `<button type="button" class="pilatuna" data-k="${k}"><b>${p.titulo}</b><span>${p.guion}</span></button>`).join("")}</div>`;
    zona.querySelectorAll(".pilatuna").forEach((b) => (b.onclick = () => {
      const p = CUMPLE.pilatunas[+b.dataset.k];
      Sonido.tic();
      mensaje("Sal a llamar y vuelve a esta página cuando cuelgues.");
      zona.innerHTML = `<div class="libreto"><b>${p.titulo}</b><p>${p.guion}</p><p class="nota">Al final cuéntale que era tu reto de cumpleaños.</p></div>
        <div class="acciones"><p class="nota">Cuando cuelgues, ¿cómo te fue?</p><button type="button" class="btn" id="cayo">¡Cayó redondito!</button><button type="button" class="enlace" id="no">Me descubrieron</button><button type="button" class="enlace" id="otra">Escoger otra pilatuna</button></div>`;
      zona.querySelector("#cayo").onclick = () => { mensaje("¡Qué malvada!"); listo(); };
      zona.querySelector("#no").onclick = () => { mensaje("La intención es lo que cuenta."); listo(); };
      zona.querySelector("#otra").onclick = () => ver();
      scrollTo(0, 0);
    }));
    return () => {};
  },
};

/* BAILAR Y QUEDARSE COMO ESTATUA ------------------------------------- */
Retos.estatua = {
  nombre: "Baila y… ¡estatua!",
  ayuda: "Baila con el celular en la mano mientras suene la música. Cuando pare, quédate quieta como una estatua. Son cuatro rondas.",
  iniciar(zona, listo, mensaje) {
    const RONDAS = 4;
    zona.innerHTML = `<div class="pista" role="img" aria-label="Bailarina">${bailarina()}</div>
      <div class="rondas" aria-label="Rondas">${"<i></i>".repeat(RONDAS)}</div>
      <div class="acciones"><button class="btn" id="bailar" type="button">Que suene la música</button></div>`;
    const pista = zona.querySelector(".pista"), puntos = [...zona.querySelectorAll(".rondas i")];
    let fase = "nada", ronda = 0, mov = 0, desde = 0, dura = 0, prev = null, sensor = false, paso = 0, reloj = 0, tFin = 0, ultimo = 0;
    const poner = (f, txt) => { fase = f; desde = performance.now(); pista.dataset.fase = f; if (txt) mensaje(txt); };
    function bailar() {
      mov = 0; dura = 4200 + Math.random() * 3800;
      poner("baila", ronda === RONDAS - 1 ? "¡Última! Con toda la cadera." : ["¡A bailar!", "¡Otra vez, muévete!", "¡Más sabor!"][ronda] || "¡A bailar!");
    }
    function moverse(fuerza) {
      const t = performance.now();
      if (fase === "baila") { if (t - ultimo > 140) { ultimo = t; mov++; } }
      else if (fase === "estatua" && t - desde > 1000 && fuerza > 7) { Sonido.no(); poner("fallo", "¡Te vi moverte! Esa ronda se repite."); }
    }
    function sensorMov(e) {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a || a.x == null) return;
      sensor = true;
      if (prev) { const d = Math.abs(a.x - prev.x) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z); if (d > 6) moverse(d); }
      prev = { x: a.x, y: a.y, z: a.z };
    }
    pista.addEventListener("pointerdown", () => { if (!sensor) moverse(99); });
    zona.querySelector("#bailar").onclick = async (e) => {
      e.currentTarget.disabled = true;
      Sonido.despertar();
      try { if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission(); } catch {}
      if (!zona.isConnected) return;
      window.addEventListener("devicemotion", sensorMov);
      const acc = zona.querySelector(".acciones"); acc.innerHTML = "";
      bailar();
      setTimeout(() => { if (!sensor && zona.isConnected) acc.innerHTML = `<p class="nota">Toca a la bailarina al ritmo de la música y suéltala cuando pare.</p>`; }, 1500);
      reloj = setInterval(() => {
        const t = performance.now() - desde;
        if (fase === "baila") {
          Sonido.cumbia(paso++);
          if (t > dura && mov >= 8) { Sonido.estatua(); poner("estatua", "¡ESTATUA! No muevas ni un dedo."); }
          else if (t > dura + 2500 && mov < 8) mensaje("¡Baila! La música no para hasta que te muevas.");
        } else if (fase === "estatua" && t > 3800) {
          puntos[ronda++].classList.add("hecha");
          Sonido.chispa();
          if (ronda === RONDAS) { poner("fin", "¡La reina de la pista!"); clearInterval(reloj); tFin = setTimeout(listo, 900); }
          else poner("pausa", "¡Perfecta!");
        } else if ((fase === "pausa" && t > 1100) || (fase === "fallo" && t > 1700)) bailar();
      }, 165);
    };
    return () => { clearInterval(reloj); clearTimeout(tFin); window.removeEventListener("devicemotion", sensorMov); };
  },
};

/* EQUILIBRIO: TRES NIVELES -------------------------------------------- */
const NIVELES = [
  { r: 56, seg: 4, amp: 0, vel: 0, huecos: [], viento: 26, texto: "Nivel 1. Lleva la pelota al círculo y sostenla." },
  { r: 47, seg: 6, amp: 58, vel: 0.5, huecos: [[76, 104], [244, 216]], viento: 40, texto: "Nivel 2. El círculo se mueve y hay huecos." },
  { r: 42, seg: 7, amp: 60, vel: 0.52, huecos: [[72, 100], [246, 82], [84, 240], [248, 226]], viento: 55, rafaga: 62, texto: "Nivel 3. Más huecos y viento. ¡Respira!" },
];
/* Un paso de física, separado del dibujo para poder probarlo solo. */
function pasoPelota(p, N, inc, dedo, dt, s) {
  p.mx = 160 + Math.sin(s * N.vel) * N.amp;
  p.my = 160 + Math.sin(s * N.vel * 1.3) * N.amp;
  // Si se demora o se cae mucho, el círculo crece un poquito.
  p.r = N.r + Math.min(26, Math.floor(s / 15) * 6 + (p.ayuda || 0));
  if (dedo) {
    p.vx += (dedo.x - p.x) * 13 * dt; p.vy += (dedo.y - p.y) * 13 * dt;
  } else if (inc) { p.vx += inc.x * 820 * dt; p.vy += inc.y * 820 * dt; }
  p.vx += Math.sin(s * 1.1) * N.viento * dt; p.vy += Math.cos(s * 0.83) * N.viento * dt;
  if (N.rafaga && s > p.prox) { const a = p.azar() * 6.283; p.vx += Math.cos(a) * N.rafaga; p.vy += Math.sin(a) * N.rafaga; p.prox = s + 3.6; p.soplo = true; }
  const freno = 1 - (dedo ? 1.7 : 1.5) * dt;
  p.vx *= freno; p.vy *= freno; p.x += p.vx * dt; p.y += p.vy * dt;
  if (p.x < 10 || p.x > 304 || p.y < 10 || p.y > 304) return "borde";
  if (N.huecos.some(([a, b], k) => k < p.huecos && Math.hypot(p.x - a, p.y - b) < 19)) return "hueco";
  p.dentro = Math.hypot(p.x - p.mx, p.y - p.my) < p.r - 6;
  p.tiempo = p.dentro ? p.tiempo + dt : Math.max(0, p.tiempo - dt * 0.6);
  return p.tiempo >= N.seg ? "listo" : "";
}
Retos.equilibrio = {
  nombre: "Mantén el equilibrio",
  ayuda: "Pon el celular acostado en la palma e inclínalo para mover la pelota. Son tres niveles y, si se cae, repites el nivel.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `${tapete()}<div class="rondas" aria-label="Niveles"><i></i><i></i><i></i></div>
      <div class="barra" role="progressbar" aria-label="Equilibrio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${"<i></i>".repeat(20)}</div>
      <div class="acciones"><button class="btn" id="empezar" type="button">Empezar</button></div>`;
    const q = (s) => zona.querySelector(s), svg = q(".tapete"), pelota = q("#pelota"), giro = q("#giro"), meta = q("#meta"), huecos = q("#huecos"), aro = q("#aro");
    const barra = q(".barra"), cubos = [...barra.children], puntos = [...zona.querySelectorAll(".rondas i")];
    const nueva = () => ({ x: 160, y: 160, vx: 0, vy: 0, mx: 160, my: 160, tiempo: 0, prox: 3, huecos: 9, azar: Math.random });
    let nivel = 0, caidas = 0, p = nueva(), modo = null, base = null, inc = null, dedo = null, t0 = 0, antes = 0, raf = 0, fin = false, pausa = false, tSensor = 0, tFin = 0, eraDentro = false;
    p.x = 80; p.y = 90;
    const dibujar = () => {
      pelota.setAttribute("transform", `translate(${p.x.toFixed(0)} ${p.y.toFixed(0)})`);
      giro.setAttribute("transform", `rotate(${(p.x * 2).toFixed(0)})`);
      meta.setAttribute("transform", `translate(${p.mx.toFixed(0)} ${p.my.toFixed(0)})`);
      if (p.r) aro.setAttribute("r", p.r);
      const n = Math.round((p.tiempo / NIVELES[nivel].seg) * 20);
      cubos.forEach((c, k) => c.classList.toggle("llena", k < n));
      barra.setAttribute("aria-valuenow", Math.min(100, n * 5));
    };
    function montar() {
      const N = NIVELES[nivel], n = p.huecos;
      aro.setAttribute("r", N.r);
      huecos.innerHTML = N.huecos.slice(0, n).map(([x, y]) => `<circle cx="${x + 3}" cy="${y + 3}" r="24" fill="#5A3FB0"/><circle cx="${x}" cy="${y}" r="24" fill="${TINTA}"/>`).join("");
      dibujar();
    }
    montar();
    function arrancar(n, txt) {
      p = nueva(); p.huecos = n; p.ayuda = Math.min(18, caidas * 3); t0 = antes = 0; inc = null; dedo = null; pausa = false; eraDentro = false;
      if (nivel === 0) { p.x = 80; p.y = 90; }
      montar(); mensaje(txt);
    }
    // Gravedad proyectada sobre la pantalla: funciona igual en iPhone y Android.
    function inclinar(e) {
      if (e.beta == null || e.gamma == null) return;
      const b = (e.beta * Math.PI) / 180, g = (e.gamma * Math.PI) / 180, v = { x: Math.cos(b) * Math.sin(g), y: Math.sin(b) };
      if (modo === "espera") modo = "inclinar";
      base ||= v; // la posición de la mano al empezar cuenta como plana
      inc = { x: v.x - base.x, y: v.y - base.y };
    }
    function conDedo() {
      if (modo === "dedo" || fin) return;
      modo = "dedo"; q(".acciones").innerHTML = "";
      mensaje("Pon el dedo en el tapete: la pelota lo sigue, pero se resbala.");
    }
    const pos = (e) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 320, y: ((e.clientY - r.top) / r.height) * 320 }; };
    svg.addEventListener("pointerdown", (e) => { if (modo !== "dedo") return; try { svg.setPointerCapture(e.pointerId); } catch {} dedo = pos(e); });
    svg.addEventListener("pointermove", (e) => { if (dedo) dedo = pos(e); });
    const soltar = () => (dedo = null);
    svg.addEventListener("pointerup", soltar); svg.addEventListener("pointercancel", soltar);
    q("#empezar").onclick = async () => {
      q("#empezar").disabled = true;
      try { if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch {}
      if (!zona.isConnected) return;
      modo = "espera";
      window.addEventListener("deviceorientation", inclinar);
      mensaje(NIVELES[0].texto);
      q(".acciones").innerHTML = `<div class="fila"><button class="enlace" id="nivelar" type="button">Nivelar otra vez</button><button class="enlace" id="condedo" type="button">Usar el dedo</button></div>`;
      q("#condedo").onclick = conDedo;
      q("#nivelar").onclick = () => { base = null; p.vx = p.vy = 0; Sonido.tic(); };
      tSensor = setTimeout(() => { if (modo === "espera") conDedo(); }, 1200);
      raf = requestAnimationFrame(cuadro);
    };
    function cuadro(t) {
      if (fin) return;
      raf = requestAnimationFrame(cuadro);
      if (pausa || modo === "espera") { antes = 0; return; }
      if (!antes) { antes = t; t0 ||= t; return; }
      if (t - antes < 1000 / 30) return;
      const total = Math.min(0.25, (t - antes) / 1000), pasos = Math.ceil(total / 0.017);
      antes = t;
      let r = "";
      for (let k = 0; k < pasos && !r; k++) { p.s = (p.s || 0) + total / pasos; r = pasoPelota(p, NIVELES[nivel], modo === "inclinar" ? inc : null, modo === "dedo" ? dedo : null, total / pasos, p.s); }
      if (p.dentro !== eraDentro) { eraDentro = p.dentro; svg.classList.toggle("dentro", !!p.dentro); if (p.dentro) Sonido.tic(); }
      if (p.soplo) { p.soplo = false; Sonido.soplo(); svg.classList.remove("rafaga"); void svg.getBoundingClientRect(); svg.classList.add("rafaga"); }
      dibujar();
      if (r === "borde" || r === "hueco") {
        pausa = true; caidas++;
        Sonido.caida(); svg.classList.remove("dentro"); pelota.classList.add("cayo");
        mensaje(r === "borde" ? "¡Se salió del tapete! Otra vez." : "¡Se fue por el hueco! Otra vez.");
        // Ayuda discreta: cada tres caídas en un nivel, desaparece un hueco.
        const quedan = Math.max(0, NIVELES[nivel].huecos.length - Math.floor(caidas / 3));
        tFin = setTimeout(() => { pelota.classList.remove("cayo"); arrancar(quedan, NIVELES[nivel].texto); }, 1300);
      } else if (r === "listo") {
        puntos[nivel].classList.add("hecha"); caidas = 0; pausa = true; svg.classList.remove("dentro");
        if (nivel === 2) { fin = true; mensaje("¡Qué equilibrio, maestra!"); tFin = setTimeout(listo, 900); return; }
        nivel++; Sonido.chispa(); mensaje("¡Nivel superado!");
        tFin = setTimeout(() => arrancar(9, NIVELES[nivel].texto), 1200);
      }
    }
    return () => { fin = true; cancelAnimationFrame(raf); clearTimeout(tSensor); clearTimeout(tFin); window.removeEventListener("deviceorientation", inclinar); };
  },
};

/* MASCARILLA: TRES ACERTIJOS ------------------------------------------ */
Retos.mascarilla = {
  nombre: "Quítate la mascarilla",
  ayuda: "Resuelve tres acertijos para quitarle la mascarilla.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `<div class="rondas" aria-label="Acertijos"><i></i><i></i><i></i></div><div class="mesa"></div><div class="acciones"><button type="button" class="enlace" id="pista">Necesito una pista</button></div>`;
    const mesa = zona.querySelector(".mesa"), puntos = [...zona.querySelectorAll(".rondas i")], ts = [];
    const luego = (f, ms) => ts.push(setTimeout(f, ms));
    let pista = () => {};
    zona.querySelector("#pista").onclick = () => pista();
    const paso = (k, txt, sig) => { puntos[k].classList.add("hecha"); Sonido.chispa(); mensaje(txt); luego(sig, 1500); };

    /* 1. El pepino distinto */
    function distinto() {
      const N = 30, raro = Math.floor(Math.random() * N);
      let hecho = false;
      mensaje("Uno de estos pepinos es distinto. ¿Cuál?");
      mesa.innerHTML = `<div class="pepinos">${Array.from({ length: N }, (_, k) => `<button type="button" aria-label="Pepino ${k + 1}">${rodaja(k === raro ? 5 : 6, Math.floor(Math.random() * 6) * 60)}</button>`).join("")}</div>`;
      const bs = [...mesa.querySelectorAll("button")];
      bs.forEach((b, k) => (b.onclick = () => {
        if (hecho) return;
        if (k !== raro) { Sonido.no(); b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return mensaje("Ese es igual a los demás. Cuenta las semillas."); }
        hecho = true; b.classList.add("bien"); paso(0, "¡Ojo de águila! Le faltaba una semilla.", dormida);
      }));
      pista = () => { const f = Math.floor(raro / 5); bs.forEach((b, k) => (b.style.opacity = Math.floor(k / 5) === f ? 1 : 0.25)); mensaje("Está en esta fila. Cuenta las semillas."); };
    }

    /* 2. Despertarla: hay que sacar la luna de la ventana */
    function dormida() {
      let fallos = 0, hecho = false, ini = null, dx = 0, dy = 0;
      mensaje("Está profunda. Quítale los pepinos y despiértala.");
      mesa.innerHTML = `<div class="cuarto noche"><div class="ventana"><i class="sol"></i><button type="button" class="luna" aria-label="Luna">${luna()}</button></div>
        <div class="durmiente">${cara({ ojos: "cerrados", mascara: true })}<button type="button" class="pepino p1" aria-label="Pepino izquierdo">${pepino()}</button><button type="button" class="pepino p2" aria-label="Pepino derecho">${pepino()}</button></div><b class="zzz">Zzz</b></div>`;
      const cuarto = mesa.querySelector(".cuarto"), l = mesa.querySelector(".luna"), ven = mesa.querySelector(".ventana");
      const frases = ["Se los volvió a poner. Sigue dormida.", "Dice que todavía es de noche.", "Mientras sea de noche, no se despierta."];
      mesa.querySelectorAll(".pepino").forEach((b) => (b.onclick = () => {
        if (hecho) return;
        Sonido.no(); b.classList.remove("rebota"); void b.offsetWidth; b.classList.add("rebota");
        mensaje(frases[Math.min(fallos++, 2)]);
      }));
      const mover = () => (l.style.transform = `translate(${dx}px,${dy}px)`);
      function amanecer() {
        if (hecho) return;
        hecho = true; l.style.display = "none";
        cuarto.classList.remove("noche");
        mesa.querySelectorAll(".pepino").forEach((b) => b.classList.add("fuera"));
        mesa.querySelector(".cara-svg").outerHTML = cara({ ojos: "abiertos", mascara: true });
        mesa.querySelector(".zzz").remove();
        paso(1, "¡Salió el sol y se despertó!", rompecabezas);
      }
      l.addEventListener("pointerdown", (e) => { e.preventDefault(); ini = [e.clientX - dx, e.clientY - dy]; try { l.setPointerCapture(e.pointerId); } catch {} });
      l.addEventListener("pointermove", (e) => {
        if (!ini || hecho) return;
        dx = e.clientX - ini[0]; dy = e.clientY - ini[1]; mover();
        const a = l.getBoundingClientRect(), v = ven.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2;
        if (cx < v.left - 6 || cx > v.right + 6 || cy < v.top - 6 || cy > v.bottom + 6) amanecer();
      });
      const suelta = () => { if (!ini || hecho) return; ini = null; const lejos = Math.hypot(dx, dy) > 6; dx = dy = 0; mover(); mensaje(lejos ? "La luna se devolvió. Llévala más lejos." : "La luna se puede mover…"); };
      l.addEventListener("pointerup", suelta); l.addEventListener("pointercancel", suelta);
      l.addEventListener("click", (e) => e.detail === 0 && amanecer());
      let n = 0;
      pista = () => mensaje(n++ ? "Arrastra la luna fuera de la ventana." : "Mira por la ventana. ¿Quién dice que es de noche?");
    }

    /* 3. Rompecabezas: cada fila armada queda limpia */
    function rompecabezas() {
      const C = 3, F = 4, T = C * F, w = 320 / C, h = 380 / F;
      let orden, sel = -1, fin = false;
      const filaBien = (f) => [0, 1, 2].every((c) => orden[f * C + c] === f * C + c);
      do { orden = Array.from({ length: T }, (_, k) => k); for (let k = T - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [orden[k], orden[j]] = [orden[j], orden[k]]; } }
      while (orden.filter((v, k) => v === k).length > 1);
      mensaje("Arma la cara: toca dos fichas para cambiarlas de lugar.");
      mesa.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="cM">${caraDentro({ ojos: "abiertos", mascara: true })}</g><g id="cL">${caraDentro({ ojos: "abiertos", feliz: true })}</g></defs></svg><div class="fichas"></div>`;
      const caja = mesa.querySelector(".fichas");
      const pintar = () => {
        caja.innerHTML = orden.map((v, k) => {
          const ok = filaBien(Math.floor(k / C));
          return `<button type="button" class="ficha ${sel === k ? "sel" : ""} ${ok ? "limpia" : ""}" aria-label="Ficha ${v + 1}, lugar ${k + 1}"><svg viewBox="${(v % C) * w} ${Math.floor(v / C) * h} ${w} ${h}" aria-hidden="true"><rect x="0" y="0" width="320" height="380" fill="${PAPEL}"/><use href="#${ok ? "cL" : "cM"}"/></svg></button>`;
        }).join("");
        [...caja.children].forEach((b, k) => (b.onclick = () => tocar(k)));
      };
      const limpias = () => [0, 1, 2, 3].filter(filaBien).length;
      function cambiar(a, b) {
        const antes = limpias();
        [orden[a], orden[b]] = [orden[b], orden[a]]; sel = -1; pintar();
        const n = limpias();
        if (n === F) return ganar();
        if (n > antes) { Sonido.chispa(); mensaje(["", "¡Una fila limpia!", "¡Van dos filas!", "¡Falta poquito!"][n]); } else Sonido.papel();
      }
      function tocar(k) {
        if (fin) return;
        if (sel < 0) { sel = k; Sonido.tic(); pintar(); caja.children[k].focus({ preventScroll: true }); }
        else if (sel === k) { sel = -1; pintar(); }
        else cambiar(sel, k);
      }
      function ganar() {
        fin = true; puntos[2].classList.add("hecha"); Sonido.chispa(); mensaje("¡Radiante!");
        mesa.innerHTML = `<div class="cara radiante">${cara({ ojos: "abiertos", feliz: true, brillos: true })}</div>`;
        zona.querySelector("#pista").style.visibility = "hidden";
        luego(listo, 2000);
      }
      pista = () => { if (fin) return; const k = orden.findIndex((v, j) => v !== j); mensaje("Te acomodé una ficha."); cambiar(k, orden.indexOf(k)); };
      pintar();
    }
    distinto();
    return () => ts.forEach(clearTimeout);
  },
};
