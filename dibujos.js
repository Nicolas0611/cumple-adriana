/* Ilustraciones: capa de color corrida respecto a la línea, como en risografía. */
const TINTA = "#17140F", PAPEL = "#EDE4CF", PAPEL2 = "#E8E0C0";
const TINTAS = ["#FF48B0", "#3D8BFF", "#FF7A2F", "#A78BFF", "#2FB86A"];
const SOMBRAS = ["#A8186B", "#1C4FA3", "#A8430E", "#5A3FB0", "#14683A"];

/* Borde rasgado: siempre el mismo por sobre, para que coincidan las piezas. */
function borde(semilla) {
  let s = semilla * 97 + 13;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pts = [];
  for (let x = -4; x <= 364; x += 7) pts.push([x, 38 + (r() - 0.5) * 7]);
  return pts;
}
const P = (pts) => pts.map((p) => p.map((n) => +n.toFixed(1)).join(",")).join(" ");
const clipAbajo = (b) => P([...b, [364, 250], [-4, 250]]);
const clipArriba = (b, x0, x1) => {
  const m = b.filter((p) => p[0] > x0 && p[0] < x1);
  return P([[x0, -10], [x1, -10], [x1, 38], ...m.reverse(), [x0, 38]]);
};

const ICONOS = [
  /* torta */
  `<g fill="#FF48B0"><rect x="9" y="38" width="42" height="24"/></g><g fill="#FFE800"><path d="M20 12q7 8 0 12q-6-4 0-12M32 10q7 8 0 12q-6-4 0-12M44 12q7 8 0 12q-6-4 0-12"/></g>
   <g fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"><path d="M7 36H49V60H7ZM7 44q5 8 10 0t10 0 10 0 12 0M18 36V24M30 36V22M42 36V24M18 10q7 8 0 12q-6-4 0-12M30 8q7 8 0 12q-6-4 0-12M42 10q7 8 0 12q-6-4 0-12M2 62H54"/></g>`,
  /* bomba */
  `<ellipse cx="33" cy="27" rx="19" ry="22" fill="#3D8BFF"/><g fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"><ellipse cx="30" cy="25" rx="19" ry="22"/><path d="M27 51h6l-3-4zM30 52q-8 6 0 10t0 8"/></g><text x="30" y="34" text-anchor="middle" font-family="Times New Roman,Times,serif" font-weight="700" font-style="italic" font-size="25" fill="${TINTA}">A</text>`,
  /* maraca */
  `<g transform="rotate(35 30 34)"><ellipse cx="33" cy="21" rx="16" ry="19" fill="#FF7A2F"/><g fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"><ellipse cx="30" cy="19" rx="16" ry="19"/><path d="M15 14q15 8 30 0M15 23q15 8 30 0M27 38h6v28h-6z"/></g></g>`,
  /* equilibrio */
  `<circle cx="33" cy="30" r="20" fill="#A78BFF"/><path d="M6 56q26 16 52 0v7q-26 14-52 0z" fill="#FFE800"/><g fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"><circle cx="30" cy="28" r="20"/><path d="M12 20q18 9 36 0M11 34q19 9 38 0M3 53q27 16 54 0v7q-27 14-54 0z"/></g>`,
  /* pepino */
  `<circle cx="33" cy="36" r="24" fill="#2FB86A"/><circle cx="30" cy="34" r="18" fill="#E6F2A8"/><g fill="none" stroke="${TINTA}" stroke-width="2.4"><circle cx="30" cy="34" r="24"/><circle cx="30" cy="34" r="18" stroke-width="1.4"/></g><g fill="${TINTA}">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="30" cy="24" rx="1.6" ry="3.6" transform="rotate(${a} 30 34)"/>`).join("")}</g>`,
];

function textura(i) {
  if (i === 1) { // franja de correo aéreo
    let s = "";
    for (let x = 0; x < 360; x += 36) s += `<path d="M${x} 240l8-10h16l-8 10z" fill="${x % 72 ? PAPEL : "#FF3D5A"}"/>`;
    return s;
  }
  if (i === 2) return `<path d="M0 228${"l9-9 9 9".repeat(20)}V240H0Z" fill="${PAPEL}" opacity=".9"/>`;
  if (i === 3) {
    let s = "";
    for (let k = 0; k < 3; k++) s += `<path d="M0 ${234 - k * 8}${"q10-9 20 0t20 0".repeat(9)}" fill="none" stroke="${PAPEL}" stroke-width="2.6"/>`;
    return s;
  }
  if (i === 4) {
    let s = "";
    for (let x = 0; x < 360; x += 10) s += `<rect x="${x}" y="${(x / 10) % 2 ? 220 : 230}" width="10" height="10" fill="${PAPEL}"/>`;
    return s;
  }
  let s = "";
  for (let f = 0; f < 7; f++) for (let x = 0; x < 37; x++) s += `<circle cx="${x * 10 + (f % 2) * 5}" cy="${236 - f * 9}" r="${(4.2 - f * 0.55).toFixed(1)}"/>`;
  return `<g fill="${SOMBRAS[0]}" opacity=".55">${s}</g>`;
}

