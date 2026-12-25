/* Cada reto recibe (zona, listo, mensaje) y devuelve una función de limpieza. */
const Retos = [];
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. SOPLAR LAS VELAS ------------------------------------------------ */
Retos[0] = {
  ayuda: "Acerca el celular a la boca y sopla fuerte. La página usa el micrófono solo para sentir el soplo: no graba nada.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `${torta()}<div class="acciones">
      <button class="btn" id="mic" type="button">Usar el micrófono</button>
      <button class="enlace" id="dedo" type="button">Prefiero apagarlas con el dedo</button></div>`;
    const velas = [...zona.querySelectorAll(".vela")], svg = zona.querySelector(".torta");
    let ronda = 1, activo = false, bloqueado = false, vivo = true, stream = null, raf = 0;
    const timers = [];
    const prendidas = () => velas.filter((v) => !v.classList.contains("apagada"));
    function apagar(v) {
      if (!v || bloqueado || v.classList.contains("apagada")) return;
      v.classList.add("apagada");
      Sonido.soplo();
      if (prendidas().length) return;
      bloqueado = true;
      if (ronda === 1) {
        mensaje("¡Las apagaste todas!");
        timers.push(setTimeout(() => {
          velas.forEach((x) => x.classList.remove("apagada"));
          Sonido.chispa();
          mensaje("Eran velas mágicas. ¡Otra vez!");
          ronda = 2;
          timers.push(setTimeout(() => (bloqueado = false), 1200));
        }, 1300));
      } else {
        parar();
        timers.push(setTimeout(listo, 700));
      }
    }
    velas.forEach((v) => {
      v.addEventListener("pointerdown", () => activo === "dedo" && apagar(v));
      v.addEventListener("keydown", (e) => {
        if (activo === "dedo" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); apagar(v); }
      });
    });
    function conDedo(txt) {
      activo = "dedo";
      zona.querySelector(".acciones").innerHTML = "";
      mensaje(txt || "Toca cada llama para apagarla.");
    }
    zona.querySelector("#dedo").onclick = () => conDedo();
    zona.querySelector("#mic").onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
        if (!vivo || activo === "dedo") { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
      } catch {
        if (vivo) conDedo("No hay permiso para el micrófono. Toca cada llama para apagarla.");
        return;
      }
      activo = "mic";
      Sonido.despertar();
      zona.querySelector(".acciones").innerHTML =
        `<div class="soplo" aria-hidden="true"><i></i></div><button class="enlace" id="dedo2" type="button">No me funciona, usar el dedo</button>`;
      zona.querySelector("#dedo2").onclick = () => { parar(); conDedo(); };
      mensaje("Toma aire… ¡y sopla!");
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = Sonido.ctx || new AC(), an = ctx.createAnalyser();
      an.fftSize = 1024;
      const fuente = ctx.createMediaStreamSource(stream);
      fuente.connect(an);
      const datos = new Uint8Array(an.fftSize), barra = zona.querySelector(".soplo i");
      let base = 0, n = 0, carga = 0, antes = performance.now();
      (function medir(ahora) {
        if (activo !== "mic") { fuente.disconnect(); return; }
        raf = requestAnimationFrame(medir);
        if (!ahora) return;
        const dt = Math.min(60, ahora - antes); antes = ahora;
        an.getByteTimeDomainData(datos);
        let suma = 0;
        for (const d of datos) suma += ((d - 128) / 128) ** 2;
        const rms = Math.sqrt(suma / datos.length);
        if (n < 25) { base = Math.max(base, Math.min(rms, 0.05)); n++; return; }
        const umbral = Math.max(0.07, base * 2.2), nivel = Math.min(1, rms / (umbral * 1.6));
        barra.style.transform = `scaleX(${Math.round(nivel * 12) / 12})`;
        svg.style.setProperty("--viento", bloqueado ? 0 : Math.round(nivel * 6) / 6);
        if (rms > umbral && !bloqueado) {
          carga += dt;
          if (carga > (ronda === 1 ? 260 : 340)) { carga = 0; const p = prendidas(); apagar(p[Math.floor(Math.random() * p.length)]); }
        } else carga = Math.max(0, carga - dt * 0.4);
      })();
    };
    function parar() {
      activo = false;
      cancelAnimationFrame(raf);
      svg.style.setProperty("--viento", 0);
      if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    }
    return () => { vivo = false; parar(); timers.forEach(clearTimeout); };
  },
};

/* 2. REVENTAR EL NOMBRE ---------------------------------------------- */
Retos[1] = {
  ayuda: "Revienta las bombas en orden hasta escribir tu nombre.",
  iniciar(zona, listo, mensaje) {
    const letras = [...CUMPLE.nombre.toUpperCase()];
    const otras = [..."MOSLEBCPTU"], colores = ["#FF48B0", "#3D8BFF", "#FF7A2F", "#2FB86A", "#FFE800"];
    zona.innerHTML = `<div class="letras" aria-label="Tu nombre">${letras.map((l) => `<span>${l}</span>`).join("")}</div><div class="cielo"></div>`;
    const cielo = zona.querySelector(".cielo"), casillas = [...zona.querySelectorAll(".letras span")];
    let i = 0, bombas = [], raf = 0, ultimo = 0, prox = 0, fin = 0, carril = 0;
    const marcar = () => casillas.forEach((c, k) => { c.classList.toggle("hecha", k < i); c.classList.toggle("sigue", k === i); });
    marcar();
    mensaje(`Revienta las bombas en orden. Empieza por la ${letras[0]}.`);
    function crear() {
      const hay = bombas.some((b) => b.letra === letras[i]);
      const letra = !hay || Math.random() < 0.35 ? letras[i] : Math.random() < 0.5 ? letras[Math.floor(Math.random() * letras.length)] : otras[Math.floor(Math.random() * otras.length)];
      const el = document.createElement("button");
      el.type = "button"; el.className = "bomba"; el.setAttribute("aria-label", `Bomba ${letra}`);
      el.innerHTML = bomba(letra, colores[Math.floor(Math.random() * colores.length)]);
      const n = Math.max(3, Math.floor(cielo.clientWidth / 96));
      carril = (carril + 1 + Math.floor(Math.random() * (n - 1))) % n;
      const ancho = cielo.clientWidth / n;
      const b = { el, letra, x: carril * ancho + (ancho - 84) / 2, y: cielo.clientHeight + 10, v: 74 + Math.random() * 40, f: Math.random() * 6 };
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); tocar(b); });
      el.addEventListener("click", (e) => { if (e.detail === 0) tocar(b); });
      cielo.appendChild(el);
      bombas.push(b);
    }
    function tocar(b) {
      if (b.rota || i >= letras.length) return;
      if (b.letra !== letras[i]) {
        Sonido.no();
        b.el.classList.remove("mal"); void b.el.offsetWidth; b.el.classList.add("mal");
        mensaje(`Esa es la ${b.letra}. Busca la ${letras[i]}.`);
        return;
      }
      b.rota = true;
      Sonido.pop(); Sonido.siguienteNota();
      const r = b.el.getBoundingClientRect();
      Confeti.lanzar(r.left + 42, r.top + 48, 16);
      b.el.remove();
      bombas = bombas.filter((x) => x !== b);
      i++; marcar();
      if (i === letras.length) { mensaje("¡Adriana, completa!"); fin = setTimeout(listo, 900); }
      else mensaje(`¡Eso! Ahora la ${letras[i]}.`);
    }
    (function cuadro(t) {
      raf = requestAnimationFrame(cuadro);
      if (!t || t - ultimo < 1000 / 14) return; // 14 cuadros por segundo: stop-motion
      const dt = Math.min(0.12, (t - ultimo) / 1000); ultimo = t;
      if (t > prox && i < letras.length) { crear(); prox = t + 620; }
      bombas = bombas.filter((b) => {
        b.y -= b.v * dt;
        if (b.y < -140) { b.el.remove(); return false; }
        const x = b.x + Math.sin(b.y / 40 + b.f) * 8;
        b.el.style.transform = `translate(${x.toFixed(0)}px,${b.y.toFixed(0)}px) rotate(${(Math.sin(b.y / 30 + b.f) * 5).toFixed(0)}deg)`;
        return true;
      });
    })();
    return () => { cancelAnimationFrame(raf); clearTimeout(fin); };
  },
};

/* 3. SACUDIR LA MARACA ----------------------------------------------- */
Retos[2] = {
  ayuda: "Sacude el celular con ritmo hasta llenar la barra. Si paras, la barra baja.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `<div class="maracas"><button type="button" class="maraca izq" aria-label="Maraca izquierda">${maraca("#FF7A2F")}</button><button type="button" class="maraca der" aria-label="Maraca derecha">${maraca("#2FB86A")}</button></div>
      <div class="barra" role="progressbar" aria-label="Ritmo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${"<i></i>".repeat(20)}</div>
      <div class="acciones"><button class="btn" id="mover" type="button">¡A bailar!</button></div>`;
    const [izq, der] = zona.querySelectorAll(".maraca"), barra = zona.querySelector(".barra"), cubos = [...barra.children];
    let nivel = 0, activo = false, fin = false, lado = 0, ultima = 0, paso = 0, sensor = false, prev = null, tFin = 0, hito = 0, aviso = 0;
    const frases = [[25, "¡Eso, con sabor!"], [50, "¡Esa cadera!"], [75, "¡Ya casi, no pares!"]];
    function golpe(fuerza, cual) {
      if (!activo || fin) return;
      const t = performance.now();
      if (t - ultima < 110) return;
      ultima = t;
      lado = cual ?? 1 - lado;
      const el = lado ? der : izq;
      el.classList.remove("golpe"); void el.offsetWidth; el.classList.add("golpe");
      Sonido.maraca();
      nivel = Math.min(100, nivel + fuerza);
      if (hito < 3 && nivel >= frases[hito][0]) mensaje(frases[hito++][1]);
      pintar();
      if (nivel >= 100) { fin = true; mensaje("¡Se prendió la fiesta!"); tFin = setTimeout(listo, 900); }
    }
    function pintar() {
      const n = Math.round(nivel / 5);
      cubos.forEach((c, k) => c.classList.toggle("llena", k < n));
      barra.setAttribute("aria-valuenow", Math.round(nivel));
    }
    function mover(e) {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a || a.x == null) return;
      sensor = true;
      if (prev) {
        const d = Math.abs(a.x - prev.x) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z);
        if (d > 13) golpe(3);
      }
      prev = { x: a.x, y: a.y, z: a.z };
    }
    izq.addEventListener("pointerdown", () => golpe(3, 0));
    der.addEventListener("pointerdown", () => golpe(3, 1));
    [izq, der].forEach((m, k) => m.addEventListener("click", (e) => e.detail === 0 && golpe(3, k)));
    zona.querySelector("#mover").onclick = async () => {
      Sonido.despertar();
      try {
        if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission)
          await DeviceMotionEvent.requestPermission(); // iPhone pregunta aquí
      } catch {}
      if (!zona.isConnected) return;
      zona.querySelector(".acciones").innerHTML = `<p class="nota">También puedes tocar las maracas, una y otra.</p>`;
      window.addEventListener("devicemotion", mover); // sin permiso simplemente no llegan eventos
      activo = true;
      mensaje("¡Sacude, sacude!");
      aviso = setTimeout(() => { if (!sensor && nivel < 10) mensaje("Toca las maracas, una y otra, rapidito."); }, 1800);
    };
    const reloj = setInterval(() => {
      if (!activo) return;
      if (performance.now() - ultima < 900 || fin) Sonido.cumbia(paso++);
      else if (!fin && nivel > 0) { nivel = Math.max(0, nivel - 1.5); pintar(); }
    }, 165);
    return () => { window.removeEventListener("devicemotion", mover); clearInterval(reloj); clearTimeout(tFin); clearTimeout(aviso); };
  },
};

/* 4. MANTENER EL EQUILIBRIO ------------------------------------------ */
Retos[3] = {
  ayuda: "Pon el celular acostado en la palma de la mano. Inclínalo para llevar la pelota al círculo y mantenerla ahí.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `${tapete()}<div class="barra" role="progressbar" aria-label="Equilibrio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${"<i></i>".repeat(20)}</div>
      <div class="acciones"><button class="btn" id="empezar" type="button">Empezar</button></div>`;
    const svg = zona.querySelector(".tapete"), pelota = zona.querySelector("#pelota"), giro = zona.querySelector("#giro"), meta = zona.querySelector("#meta");
    const barra = zona.querySelector(".barra"), cubos = [...barra.children], META = 62, SEG = 7;
    let x = 80, y = 85, vx = 0, vy = 0, mx = 160, my = 160, modo = null, base = null, inc = { x: 0, y: 0 }, dedo = null;
    let tiempo = 0, t0 = 0, antes = 0, raf = 0, fin = false, dentro = false, tSensor = 0, tFin = 0, hito = 0;
    const dibujar = () => {
      pelota.setAttribute("transform", `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
      giro.setAttribute("transform", `rotate(${(x * 1.6).toFixed(0)})`);
      meta.setAttribute("transform", `translate(${mx.toFixed(0)} ${my.toFixed(0)})`);
    };
    dibujar();
    // Gravedad proyectada sobre la pantalla: funciona igual en iPhone y Android.
    function inclinar(e) {
      if (e.beta == null || e.gamma == null) return;
      const b = (e.beta * Math.PI) / 180, g = (e.gamma * Math.PI) / 180;
      const v = { x: Math.cos(b) * Math.sin(g), y: Math.sin(b) };
      base ||= v;
      inc = { x: v.x - base.x, y: v.y - base.y };
      if (modo === "espera") { modo = "inclinar"; mensaje("Lleva la pelota al círculo."); }
    }
    function conDedo() {
      if (modo === "dedo" || fin) return;
      modo = "dedo";
      zona.querySelector(".acciones").innerHTML = "";
      mensaje("Arrastra la pelota y no la dejes salir del círculo.");
    }
    const pos = (e) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 320, y: ((e.clientY - r.top) / r.height) * 320 }; };
    svg.addEventListener("pointerdown", (e) => { if (modo !== "dedo") return; try { svg.setPointerCapture(e.pointerId); } catch {} dedo = pos(e); });
    svg.addEventListener("pointermove", (e) => { if (dedo) dedo = pos(e); });
    const soltar = () => (dedo = null);
    svg.addEventListener("pointerup", soltar); svg.addEventListener("pointercancel", soltar);
    zona.querySelector("#empezar").onclick = async () => {
      zona.querySelector("#empezar").disabled = true;
      try {
        if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission)
          await DeviceOrientationEvent.requestPermission(); // iPhone pregunta aquí
      } catch {}
      if (!zona.isConnected) return;
      modo = "espera";
      window.addEventListener("deviceorientation", inclinar);
      zona.querySelector(".acciones").innerHTML = `<button class="enlace" id="condedo" type="button">Prefiero usar el dedo</button>`;
      zona.querySelector("#condedo").onclick = conDedo;
      tSensor = setTimeout(() => { if (modo === "espera") conDedo(); }, 1200);
      raf = requestAnimationFrame(cuadro);
    };
    function cuadro(t) {
      if (fin) return;
      raf = requestAnimationFrame(cuadro);
      if (!t0) { t0 = antes = t; return; }
      if (t - antes < 1000 / 30) return;
      const total = Math.min(0.3, (t - antes) / 1000), pasos = Math.ceil(total / 0.034);
      antes = t;
      for (let k = 0; k < pasos && !fin; k++) avanzar(total / pasos, (t - t0) / 1000);
    }
    // Pasos cortos y parejos: se mueve igual en un celular lento que en uno rápido.
    function avanzar(dt, s) {
      if (modo === "inclinar") {
        vx += (inc.x * 900 + Math.sin(s * 0.9) * 22) * dt; vy += (inc.y * 900 + Math.cos(s * 0.7) * 22) * dt;
        // Dentro del círculo la pelota se frena y tira un poco al centro.
        if (dentro) { vx += (mx - x) * 5 * dt; vy += (my - y) * 5 * dt; }
        const freno = 1 - (dentro ? 3.2 : 1.7) * dt;
        vx *= freno; vy *= freno;
      } else if (modo === "dedo") {
        mx = 160 + Math.sin(s * 0.5) * 72; my = 160 + Math.sin(s * 0.7) * 62;
        if (dedo) { vx = (dedo.x - x) * 9; vy = (dedo.y - y) * 9; } else { vx *= 0.9; vy *= 0.9; }
      } else return;
      x += vx * dt; y += vy * dt;
      if (x < 41 || x > 273) { x = Math.max(41, Math.min(273, x)); vx *= -0.45; }
      if (y < 41 || y > 273) { y = Math.max(41, Math.min(273, y)); vy *= -0.45; }
      const ya = Math.hypot(x - mx, y - my) < META - 12;
      if (ya !== dentro) { dentro = ya; svg.classList.toggle("dentro", ya); if (ya) Sonido.tic(); }
      const antesT = Math.floor(tiempo);
      tiempo = ya ? tiempo + dt : Math.max(0, tiempo - dt * 0.35);
      if (ya && Math.floor(tiempo) > antesT) Sonido.siguienteNota();
      if (hito < 1 && tiempo > SEG * 0.35) { hito = 1; mensaje("¡Eso! Respira y sostén."); }
      if (hito < 2 && tiempo > SEG * 0.7) { hito = 2; mensaje("¡Ya casi, no te muevas!"); }
      const n = Math.round((tiempo / SEG) * 20);
      cubos.forEach((c, k) => c.classList.toggle("llena", k < n));
      barra.setAttribute("aria-valuenow", Math.min(100, n * 5));
      dibujar();
      if (tiempo >= SEG) { fin = true; mensaje("¡Qué equilibrio!"); tFin = setTimeout(listo, 800); }
    }
    return () => { fin = true; cancelAnimationFrame(raf); clearTimeout(tSensor); clearTimeout(tFin); window.removeEventListener("deviceorientation", inclinar); };
  },
};

