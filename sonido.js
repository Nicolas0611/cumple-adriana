/* Todo el sonido se sintetiza aquí: no hay archivos de audio. */
const Sonido = (() => {
  let ctx = null, master = null, on = true, ruidoBuf = null;
  const listo = () => on && ctx && ctx.state === "running";
  function despertar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = on ? 0.6 : 0;
      master.connect(ctx.destination);
      ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruidoBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  function nota(f, cuando = 0, dur = 0.2, tipo = "triangle", vol = 0.25, hasta) {
    if (!listo()) return;
    const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function ruido(cuando = 0, dur = 0.08, freq = 4000, vol = 0.2, tipo = "bandpass") {
    if (!listo()) return;
    const t = ctx.currentTime + cuando, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; f.type = tipo; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master);
    s.start(t, Math.random() * 0.8, dur + 0.02);
  }
  const G4 = 392, A4 = 440, B4 = 493.9, C5 = 523.3, D5 = 587.3, E5 = 659.3, F5 = 698.5, G5 = 784;
  const CUMPLE_NOTAS = [
    [G4, .75], [G4, .25], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
    [G4, .75], [G4, .25], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
    [G4, .75], [G4, .25], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 2],
    [F5, .75], [F5, .25], [E5, 1], [C5, 1], [D5, 1], [C5, 2.5],
  ];
  let idx = 0;
  const api = {
    despertar,
    get on() { return on; },
    set on(v) { on = v; if (master) master.gain.value = v ? 0.6 : 0; },
    get ctx() { return ctx; },
    siguienteNota() {
      const [f] = CUMPLE_NOTAS[idx++ % CUMPLE_NOTAS.length];
      nota(f, 0, 0.5, "triangle", 0.3); nota(f * 2, 0, 0.35, "sine", 0.1);
    },
    cancion() {
      let t = 0.1;
      const pulso = 0.42;
      CUMPLE_NOTAS.forEach(([f, d]) => {
        nota(f, t, d * pulso * 1.5, "triangle", 0.28);
        nota(f * 2, t, d * pulso, "sine", 0.09);
        nota(f / 2, t, d * pulso, "sine", 0.1);
        t += d * pulso;
      });
      return t;
    },
    pop() { nota(620, 0, 0.09, "square", 0.12, 120); ruido(0, 0.07, 2400, 0.4); },
    no() { nota(200, 0, 0.18, "sawtooth", 0.08, 120); },
    soplo() { ruido(0, 0.25, 900, 0.12, "lowpass"); },
    rasgar() { ruido(0, 0.05, 3000 + Math.random() * 3000, 0.22); },
    papel() { for (let i = 0; i < 5; i++) ruido(i * 0.08, 0.05, 2600, 0.15); },
    sello() { nota(110, 0, 0.18, "sine", 0.6, 45); ruido(0, 0.06, 700, 0.5, "lowpass"); },
    maraca() { ruido(0, 0.07, 6500, 0.35); ruido(0.05, 0.04, 7500, 0.15); },
    tic() { nota(900, 0, 0.03, "square", 0.06); },
    chispa() { [1047, 1319, 1568, 2093].forEach((f, i) => nota(f, i * 0.06, 0.3, "sine", 0.12)); },
    victoria() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * 0.1, 0.26, "triangle", 0.25)); },
    /* Un compás de cumbia por llamada (paso 0-7, corcheas). */
    cumbia(paso) {
      const p = paso % 8, mel = [440, 0, 523.3, 587.3, 659.3, 0, 587.3, 523.3, 440, 0, 392, 440, 523.3, 0, 440, 0];
      ruido(0, p % 2 ? 0.04 : 0.12, 5200, p % 2 ? 0.1 : 0.2);
      if (p % 2) ruido(0.075, 0.04, 5200, 0.1);
      if (p % 4 === 0) nota(98, 0, 0.22, "sine", 0.5, 60);
      if (p % 4 === 2) nota(220, 0, 0.12, "sine", 0.35, 150);
      const bajo = [110, 0, 164.8, 220, 98, 0, 146.8, 196][p];
      if (bajo) nota(bajo, 0, 0.24, "triangle", 0.3);
      const m = mel[paso % 16];
      if (m) nota(m, 0, 0.2, "square", 0.06);
    },
  };
  return api;
})();