function arteSobre(i) {
  const c = CUMPLE, agujeros = [];
  for (let x = 0; x <= 72; x += 9) agujeros.push(`<circle cx="${x}" cy="0" r="2.7"/><circle cx="${x}" cy="90" r="2.7"/>`);
  for (let y = 9; y < 90; y += 9) agujeros.push(`<circle cx="0" cy="${y}" r="2.7"/><circle cx="72" cy="${y}" r="2.7"/>`);
  return `
  <rect width="360" height="240" fill="${TINTAS[i]}"/>
  <svg width="360" height="240" overflow="hidden">${textura(i)}</svg>
  <path d="M0 38H360" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>
  <text x="76" y="25" font-family="Courier New,Courier,monospace" font-weight="700" font-size="13" fill="${TINTA}">Rasga por aquí</text>
  <g transform="translate(268 54) rotate(3)">
    <rect width="72" height="90" fill="${PAPEL}"/><g fill="${TINTAS[i]}">${agujeros.join("")}</g>
    <g transform="translate(6 9)">${ICONOS[i]}</g>
  </g>
  <g fill="none" stroke="${TINTA}" stroke-width="1.8" opacity=".85" transform="rotate(-9 234 92)">
    <circle cx="234" cy="92" r="33"/><circle cx="234" cy="92" r="25" stroke-width="1.1"/>
    <path d="M268 78q8-6 16 0t16 0 16 0 16 0M268 92q8-6 16 0t16 0 16 0 16 0M268 106q8-6 16 0t16 0 16 0 16 0"/>
    <text x="234" y="90" text-anchor="middle" font-family="Courier New,Courier,monospace" font-weight="700" font-size="12" fill="${TINTA}" stroke="none">${c.fechaSello.slice(0, 6)}</text>
    <text x="234" y="103" text-anchor="middle" font-family="Courier New,Courier,monospace" font-weight="700" font-size="12" fill="${TINTA}" stroke="none">${c.fechaSello.slice(7)}</text>
  </g>
  <text x="17" y="129" font-family="Times New Roman,Times,serif" font-weight="700" font-style="italic" font-size="104" fill="${PAPEL}">${i + 1}</text>
  <text x="14" y="126" font-family="Times New Roman,Times,serif" font-weight="700" font-style="italic" font-size="104" fill="${TINTA}">${i + 1}</text>
  <g transform="translate(18 150) rotate(-2)">
    <rect width="222" height="56" fill="${PAPEL}"/>
    <text x="12" y="20" font-family="Courier New,Courier,monospace" font-size="13" fill="${TINTA}">Para</text>
    <text x="12" y="44" font-family="Times New Roman,Times,serif" font-weight="700" font-size="24" fill="${TINTA}">${c.nombreCompleto}</text>
  </g>`;
}