/* 5. QUITARSE LA MASCARILLA ------------------------------------------ */
Retos[4] = {
  ayuda: "Primero toca los pepinos. Después pasa el dedo por toda la cara hasta que quede limpia.",
  iniciar(zona, listo, mensaje) {
    zona.innerHTML = `<div class="cara">${cara()}<canvas width="640" height="760" aria-label="Mascarilla: pasa el dedo para quitarla" role="img"></canvas>
      <button type="button" class="pepino p1" aria-label="Quitar pepino izquierdo">${pepino()}</button>
      <button type="button" class="pepino p2" aria-label="Quitar pepino derecho">${pepino()}</button></div>
      <div class="acciones"><button class="enlace" id="lavar" type="button">Lavarla con agua</button></div>`;
    const caja = zona.querySelector(".cara"), cv = zona.querySelector("canvas"), g = cv.getContext("2d", { willReadFrequently: true });
    let pepinos = 2, fin = false, prev = null, tFin = 0, frase = 0, cuenta = 0;
    const contorno = new Path2D("M160 122c50 0 82 24 82 76 0 62-36 106-82 106s-82-44-82-106c0-52 32-76 82-76Z");
    g.scale(2, 2);
    g.save(); g.clip(contorno);
    g.fillStyle = "#7DCB9B"; g.fillRect(0, 0, 320, 380);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 260; k++) {
      g.fillStyle = k % 3 ? "#4FA574" : "#B9E8C6";
      g.beginPath(); g.arc(70 + r() * 180, 110 + r() * 200, 1 + r() * 2.6, 0, 7); g.fill();
    }
    g.strokeStyle = "#4FA574"; g.lineWidth = 2.5; g.lineCap = "round";
    for (let k = 0; k < 14; k++) { const x = 90 + r() * 130, y = 135 + r() * 150; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 8, x + 28, y); g.stroke(); }
    g.restore();
    g.strokeStyle = TINTA; g.lineWidth = 2.5; g.stroke(contorno);
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.ellipse(160, 268, 40, 20, 0, 0, 7); g.fill();
    const puntos = () => {
      const d = g.getImageData(0, 0, 640, 760).data; let n = 0;
      for (let y = 6; y < 760; y += 12) for (let x = 6; x < 640; x += 12) if (d[(y * 640 + x) * 4 + 3] > 40) n++;
      return n;
    };
    const total = puntos();
    function revisar() {
      const limpio = 1 - puntos() / total;
      if (frase < 1 && limpio > 0.35) { frase = 1; mensaje("Mira cómo va quedando."); }
      if (limpio > 0.86 && !pepinos) terminar();
      else if (limpio > 0.86) mensaje("Ahora quita los pepinos.");
    }
    function terminar() {
      if (fin) return;
      fin = true;
      g.clearRect(0, 0, 320, 380); cv.style.display = "none";
      caja.classList.add("radiante");
      Sonido.chispa();
      mensaje("¡Radiante!");
      tFin = setTimeout(listo, 1500);
    }
    function quitar(b) {
      if (b.classList.contains("fuera")) return;
      b.classList.add("fuera"); b.disabled = true; Sonido.pop();
      if (--pepinos === 0) { caja.classList.add("despierta"); mensaje("Ahora pasa el dedo por la cara."); revisar(); }
    }
    zona.querySelectorAll(".pepino").forEach((b) => (b.onclick = () => quitar(b)));
    zona.querySelector("#lavar").onclick = () => { zona.querySelectorAll(".pepino").forEach(quitar); terminar(); };
    const pos = (e) => { const b = cv.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * 320, ((e.clientY - b.top) / b.height) * 380]; };
    function borrar(e) {
      const [x, y] = pos(e);
      g.lineWidth = 46; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#000";
      g.beginPath(); g.moveTo(...(prev || [x, y])); g.lineTo(x + 0.01, y); g.stroke();
      prev = [x, y];
      if (++cuenta % 6 === 0) { Sonido.rasgar(); revisar(); }
    }
    cv.addEventListener("pointerdown", (e) => { try { cv.setPointerCapture(e.pointerId); } catch {} prev = null; borrar(e); });
    cv.addEventListener("pointermove", (e) => prev && borrar(e));
    const soltar = () => { if (prev) { prev = null; if (!fin) revisar(); } };
    cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
    return () => clearTimeout(tFin);
  },
};
