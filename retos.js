/* Cada reto recibe (zona, listo, mensaje) y devuelve una función de limpieza. */
const Retos = {};
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. SOPLAR LAS VELAS ------------------------------------------------ */
Retos.velas = {
  nombre: "Sopla las velas",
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
      Sonido.microfono(true);
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
        if (!vivo || activo === "dedo") { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
      } catch {
        Sonido.microfono(false);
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
      if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; Sonido.microfono(false); }
    }
    return () => { vivo = false; parar(); timers.forEach(clearTimeout); };
  },
};

/* 2. REVENTAR EL NOMBRE ---------------------------------------------- */
Retos.nombre = {
  nombre: "Revienta tu nombre",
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
Retos.maraca = {
  nombre: "Sacude la maraca",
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