function sobreCerrado(i) {
  return `<svg class="sobre-svg" viewBox="0 0 360 240" aria-hidden="true">${arteSobre(i)}</svg>`;
}
function sobreAbierto(i) {
  const b = borde(i + 1);
  return `<svg class="sobre-svg" viewBox="0 0 360 240" aria-hidden="true">
    <defs><clipPath id="ab${i}"><polygon points="${clipAbajo(b)}"/></clipPath></defs>
    <rect y="30" width="360" height="205" fill="${SOMBRAS[i]}"/>
    <g transform="rotate(-1.5 180 60)"><rect x="22" y="2" width="316" height="190" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.4"/>
    <text x="38" y="28" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-weight="700" font-size="17" fill="${TINTA}">Pista ${i + 1}</text></g>
    <g clip-path="url(#ab${i})">${arteSobre(i)}</g></svg>`;
}

/* ---------- reto 1: torta ---------- */
const VELAS_X = [84, 122, 160, 198, 236];
function torta() {
  const cv = ["#3D8BFF", "#FFE800", "#FF7A2F", "#2FB86A", "#3D8BFF"];
  return `<svg class="torta" viewBox="0 40 320 284" role="group" aria-label="Torta con cinco velas">
  <ellipse cx="164" cy="306" rx="150" ry="17" fill="#3D8BFF"/><ellipse cx="160" cy="302" rx="150" ry="17" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/>
  <rect x="38" y="230" width="252" height="74" fill="#FF7A2F"/><rect x="64" y="172" width="200" height="60" fill="#FF48B0"/>
  <path d="M32 226H284V300H32Z M58 168H258V226H58Z" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M58 168H258V186q-8 18-20 2-8 22-22 3-10 16-22 0-8 26-22 2-12 14-22-2-10 24-24 2-10 14-22-1-10 20-24 0-14 12-22-4Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>
  <text x="161" y="279" text-anchor="middle" font-family="Times New Roman,Times,serif" font-weight="700" font-style="italic" font-size="50" fill="#FFE800">${CUMPLE.nombre}</text>
  <text x="158" y="277" text-anchor="middle" font-family="Times New Roman,Times,serif" font-weight="700" font-style="italic" font-size="50" fill="${TINTA}">${CUMPLE.nombre}</text>
  ${VELAS_X.map((x, k) => `
   <g class="vela" data-k="${k}" role="button" tabindex="0" aria-label="Vela ${k + 1}">
    <rect x="${x - 19}" y="50" width="38" height="120" fill="transparent"/>
    <rect x="${x - 4}" y="106" width="14" height="62" fill="${cv[k]}"/>
    <path d="M${x - 7} 104h14v64h-14zM${x - 7} 124l14-10M${x - 7} 142l14-10M${x - 7} 160l14-10M${x} 104v-9" fill="none" stroke="${TINTA}" stroke-width="2.6"/>
    <g class="llama" style="transform-origin:${x}px 96px"><g class="llama-in" style="transform-origin:${x}px 96px;animation-delay:-${k * 130}ms">
      <path d="M${x + 3} 52q20 26 0 44q-20-16 0-44" fill="#FFB000"/><path d="M${x} 50q20 26 0 44q-20-16 0-44" fill="none" stroke="${TINTA}" stroke-width="2.6"/><path d="M${x + 1} 72q8 10 0 18q-8-7 0-18" fill="#FF3D5A"/></g></g>
    <path class="humo" d="M${x} 92q-10-12 0-22t0-24" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/>
   </g>`).join("")}
  </svg>`;
}

/* ---------- reto 2: bomba ---------- */
function bomba(letra, color) {
  return `<svg viewBox="0 0 84 132" aria-hidden="true"><ellipse cx="45" cy="48" rx="36" ry="43" fill="${color}"/>
  <path d="M42 3C64 3 78 22 78 46S62 88 42 89 6 70 6 46 20 3 42 3ZM37 97h10l-5-8zM42 97q-12 10 0 17t0 16" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M18 34q4-13 14-18" fill="none" stroke="${PAPEL}" stroke-width="5" stroke-linecap="round"/>
  <text x="42" y="63" text-anchor="middle" font-family="Times New Roman,Times,serif" font-weight="700" font-size="48" fill="${TINTA}">${letra}</text></svg>`;
}

/* ---------- reto 3: maraca ---------- */
function maraca(color) {
  return `<svg viewBox="0 0 140 280" aria-hidden="true"><ellipse cx="76" cy="83" rx="57" ry="72" fill="${color}"/><rect x="65" y="150" width="22" height="118" fill="#FFE800"/>
  <g fill="none" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"><ellipse cx="70" cy="78" rx="57" ry="72"/><path d="M59 149h22v118H59zM15 60q55 26 110 0M15 96q55 26 110 0M18 66l14 34 14-26 14 32 14-30 14 28 14-32 14 24"/></g></svg>`;
}

/* ---------- la cara, con o sin mascarilla ---------- */
const MASCARA = (() => {
  let s = 7, t = "";
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 90; k++) {
    const x = 84 + r() * 152, y = 134 + r() * 160;
    if (Math.hypot((x - 160) / 78, (y - 212) / 88) < 1) t += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + r() * 2.6).toFixed(1)}" fill="${k % 3 ? "#4FA574" : "#B9E8C6"}"/>`;
  }
  return `<path d="M160 122c50 0 82 24 82 76 0 62-36 106-82 106s-82-44-82-106c0-52 32-76 82-76Z" fill="#7DCB9B" stroke="${TINTA}" stroke-width="2.5"/>${t}<g fill="#F9BE97"><ellipse cx="124" cy="192" rx="28" ry="18"/><ellipse cx="196" cy="192" rx="28" ry="18"/><ellipse cx="160" cy="268" rx="40" ry="21"/></g>`;
})();
function caraDentro(o = {}) {
  return `  <path d="M24 384q6-62 78-74l118 0q72 12 78 74Z" fill="#3D8BFF"/>
  <path d="M128 286h64v46q-32 26-64 0Z" fill="#F0A77C"/>
  <path d="M18 380q6-62 78-74 24 40 64 40t64-40q72 12 78 74" fill="none" stroke="${TINTA}" stroke-width="3.5"/>
  <circle cx="69" cy="214" r="15" fill="#F0A77C" stroke="${TINTA}" stroke-width="3"/><circle cx="251" cy="214" r="15" fill="#F0A77C" stroke="${TINTA}" stroke-width="3"/>
  <circle cx="68" cy="237" r="7" fill="#FFE800" stroke="${TINTA}" stroke-width="2.5"/><circle cx="252" cy="237" r="7" fill="#FFE800" stroke="${TINTA}" stroke-width="2.5"/>
  <path d="M160 96c58 0 90 40 90 100 0 68-40 116-90 116s-90-48-90-116c0-60 32-100 90-100Z" fill="#F9BE97"/>
  <g fill="#FF48B0" opacity=".55">${[[104, 236], [216, 236]].map(([cx, cy]) => { let s = ""; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = Math.hypot(a, b); if (d < 2.6) s += `<circle cx="${cx + a * 8 + (b % 2) * 4}" cy="${cy + b * 7}" r="${(3.6 - d).toFixed(1)}"/>`; } return s; }).join("")}</g>
  <path d="M160 96c58 0 90 40 90 100 0 68-40 116-90 116s-90-48-90-116c0-60 32-100 90-100Z" fill="none" stroke="${TINTA}" stroke-width="3.5"/>
  ${o.mascara ? MASCARA : ""}
  <path d="M66 150C40 70 98 22 166 26s116 56 94 124q-30-34-98-34t-96 34Z" fill="#FF48B0"/>
  <path d="M60 146C34 66 92 18 160 22s116 56 94 124q-30-34-98-34t-96 34ZM74 118C92 64 160 46 214 66M118 108C134 84 196 74 244 104M160 22q34 8 30 40" fill="none" stroke="${TINTA}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M104 160q20-13 40-3M176 157q20-10 40 3" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/>
  ${o.ojos === "abiertos" ? "" : `<g fill="none" stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round"><path d="M106 192q18 14 36 0M110 198l-5 6M124 201v7M138 198l5 6M178 192q18 14 36 0M182 198l-5 6M196 201v7M210 198l5 6"/></g>`}
  ${o.ojos !== "abiertos" ? "" : `<g stroke="${TINTA}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M104 194q20-22 40 0q-20 17-40 0ZM176 194q20-22 40 0q-20 17-40 0Z" fill="#FFF"/><circle cx="124" cy="192" r="8" fill="#6B3A1E"/><circle cx="196" cy="192" r="8" fill="#6B3A1E"/><path d="M104 194l-9-6M110 187l-7-8M216 194l9-6M210 187l7-8" fill="none"/></g>`}
  <path d="M160 196q-14 34-8 40 8 5 16 0" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>
  ${o.feliz ? "" : `<path d="M128 262q16-9 32-3 16-6 32 3-32 34-64 0Z" fill="#FF3D5A" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M128 262q32 9 64 0" fill="none" stroke="${TINTA}" stroke-width="2.4"/>`}
  ${!o.feliz ? "" : `<g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"><path d="M122 254q38 12 76 0q-4 40-38 40t-38-40Z" fill="#FF3D5A"/><path d="M129 258q31 8 62 0q-1 12-8 15-23 6-46 0-7-3-8-15Z" fill="#FFF" stroke-width="2"/></g>`}
  ${!o.brillos ? "" : `<g class="brillos" fill="#FFE800" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round">${[[40, 190, 1], [284, 172, 1.2], [270, 290, .8], [52, 280, .9], [292, 60, .9]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-20 5-5 20 0 5 5 0 20-5 5-20 0-5-5Z"/>`).join("")}</g>`}`;
}
function cara(o) {
  return `<svg class="cara-svg" viewBox="0 0 320 380" aria-hidden="true">${caraDentro(o)}</svg>`;
}
function rodaja(n, giro) {
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#2FB86A"/><circle cx="30" cy="30" r="19" fill="#E6F2A8"/><g fill="none" stroke="${TINTA}"><circle cx="30" cy="30" r="25" stroke-width="2.4"/><circle cx="30" cy="30" r="19" stroke-width="1.4"/></g><g fill="${TINTA}">${Array.from({ length: n }, (_, k) => `<ellipse cx="30" cy="19" rx="1.9" ry="4" transform="rotate(${k * 60 + giro} 30 30)"/>`).join("")}</g></svg>`;
}
function luna() {
  return `<svg viewBox="0 0 70 70" aria-hidden="true"><path d="M47 9A28 28 0 1 0 63 50 24 24 0 0 1 47 9Z" fill="#FFE800"/><path d="M44 6A28 28 0 1 0 60 47 24 24 0 0 1 44 6Z" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/></svg>`;
}
/* Tres poses: dos para bailar y una de estatua. */
function bailarina() {
  const cuerpo = (brazos, piernas, giro) => `<g transform="rotate(${giro} 150 190)"><path d="M125 122h58l34 104H95Z" fill="#FF7A2F"/><g fill="#F9BE97"><circle cx="154" cy="78" r="30"/></g><path d="M116 84c-8-50 72-58 74-6 14 8 10 34-4 34 4-30-14-38-34-40-18 4-24 18-24 40-14 0-20-18-12-28Z" fill="#FF48B0"/>
    <g fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="150" cy="76" r="30"/><path d="M121 118h58l34 104H91Z"/><path d="M112 82c-8-50 72-58 74-6 14 8 10 34-4 34 4-30-14-38-34-40-18 4-24 18-24 40-14 0-20-18-12-28Z"/><path d="M140 80h.1M161 80h.1M141 92q10 9 19 0"/><path d="${brazos}"/><path d="${piernas}"/></g></g>`;
  return `<svg viewBox="0 0 300 310" aria-hidden="true"><ellipse cx="150" cy="292" rx="104" ry="13" fill="#3D8BFF"/>
    <g class="pose pa">${cuerpo("M124 128L78 104 62 58M176 128l46 22 34-32", "M134 222l-14 34 8 32h-18M170 222l22 30-6 34h18", -7)}</g>
    <g class="pose pb">${cuerpo("M124 128L78 150 44 118M176 128l46-24 16-46", "M134 222l-22 30 6 34h-18M170 222l14 34-8 32h18", 7)}</g>
    <g class="pose pc">${cuerpo("M124 128L84 160 112 184M176 128l40-34-18-40", "M140 222v66h-18M168 222l30 22-26 24", 0)}</g></svg>`;
}

/* Las partes aparecen según data-malas; al ganar, el muñeco salta libre. */
function munecoAhorcado() {
  const linea = `fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 200 190" role="img" aria-label="Dibujo del ahorcado"><ellipse cx="104" cy="180" rx="86" ry="8" fill="#3D8BFF"/>
    <g class="palo"><path d="M40 178V18h92" fill="none" stroke="#FF7A2F" stroke-width="9" transform="translate(4 3)"/><path d="M16 178h52M40 178V14h92v20M40 46l30-32" ${linea}/></g>
    <g class="muneco">
      <g class="m1"><circle cx="135" cy="57" r="20" fill="#FFE800"/><circle cx="132" cy="54" r="20" ${linea}/><path class="bien-va" d="M125 51h.1M139 51h.1M125 61q7 6 14 0" ${linea}/><path class="mal-va" d="M121 47l7 7m0-7l-7 7M136 47l7 7m0-7l-7 7M126 65q6-6 12 0" ${linea} style="stroke-width:3"/></g>
      <g class="m2"><path d="M120 78h30v44h-30Z" fill="#FF48B0"/><path d="M117 75h30v44h-30Z" ${linea}/></g>
      <path class="m3 cuelga" d="M117 80l-17 28" ${linea}/><path class="m4 cuelga" d="M147 80l17 28" ${linea}/>
      <path class="arriba" d="M117 80L96 54M147 80l21-26" ${linea}/>
      <path class="m5" d="M124 119l-6 36h-9" ${linea}/><path class="m6" d="M140 119l6 36h9" ${linea}/>
    </g></svg>`;
}

function pepino() {
  return `<svg viewBox="0 0 64 72" aria-hidden="true"><g transform="translate(2 2)">${ICONOS[4]}</g></svg>`;
}

/* ---------- reto 4: pelota sobre el tapete ---------- */
function tapete() {
  return `<svg class="tapete" viewBox="0 0 320 320" role="img" aria-label="Pelota sobre un tapete con un círculo en el centro">
  <rect x="14" y="14" width="298" height="298" fill="#A78BFF"/>
  <g fill="${PAPEL}" opacity=".5">${Array.from({ length: 121 }, (_, k) => `<circle cx="${32 + (k % 11) * 26}" cy="${32 + Math.floor(k / 11) * 26}" r="2.4"/>`).join("")}</g>
  <rect x="8" y="8" width="298" height="298" fill="none" stroke="${TINTA}" stroke-width="3.5"/>
  <g id="huecos"></g>
  <g id="meta"><circle id="aro" r="56" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><path d="M-9 0H9M0-9V9" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/></g>
  <g id="pelota"><g class="bola"><circle cx="3" cy="3" r="22" fill="#FF48B0"/><circle r="22" fill="none" stroke="${TINTA}" stroke-width="3.5"/><g id="giro" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"><path d="M-20-8q20 10 40 0M-20 8q20 10 40 0"/></g></g></g></svg>`;
}

const COL_REST = ["#FF7A2F", "#2FB86A", "#FF48B0"];

/* ---------- sol de trama de puntos (portada) ---------- */
function trama() {
  let s = "";
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) {
    const px = x * 10 + (y % 2) * 5, py = y * 10, d = Math.hypot(px - 150, py - 150);
    if (d < 146) s += `<circle cx="${px}" cy="${py}" r="${(1 + 5 * (py / 300)).toFixed(1)}"/>`;
  }
  return `<svg class="trama" viewBox="0 0 300 300" aria-hidden="true"><g fill="#FF48B0">${s}</g></svg>`;
}
