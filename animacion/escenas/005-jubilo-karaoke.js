// ============================================================================
// "Júbilo" — video karaoke (motion lyrics) de una canción de alabanza (Salmo 24).
// Datos: 005-jubilo-karaoke.datos.js (LETRA con tiempos por palabra + RITMO: bpm, golpes, energía por cuadro).
// Un escenario nuevo por sección; todo se mueve al compás del bombo (RITMO.graves) y de los golpes.
// Render: CANCION=audio/jubilo.mp3 PARTES=4 animacion/render.sh 005-jubilo-karaoke
// ============================================================================
const DUR = Math.floor(RITMO.duracion * 10) / 10;
const PER = 60 / RITMO.bpm;
const TAU = Math.PI * 2;
const PAL = { gold: '#ffd23f', goldD: '#e0a516', coral: '#ff6b5b', pink: '#ff5fa2', mint: '#5ee0c0', sky: '#7cc6ff', purple: '#8b7bff', orange: '#ff9f43', lime: '#a8e05f', ink: '#1d1830' };
const CONF = [PAL.gold, PAL.coral, PAL.pink, PAL.mint, PAL.sky, PAL.purple, PAL.orange, PAL.lime];

// ---------- ritmo ----------
const fv = (arr, t) => (arr[clamp(Math.floor(t * RITMO.fps), 0, arr.length - 1)] || 0) / 99;
const kick = t => fv(RITMO.graves, t), ene = t => fv(RITMO.energia, t), hiF = t => fv(RITMO.agudos, t);
function beatAt(t) { const g = RITMO.golpes; let lo = 0, hi = g.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (g[m] <= t) { i = m; lo = m + 1; } else hi = m - 1; } return { i, ph: i < 0 ? 9 : (t - g[i]) / PER }; }
const pulse = (t, k = 5) => { const b = beatAt(t); return Math.exp(-b.ph * k); };
const beatN = t => beatAt(t).i;

// ---------- secciones (escenario, nombre en pantalla, color de acento) ----------
const L = LETRA, first = s => L.find(l => l.sec === s), last = s => [...L].reverse().find(l => l.sec === s);
const snap = x => { const b = beatAt(x); return b.i < 0 ? x : RITMO.golpes[b.i]; };
const SECS = [
  { id: 'intro', a: 0, name: 'INTRO', acc: PAL.gold, draw: sceneIntro },
  { id: 'fanfarria', a: snap(last('intro').b + 2.2), name: '¡TROMPETAS!', acc: PAL.orange, draw: sceneFanfarria },
  { id: 'verso1', a: snap(first('verso1').a - 0.6), name: 'VERSO 1', acc: PAL.mint, draw: sceneCampo },
  { id: 'precoro', a: snap(first('precoro').a - 0.4), name: 'PRE-CORO', acc: PAL.pink, draw: sceneEscenario },
  { id: 'coro1', a: snap(first('coro1').a - 0.8), name: 'CORO', acc: PAL.gold, draw: sceneCoro },
  { id: 'trompeta', a: snap(last('coro1').b + 0.5), name: 'INSTRUMENTAL', acc: PAL.purple, draw: sceneDisco },
  { id: 'verso2', a: snap(first('verso2').a - 0.6), name: 'VERSO 2', acc: PAL.sky, draw: scenePalacio },
  { id: 'puente', a: snap(last('verso2').b + 4.0), name: 'PUENTE', acc: PAL.orange, draw: sceneMontes },
  { id: 'fiesta', a: snap(last('puente').b + 0.3), name: 'INSTRUMENTAL', acc: PAL.lime, draw: sceneFiesta },
  { id: 'final', a: snap(first('coro3').a - 0.6), name: 'CORO FINAL', acc: PAL.gold, draw: sceneFinal },
];
SECS.forEach((s, i) => s.b = i < SECS.length - 1 ? SECS[i + 1].a : DUR);
const SHOTS = SECS; // para las herramientas de revisión (cuadro-por-toma.js)

// ---------- líneas: cuándo entra/sale cada una ----------
const GAP = 3.0;
L.forEach((l, i) => {
  const p = L[i - 1], n = L[i + 1];
  l.gapPrev = p ? l.a - p.b : 99; l.gapNext = n ? n.a - l.b : 99;
  l.inA = l.gapPrev > GAP ? l.a - 2.4 : l.a - 0.3;
  l.outB = l.gapNext > GAP ? l.b + 1.1 : n.a - 0.3;
  l.isLast = !n;
});
L.forEach((l, i) => { if (i && l.inA < L[i - 1].outB) l.inA = L[i - 1].outB; });

// ============================================================================
// ELEMENTOS DE DIBUJO (luz arriba-izquierda, sombra abajo-derecha, halos en lo luminoso)
// ============================================================================
function lg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }
function sky(ctx, stops) { ctx.fillStyle = lg(ctx, 0, 0, 0, H, stops); ctx.fillRect(-200, -200, W + 400, H + 400); }

function sunburst(ctx, t, x, y, colors, n = 24, alpha = 0.35, spin = 0.12) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * spin); ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) { ctx.fillStyle = colors[i % colors.length]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2600, i * TAU / n, (i + 0.5) * TAU / n); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// confeti en 3 planos (lejos: pequeño y lento; cerca: grande y rápido)
function confetti(ctx, t, n = 70, seed = 1, k = 1) {
  const r = rng(seed);
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < n / 3; i++) {
    const x0 = r() * W, sp = (60 + r() * 70) * (1 + layer * 0.7), ph = r() * 50, sz = (6 + r() * 6) * (1 + layer * 0.8), c = CONF[Math.floor(r() * CONF.length)], kind = r();
    const y = ((ph * 97 + t * sp) % (H + 120)) - 60, x = x0 + Math.sin(t * (1 + r()) + i) * 40 * (1 + layer);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * (2 + layer) + i); ctx.globalAlpha = (0.45 + layer * 0.25) * k;
    const flip = Math.abs(Math.cos(t * 3 + i)); ctx.scale(1, 0.25 + flip * 0.75);
    ctx.fillStyle = c; if (kind < 0.6) ctx.fillRect(-sz / 2, -sz * 0.35, sz, sz * 0.7); else { ctx.beginPath(); ctx.arc(0, 0, sz * 0.45, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-sz / 2, -sz * 0.35, sz * 0.4, sz * 0.2);
    ctx.restore();
  }
}
function sparkle(ctx, x, y, s, color = '#fff', a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; glow(ctx, 0, 0, s * 2.2, color, 0.5); ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? s * 0.22 : s; const an = i * Math.PI / 4; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function sparkles(ctx, t, n, seed, area = [0, 0, W, H], color = '#fff') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = area[0] + r() * area[2], y = area[1] + r() * area[3], sp = 1 + r() * 2, ph = r() * 9; const a = Math.max(0, Math.sin(t * sp + ph)); if (a > 0.05) sparkle(ctx, x, y, 6 + 14 * a * r(), color, a); }
}
// fuego artificial: nace en un golpe, se abre y cae
function firework(ctx, x, y, age, color, seed, R = 230) {
  if (age < 0 || age > 1.6) return;
  const r = rng(seed), p = ease.out(clamp(age / 0.9)), fade = 1 - clamp((age - 0.6) / 1.0);
  glow(ctx, x, y, R * 0.9 * p, color, 0.35 * fade);
  for (let i = 0; i < 26; i++) {
    const an = i * TAU / 26 + r() * 0.2, d = R * p * (0.75 + r() * 0.35), px = x + Math.cos(an) * d, py = y + Math.sin(an) * d + age * age * 60;
    ctx.strokeStyle = color; ctx.globalAlpha = fade * 0.7; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * d * 0.7, y + Math.sin(an) * d * 0.7 + age * age * 50); ctx.lineTo(px, py); ctx.stroke();
    ctx.globalAlpha = fade; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function fireworksOnBeats(ctx, t, every = 4, area = [200, 120, W - 400, 380], seed = 5, R = 230) {
  const b = beatN(t);
  for (let k = 0; k < 4; k++) {
    const bi = Math.floor(b / every) * every - k * every; if (bi < 0) continue;
    const r = rng(bi * 13 + seed), bt = RITMO.golpes[bi];
    firework(ctx, area[0] + r() * area[2], area[1] + r() * area[3], t - bt, CONF[Math.floor(r() * CONF.length)], bi, R * (0.7 + r() * 0.5));
  }
}
// nota musical con volumen
function note(ctx, x, y, s, color, rot = 0, dbl = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const d = shadeHex(color, -0.25);
  ctx.fillStyle = d; ctx.fillRect(14, -78, 9, 80); if (dbl) { ctx.fillRect(64, -92, 9, 80); ctx.beginPath(); ctx.moveTo(14, -78); ctx.lineTo(73, -92); ctx.lineTo(73, -72); ctx.lineTo(14, -58); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(23, -78); ctx.quadraticCurveTo(58, -60, 44, -24); ctx.quadraticCurveTo(48, -52, 23, -56); ctx.fill(); }
  for (const hx of dbl ? [0, 50] : [0]) {
    ctx.save(); ctx.translate(hx, hx ? -14 : 0); ctx.rotate(-0.4); ctx.fillStyle = lg(ctx, -20, -14, 20, 14, [shadeHex(color, 0.25), color, d]); ctx.beginPath(); ctx.ellipse(0, 0, 24, 17, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-8, -6, 7, 4, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
function floatingNotes(ctx, t, n, seed, a = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, sp = 40 + r() * 70, ph = r() * 40, s = 0.6 + r() * 0.9, c = CONF[i % CONF.length];
    const y = H + 100 - ((ph * 61 + t * sp) % (H + 260)), x = x0 + Math.sin(t * 1.3 + i) * 50;
    ctx.globalAlpha = a * clamp((H + 60 - y) / 200) * clamp((y + 60) / 200);
    note(ctx, x, y, s * (1 + 0.12 * pulse(t)), c, Math.sin(t * 2 + i) * 0.3, i % 3 === 0);
  }
  ctx.globalAlpha = 1;
}
// corona dorada con joyas
function crown(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.4) * 0.05);
  glow(ctx, 0, -10, 230, '#fff1a8', 0.45);
  softShadow(ctx, 6, 70, 150, 18, 0.25);
  ctx.beginPath(); ctx.moveTo(-140, 60); ctx.lineTo(-155, -60); ctx.lineTo(-80, 0); ctx.lineTo(0, -95); ctx.lineTo(80, 0); ctx.lineTo(155, -60); ctx.lineTo(140, 60); ctx.closePath();
  ctx.fillStyle = lg(ctx, -150, -90, 150, 60, ['#fff3a6', PAL.gold, '#f0b21c', '#c98a0e']); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(120,60,0,0.18)'; ctx.fillRect(30, -100, 140, 170); ctx.restore();
  ctx.fillStyle = lg(ctx, 0, 30, 0, 75, ['#f4c23a', '#c98a0e']); rrect(ctx, -146, 30, 292, 40, 14); ctx.fill();
  const gems = [[-90, 50, PAL.coral], [0, 50, PAL.sky], [90, 50, PAL.mint], [0, -20, PAL.pink]];
  gems.forEach(([gx, gy, c], i) => { ctx.fillStyle = lg(ctx, gx - 14, gy - 14, gx + 14, gy + 14, [shadeHex(c, 0.5), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.ellipse(gx, gy, 16, 16, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(gx - 5, gy - 5, 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; });
  for (const [px, py] of [[-155, -60], [0, -95], [155, -60]]) { ctx.fillStyle = lg(ctx, px - 14, py - 14, px + 14, py + 14, ['#fff8d0', PAL.gold, '#d39a14']); ctx.beginPath(); ctx.arc(px, py, 16, 0, TAU); ctx.fill(); }
  sparkle(ctx, -60 + Math.sin(t * 2) * 30, -30, 18 + 8 * Math.sin(t * 5), '#fff', 0.9);
  ctx.restore();
}
// trompeta dorada con estandarte
function trumpet(ctx, x, y, s, rot, t, blow, flagColor = PAL.coral) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // estandarte que cuelga y ondea
  ctx.save(); ctx.translate(-40, 8);
  ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 0; i <= 10; i++) ctx.lineTo(i * 16, Math.sin(t * 5 + i * 0.6) * 4 * i / 10);
  for (let i = 10; i >= 0; i--) ctx.lineTo(i * 16 + (i === 5 ? 0 : 0), 120 + Math.sin(t * 5 + i * 0.6) * 6 * i / 10 - (i === 5 ? 22 : 0));
  ctx.closePath(); ctx.fillStyle = lg(ctx, 0, 0, 160, 120, [shadeHex(flagColor, 0.2), flagColor, shadeHex(flagColor, -0.25)]); ctx.fill();
  ctx.fillStyle = PAL.gold; ctx.fillRect(0, -2, 162, 10);
  sparkle(ctx, 80, 55, 22, '#fff8d0', 0.95); ctx.restore();
  // tubo
  ctx.fillStyle = lg(ctx, 0, -14, 0, 14, ['#fff3a6', PAL.gold, '#c98a0e']); rrect(ctx, -150, -11, 300, 22, 10); ctx.fill();
  rrect(ctx, -60, 22, 160, 18, 9); ctx.fill();
  for (const vx of [-10, 25, 60]) { ctx.fillStyle = '#d6a11c'; ctx.fillRect(vx, -34, 16, 60); ctx.fillStyle = '#fff3a6'; rrect(ctx, vx - 4, -46 - (blow > 0.5 && vx === 25 ? -6 : 0), 24, 14, 6); ctx.fill(); }
  ctx.fillStyle = '#d6a11c'; rrect(ctx, -172, -9, 30, 18, 8); ctx.fill();
  // campana
  const bw = 1 + 0.12 * blow; ctx.save(); ctx.translate(150, 0); ctx.scale(bw, bw);
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(60, -16, 95, -70); ctx.lineTo(95, 70); ctx.quadraticCurveTo(60, 16, 0, 12); ctx.closePath();
  ctx.fillStyle = lg(ctx, 0, -70, 0, 70, ['#fff6bf', PAL.gold, '#c98a0e']); ctx.fill();
  ctx.fillStyle = lg(ctx, 90, -70, 100, 70, ['#ffe680', '#b97c0a']); ctx.beginPath(); ctx.ellipse(95, 0, 13, 70, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // sonido: ondas de colores que salen de la campana
  for (let k = 0; k < 3; k++) { const a = blow * (1 - k * 0.28); if (a <= 0) continue; ctx.strokeStyle = CONF[k + 1]; ctx.globalAlpha = a; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(260 + k * 50 + blow * 20, 0, 40 + k * 28, -0.8, 0.8); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.restore();
}
// puertas eternas: arco de piedra dorada + dos hojas que se abren (open 0..1) con luz detrás
function gates(ctx, cx, by, s, open, t, inner = ['#fff8d6', '#ffd66b', '#ff9f43']) {
  ctx.save(); ctx.translate(cx, by); ctx.scale(s, s);
  const w = 300, h = 520;
  // luz del otro lado
  ctx.save(); ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w, -h + w); ctx.arc(0, -h + w, w, Math.PI, 0); ctx.lineTo(w, 0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = lg(ctx, 0, -h, 0, 0, inner); ctx.fillRect(-w, -h, w * 2, h);
  sunburst(ctx, t, 0, -h * 0.45, ['#ffffff', '#fff0a0'], 18, 0.35 * open, 0.3);
  ctx.restore();
  glow(ctx, 0, -h * 0.45, 900 * (0.3 + open), '#fff2b0', 0.55 * open);
  // hojas de la puerta (se abren hacia los lados: escala horizontal)
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * w, 0); ctx.scale(side * (1 - open * 0.88), 1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-w, 0); ctx.lineTo(-w, -h + w); ctx.quadraticCurveTo(-w, -h, 0, -h); ctx.closePath();
    ctx.fillStyle = lg(ctx, -w, -h, 0, 0, side < 0 ? ['#ffe27a', '#f0b21c', '#b8780a'] : ['#f6c53a', '#d89a12', '#a86a06']); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(120,70,0,0.35)'; ctx.lineWidth = 10; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-w * k / 4, 0); ctx.lineTo(-w * k / 4, -h); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,250,210,0.5)'; ctx.lineWidth = 12; rrect(ctx, -w + 40, -h + 200, w - 80, 120, 16); ctx.stroke(); rrect(ctx, -w + 40, -170, w - 80, 120, 16); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w, -h, 40, h);
    ctx.restore();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(-40, -h * 0.42, 16, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // marco: pilares y arco
  for (const side of [-1, 1]) {
    ctx.fillStyle = lg(ctx, side * w - 70, 0, side * w + 70, 0, ['#fff1c0', '#e9c37a', '#b88a3e']); ctx.fillRect(side * (w + 35) - 35, -h + 40, 70, h - 40);
    ctx.fillStyle = '#c9974a'; ctx.fillRect(side * (w + 35) - 48, -30, 96, 30); ctx.fillRect(side * (w + 35) - 48, -h + 30, 96, 26);
  }
  ctx.lineWidth = 70; ctx.strokeStyle = lg(ctx, -w, -h, w, -h + w, ['#fff1c0', '#e9c37a', '#b88a3e']); ctx.beginPath(); ctx.arc(0, -h + w, w + 35, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, -h - 20, 30, 0, TAU); ctx.fill(); glow(ctx, 0, -h - 20, 110, PAL.gold, 0.6);
  ctx.restore();
}
function hills(ctx, t, base, colors, amp = 60, speed = 10) {
  colors.forEach((c, i) => {
    const y0 = base + i * 90, a = amp * (0.6 + i * 0.4), off = t * speed * (1 + i * 1.2) + i * 300, f = 0.0035 - i * 0.0006;
    ctx.beginPath(); ctx.moveTo(-50, H + 50);
    for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, y0 - a * (Math.sin((x + off) * f) * 0.6 + Math.sin((x + off) * f * 2.3 + i) * 0.4));
    ctx.lineTo(W + 50, H + 50); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, y0 - a, 0, H, [shadeHex(c, 0.18), c, shadeHex(c, -0.22)]); ctx.fill();
  });
}
function cloud(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(80,60,140,0.18)'; for (const [cx, cy, r] of [[-60, 18, 50], [0, 8, 70], [70, 18, 48]]) { ctx.beginPath(); ctx.arc(cx + 8, cy + 10, r, 0, TAU); ctx.fill(); }
  ctx.beginPath(); for (const [cx, cy, r] of [[-60, 18, 50], [0, 8, 70], [70, 18, 48], [30, -20, 50]]) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }
  ctx.fillStyle = lg(ctx, 0, -70, 0, 70, ['#ffffff', '#ffffff', '#dfe3fb']); ctx.fill('nonzero');
  ctx.restore();
}
function balloon(ctx, x, y, s, c, t, i) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.2 + i) * 0.08);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 62); ctx.quadraticCurveTo(15 * Math.sin(t * 2 + i), 120, 0, 190); ctx.stroke();
  ctx.fillStyle = lg(ctx, -40, -60, 40, 60, [shadeHex(c, 0.35), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.ellipse(0, 0, 48, 60, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, 66); ctx.lineTo(8, 66); ctx.lineTo(0, 56); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-17, -22, 10, 17, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
function flower(ctx, x, y, s, c, t, bounce) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 - 0.08 * bounce)); ctx.rotate(Math.sin(t * 2 + x) * 0.08);
  ctx.strokeStyle = '#2f9e5b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -40, 0, -80); ctx.stroke();
  ctx.fillStyle = '#3cbf6e'; ctx.beginPath(); ctx.ellipse(12, -35, 16, 7, -0.6, 0, TAU); ctx.fill();
  ctx.translate(0, -84); ctx.rotate(t * 0.8 + x);
  for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.fillStyle = i % 2 ? c : shadeHex(c, 0.2); ctx.beginPath(); ctx.ellipse(0, -18, 11, 18, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill(); ctx.fillStyle = '#c98a0e'; ctx.beginPath(); ctx.arc(3, 3, 5, 0, TAU); ctx.fill();
  ctx.restore();
}
function bird(ctx, x, y, s, t, i) { const f = Math.sin(t * 9 + i * 2); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(60,40,110,0.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, -f * 14); ctx.quadraticCurveTo(-14, -10 - f * 4, 0, 0); ctx.quadraticCurveTo(14, -10 - f * 4, 30, -f * 14); ctx.stroke(); ctx.restore(); }
function spotlight(ctx, x, y, ang, len, c, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = lg(ctx, 0, 0, 0, len, [`rgba(${toRGB(c)},${a})`, `rgba(${toRGB(c)},0)`]);
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(len * 0.22, len); ctx.lineTo(-len * 0.22, len); ctx.closePath(); ctx.fill(); ctx.restore();
}
function eqBars(ctx, t, y, n, h, alpha = 0.9) {
  const k = kick(t), e = ene(t), w = W / n;
  for (let i = 0; i < n; i++) {
    const v = clamp(0.15 + 0.85 * (0.5 * e + 0.5 * k) * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + t * 6 + Math.sin(i))))) * h;
    const c = CONF[i % CONF.length]; ctx.globalAlpha = alpha;
    ctx.fillStyle = lg(ctx, 0, y - v, 0, y, [shadeHex(c, 0.35), c, shadeHex(c, -0.3)]); rrect(ctx, i * w + 4, y - v, w - 8, v, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.globalAlpha = alpha * 0.8; ctx.fillRect(i * w + 4, y - v - 14, w - 8, 6);
  }
  ctx.globalAlpha = 1;
}
function discoBall(ctx, x, y, r, t) {
  ctx.strokeStyle = '#ccc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x, y - r); ctx.stroke();
  glow(ctx, x, y, r * 2.6, '#ffffff', 0.35);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = lg(ctx, x - r, y - r, x + r, y + r, ['#f4f4ff', '#9aa0c8', '#4a4f7a']); ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  const rows = 10, sp = t * 0.8;
  for (let j = 0; j < rows; j++) { const lat = -Math.PI / 2 + (j + 0.5) * Math.PI / rows, cy = y + Math.sin(lat) * r, rr = Math.cos(lat) * r, cols = Math.max(4, Math.round(16 * Math.cos(lat)));
    for (let i = 0; i < cols; i++) { const lon = i * TAU / cols + sp; const cz = Math.cos(lon); if (cz < 0) continue; const cx = x + Math.sin(lon) * rr; const b = 0.3 + 0.7 * Math.max(0, Math.sin(lon * 3 + j + t * 4)); ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.6 * b * cz})`; ctx.fillRect(cx - 7 * cz, cy - 6, 13 * cz, 11); } }
  ctx.restore();
  for (let i = 0; i < 5; i++) { const an = t * 2 + i * 1.3; sparkle(ctx, x + Math.cos(an) * r * 0.7, y + Math.sin(an * 1.3) * r * 0.6, 10 + 10 * Math.abs(Math.sin(t * 5 + i)), '#fff', 0.9); }
}
function checkerFloor(ctx, t, horizon, c1, c2) {
  const vx = W / 2, rows = 12, cols = 18, off = (t * 1.2) % 1;
  for (let j = 0; j < rows; j++) {
    const z0 = (j + off) / rows, z1 = (j + 1 + off) / rows, y0 = horizon + (H - horizon) * z0 * z0, y1 = horizon + (H - horizon) * Math.min(1.3, z1 * z1);
    for (let i = -cols; i < cols; i++) {
      const x0a = vx + (i * 220) * z0 * z0, x1a = vx + ((i + 1) * 220) * z0 * z0, x0b = vx + (i * 220) * z1 * z1, x1b = vx + ((i + 1) * 220) * z1 * z1;
      ctx.fillStyle = (i + j) % 2 ? c1 : c2; ctx.beginPath(); ctx.moveTo(x0a, y0); ctx.lineTo(x1a, y0); ctx.lineTo(x1b, y1); ctx.lineTo(x0b, y1); ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = lg(ctx, 0, horizon, 0, horizon + 160, ['rgba(40,10,80,0.85)', 'rgba(40,10,80,0)']); ctx.fillRect(0, horizon, W, 160);
}
function column(ctx, x, top, bot, w, c) {
  ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [shadeHex(c, 0.35), c, shadeHex(c, -0.35)]); ctx.fillRect(x - w / 2, top, w, bot - top);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + k * w / 4, top); ctx.lineTo(x - w / 2 + k * w / 4, bot); ctx.stroke(); }
  ctx.fillStyle = shadeHex(c, 0.15); ctx.fillRect(x - w * 0.65, top - 26, w * 1.3, 30); ctx.fillRect(x - w * 0.65, bot - 10, w * 1.3, 30);
}
function banner(ctx, x, y, w, h, c, t, i) {
  ctx.save(); ctx.translate(x, y); const sw = Math.sin(t * 2 + i) * 0.05; ctx.rotate(sw);
  ctx.fillStyle = PAL.gold; ctx.fillRect(-w / 2 - 12, -8, w + 24, 14);
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.lineTo(0, h - 50); ctx.lineTo(-w / 2, h); ctx.closePath();
  ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, h, [shadeHex(c, 0.25), c, shadeHex(c, -0.3)]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-w / 2, 0, w * 0.18, h - 20);
  crownIcon(ctx, 0, h * 0.4, w / 110);
  ctx.restore();
}
function throne(ctx, x, y, s, t) { // trono dorado con cojín rojo, luz arriba-izquierda
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); softShadow(ctx, 10, 0, 230, 26, 0.3);
  const gold = (x0, y0, x1, y1) => lg(ctx, x0, y0, x1, y1, ['#fff6c8', '#f4c23a', '#c98a0e']);
  ctx.fillStyle = gold(-130, -380, 130, -100); ctx.beginPath(); ctx.moveTo(-120, -150); ctx.lineTo(-120, -300); ctx.quadraticCurveTo(-120, -400, 0, -410); ctx.quadraticCurveTo(120, -400, 120, -300); ctx.lineTo(120, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lg(ctx, -90, -360, 90, -170, ['#ff7aa0', '#e0335f', '#a01f45']); ctx.beginPath(); ctx.moveTo(-85, -170); ctx.lineTo(-85, -290); ctx.quadraticCurveTo(-85, -365, 0, -372); ctx.quadraticCurveTo(85, -365, 85, -290); ctx.lineTo(85, -170); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; rrect(ctx, -70, -340, 26, 150, 13); ctx.fill();
  for (const sx of [-1, 1]) { ctx.fillStyle = gold(sx * 150 - 30, -200, sx * 150 + 30, 0); rrect(ctx, sx * 150 - 32, -210, 64, 210, 18); ctx.fill(); ctx.fillStyle = gold(sx * 150 - 40, -240, sx * 150 + 40, -200); ctx.beginPath(); ctx.arc(sx * 150, -214, 40, 0, TAU); ctx.fill(); }
  ctx.fillStyle = gold(-130, -170, 130, -40); rrect(ctx, -135, -170, 270, 70, 20); ctx.fill();
  ctx.fillStyle = lg(ctx, 0, -190, 0, -150, ['#ff8fb0', '#d6336c']); rrect(ctx, -115, -195, 230, 44, 22); ctx.fill();
  ctx.fillStyle = gold(-110, -100, 110, 0); ctx.fillRect(-110, -100, 40, 100); ctx.fillRect(70, -100, 40, 100);
  ctx.fillStyle = 'rgba(120,60,0,0.2)'; ctx.fillRect(70, -100, 40, 100);
  sparkle(ctx, -80 + 40 * Math.sin(t * 1.7), -330, 16 + 6 * Math.sin(t * 4), '#fff', 0.9);
  ctx.restore();
}
function crownIcon(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.moveTo(-30, 18); ctx.lineTo(-34, -16); ctx.lineTo(-15, 0); ctx.lineTo(0, -24); ctx.lineTo(15, 0); ctx.lineTo(34, -16); ctx.lineTo(30, 18); ctx.closePath(); ctx.fill(); ctx.restore(); }
function flagLine(ctx, t, y0, sag, seed, scale = 1) { // guirnalda de banderines
  const r = rng(seed), n = 16;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath();
  const Y = x => y0 + sag * Math.sin(Math.PI * x / W) + Math.sin(t * 1.5 + x * 0.004 + seed) * 8;
  for (let x = -20; x <= W + 20; x += 40) ctx.lineTo(x, Y(x)); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * W / n, y = Y(x), c = CONF[Math.floor(r() * CONF.length)], sw = Math.sin(t * 3 + i) * 0.15;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(scale, scale);
    ctx.fillStyle = lg(ctx, -34, 0, 34, 70, [shadeHex(c, 0.25), c, shadeHex(c, -0.25)]);
    ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.lineTo(36, 64); for (let k = 0; k < 6; k++) ctx.lineTo(36 - (k + 0.5) * 12, 64 + (k % 2 ? 0 : 10)); ctx.lineTo(-36, 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(0, 26, 9, 0, TAU); ctx.fill(); ctx.fillRect(-20, 42, 40, 5);
    ctx.restore();
  }
}
function lantern(ctx, x, y, s, c, t, i) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6 + i) * 0.1); ctx.scale(s, s);
  ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, -60); ctx.stroke();
  glow(ctx, 0, 0, 140, c, 0.55);
  ctx.fillStyle = lg(ctx, -50, -55, 50, 55, [shadeHex(c, 0.5), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.ellipse(0, 0, 52, 60, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 3; for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(0, 0, 52 * Math.abs(k) + 1, 60, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = '#3a2b55'; ctx.fillRect(-22, -66, 44, 12); ctx.fillRect(-22, 54, 44, 12);
  ctx.restore();
}
function stars(ctx, t, n, seed, maxY = H * 0.6) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * maxY, s = r(), a = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.6 + s * 2) + i)); ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.beginPath(); ctx.arc(x, y, 1 + s * 2.4, 0, TAU); ctx.fill(); } }
function people(ctx, t, y, n, seed, color = 'rgba(30,15,60,0.92)', jump = 1) { // público con brazos arriba, saltando al compás
  const r = rng(seed), p = pulse(t, 6);
  for (let i = 0; i < n; i++) {
    const x = (i + r() * 0.6) * W / n, s = 0.8 + r() * 0.5, hop = jump * p * (14 + r() * 18) * (i % 2 ? 1 : 0.6), up = Math.sin(t * 3 + i) * 0.3;
    ctx.save(); ctx.translate(x, y - hop); ctx.scale(s, s); ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, -120, 26, 0, TAU); ctx.fill(); rrect(ctx, -32, -96, 64, 130, 28); ctx.fill();
    ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = color;
    ctx.beginPath(); ctx.moveTo(-24, -84); ctx.lineTo(-52 + up * 20, -170 - up * 20); ctx.moveTo(24, -84); ctx.lineTo(52 - up * 20, -170 + up * 20); ctx.stroke();
    ctx.restore();
  }
}
function sun(ctx, x, y, r, t) {
  glow(ctx, x, y, r * 3.2, '#fff2a8', 0.6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25); ctx.fillStyle = 'rgba(255,220,90,0.55)';
  for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(r * 1.1, -12); ctx.lineTo(r * 1.55 + 14 * pulse(t), 0); ctx.lineTo(r * 1.1, 12); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = lg(ctx, x - r, y - r, x + r, y + r, ['#fffbe0', '#ffe066', '#ffb627']); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU); ctx.fill();
}

// ============================================================================
// ESCENARIOS (uno por sección). lt = tiempo dentro de la sección, d = duración.
// ============================================================================
function sceneIntro(ctx, t, lt, d) {
  // amanecer solemne: cielo violeta → dorado, estrellas, montes lejanos y las puertas cerradas
  sky(ctx, ['#1a1046', '#3b1f7a', '#8a3d9c', '#ff9b6a', '#ffd27a']);
  stars(ctx, t, 140, 3, H * 0.55);
  rays(ctx, t * 0.4, W / 2, 700, 'rgba(255,230,160,0.07)', 18);
  hills(ctx, t * 0.3, 760, ['#6b3d8f', '#4a2a73', '#2c1a52'], 50, 6);
  // las puertas se abren con "¡Y entrará el Rey de gloria!"
  const open = ease.inOut(prog(t, L[2].a, L[2].b + 0.6)) * 0.55 + ease.inOut(prog(t, L[4].a, SECS[1].a)) * 0.45;
  gates(ctx, W / 2, 790, 0.85 + 0.03 * Math.sin(t * 0.5), open, t);
  softShadow(ctx, W / 2, 795, 380, 30, 0.35);
  sparkles(ctx, t, 18, 9, [300, 100, W - 600, 500], '#fff4c8');
  // polvo dorado que sube
  const r = rng(4); for (let i = 0; i < 40; i++) { const x = r() * W, y = H - ((r() * 900 + t * (20 + r() * 30)) % H), s = 2 + r() * 3; ctx.fillStyle = `rgba(255,225,140,${0.25 + 0.5 * r()})`; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 20, y, s, 0, TAU); ctx.fill(); }
  // aparición desde negro
  if (t < 1.5) { ctx.fillStyle = `rgba(0,0,0,${1 - ease.out(t / 1.5)})`; ctx.fillRect(0, 0, W, H); }
}
function sceneFanfarria(ctx, t, lt, d) {
  // las puertas se abren de par en par: explosión de luz, trompetas que tocan en cada golpe y el título
  sky(ctx, ['#ff7aa8', '#ffb35c', '#ffe27a']);
  sunburst(ctx, t, W / 2, 470, ['#ffffff', '#fff0a8', '#ffd0e0', '#ffe2b0'], 28, 0.45, 0.15 + 0.1 * kick(t));
  glow(ctx, W / 2, 470, 900, '#ffffff', 0.5);
  hills(ctx, t * 0.5, 820, ['#ff8fb1', '#e86a9a', '#c24d86'], 40, 12);
  gates(ctx, W / 2, 860, 0.82, 1, t);
  confetti(ctx, t, 60, 11, ease.out(prog(lt, 0, 3)));
  const blowL = pulse(t, 6), blowR = pulse(t + PER, 6);
  const enter = ease.back(prog(lt, 0.3, 1.6));
  trumpet(ctx, -120 + 470 * enter, 300 + 10 * Math.sin(t * 2), 1.15, -0.35 + 0.05 * blowL, t, blowL, PAL.coral);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, -120 + 470 * enter, 300 + 10 * Math.sin(t * 2 + 1), 1.15, -0.35 + 0.05 * blowR, t, blowR, PAL.purple); ctx.restore();
  // título JÚBILO letra por letra
  const word = 'JÚBILO', s0 = 1.2;
  ctx.font = '230px Lilita'; const tw = ctx.measureText(word).width; let x = W / 2 - tw / 2;
  [...word].forEach((ch, i) => {
    const cw = ctx.measureText(ch).width, st = s0 + i * PER, sc = pop(lt, st, 0.7);
    if (sc > 0) { ctx.save(); ctx.translate(x + cw / 2, 480 + Math.sin(t * 3 + i) * 10 - 22 * pulse(t + i * 0.1, 7)); ctx.scale(sc, sc); ctx.rotate(Math.sin(t * 2 + i) * 0.05);
      text(ctx, ch, 0, 0, { size: 230, fill: CONF[i % CONF.length], lw: 30 }); ctx.restore(); }
    x += cw;
  });
  const sub = ease.out(prog(lt, s0 + 7 * PER, s0 + 9 * PER));
  if (sub > 0) { ctx.globalAlpha = sub; text(ctx, '¡ALZAD, OH PUERTAS!', W / 2, 640 + (1 - sub) * 30, { size: 64, fill: '#fff', lw: 12 }); ctx.globalAlpha = 1; }
  if (lt < 0.6) { ctx.fillStyle = `rgba(255,255,255,${1 - lt / 0.6})`; ctx.fillRect(0, 0, W, H); }
}
function sceneCampo(ctx, t, lt, d) {
  // "toda la creación proclama": cielo turquesa, sol, colinas, globos, flores que bailan
  sky(ctx, ['#4fc3f7', '#7fd8ff', '#c8f3ff', '#fff2d0']);
  for (let i = 0; i < 5; i++) bird(ctx, ((i * 300 + t * 70) % (W + 300)) - 150, 330 + Math.sin(t + i) * 30 + i * 22, 0.7, t, i);
  sun(ctx, 1560, 220, 95 + 8 * kick(t), t);
  for (let i = 0; i < 5; i++) cloud(ctx, ((i * 470 + t * (14 + i * 4)) % (W + 400)) - 200, 140 + (i % 3) * 70, 0.7 + (i % 2) * 0.35, 0.9);
  hills(ctx, t * 0.6, 640, ['#9be36d', '#5cc46b', '#2f9e5b'], 55, 8);
  const r = rng(21);
  for (let i = 0; i < 7; i++) { const x = (i * 290 + 120 + t * 18) % (W + 200) - 100, y = 420 - ((t * (25 + i * 5) + i * 140) % 520); balloon(ctx, x + Math.sin(t + i) * 30, y + 200, 0.8 + (i % 3) * 0.2, CONF[i % CONF.length], t, i); }
  const p = pulse(t, 6);
  for (let i = 0; i < 16; i++) { const x = 40 + i * 122 + r() * 40, y = 1000 + r() * 70; flower(ctx, x, y, 0.9 + r() * 0.5, CONF[i % CONF.length], t, p); }
  sparkles(ctx, t, 10, 31, [0, 0, W, 600], '#ffffff');
}
function sceneEscenario(ctx, t, lt, d) {
  // pre-coro: el escenario se enciende y la energía sube (luces que barren, ecualizador, público)
  const up = prog(lt, 0, d);
  sky(ctx, ['#2a0e5e', '#6a1b8a', '#d63384', '#ff8c42']);
  rays(ctx, t, W / 2, H + 100, `rgba(255,220,180,${0.05 + 0.06 * up})`, 20);
  const cols = [PAL.pink, PAL.gold, PAL.mint, PAL.sky, PAL.orange];
  for (let i = 0; i < 5; i++) spotlight(ctx, 160 + i * 400, -30, Math.sin(t * (0.8 + i * 0.15) + i) * 0.5, 1200, cols[i], 0.22 + 0.25 * kick(t));
  for (let i = 0; i < 5; i++) { glow(ctx, 160 + i * 400, 0, 90, cols[i], 0.8); }
  // tarima con escalones de luz
  ctx.fillStyle = lg(ctx, 0, 760, 0, H, ['#3b1460', '#1d0b36']); ctx.fillRect(0, 760, W, H - 760);
  for (let k = 0; k < 3; k++) { const y = 760 + k * 50, c = cols[(beatN(t) + k) % cols.length]; ctx.fillStyle = c; ctx.globalAlpha = 0.35 + 0.4 * pulse(t + k * 0.1); ctx.fillRect(0, y, W, 8); glow(ctx, W / 2, y, 500, c, 0.15); }
  ctx.globalAlpha = 1;
  eqBars(ctx, t, 760, 24, 300 + 120 * up, 0.55);
  people(ctx, t, H + 60, 14, 5, 'rgba(20,8,45,0.95)', 0.6 + up);
  sparkles(ctx, t, 14 + 10 * up, 41, [0, 0, W, 500], '#ffe6f2');
}
function sceneCoro(ctx, t, lt, d) {
  // ¡explosión de júbilo!: rayos multicolor, puertas abiertas a los lados, corona, fuegos y confeti
  sky(ctx, ['#ff3d7f', '#ff8a3d', '#ffd23f']);
  sunburst(ctx, t, W / 2, 360, ['#ff5fa2', '#ffd23f', '#5ee0c0', '#7cc6ff', '#ff9f43', '#8b7bff'], 24, 0.4, 0.18);
  glow(ctx, W / 2, 360, 700, '#ffffff', 0.45 + 0.2 * kick(t));
  fireworksOnBeats(ctx, t, 4, [150, 80, W - 300, 260], 7, 200);
  gates(ctx, 230, 1000, 0.62, 1, t, ['#fff8d6', '#ffe2f0', '#ff9fcb']);
  gates(ctx, W - 230, 1000, 0.62, 1, t, ['#fff8d6', '#d9fff4', '#7fe3c8']);
  crown(ctx, W / 2, 300 - 16 * pulse(t, 6) + Math.sin(t * 1.5) * 8, 1.05 + 0.06 * kick(t), t);
  confetti(ctx, t, 90, 13);
  people(ctx, t, H + 80, 18, 9, 'rgba(60,15,70,0.85)', 1.3);
}
function sceneDisco(ctx, t, lt, d) {
  // solo de trompeta: pista disco-ska con piso de cuadros, bola de espejos y notas volando
  sky(ctx, ['#1b0f4a', '#3d1a8f', '#7b2fbf']);
  const cols = [PAL.pink, PAL.mint, PAL.gold, PAL.sky];
  for (let i = 0; i < 4; i++) spotlight(ctx, W / 2 + (i - 1.5) * 300, -40, Math.sin(t * 1.2 + i * 1.7) * 0.7, 1300, cols[i], 0.3);
  checkerFloor(ctx, t * (RITMO.bpm / 120), 600, '#f5f0ff', '#2a1a55');
  // anillos de luz en el piso al golpe
  const p = pulse(t, 4); ctx.strokeStyle = cols[beatN(t) % 4]; ctx.lineWidth = 10; ctx.globalAlpha = p; ctx.beginPath(); ctx.ellipse(W / 2, 900, 300 + (1 - p) * 500, 60 + (1 - p) * 110, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  discoBall(ctx, W / 2, 200 + Math.sin(t) * 8, 110, t);
  // dos trompetas que "bailan" a los lados
  const bl = pulse(t, 6), br = pulse(t + PER / 2, 6);
  trumpet(ctx, 330, 520 + 20 * Math.sin(t * 4), 0.95, -0.25 + 0.12 * Math.sin(t * 4), t, bl, PAL.mint);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, 330, 520 + 20 * Math.sin(t * 4 + 2), 0.95, -0.25 + 0.12 * Math.sin(t * 4 + 2), t, br, PAL.pink); ctx.restore();
  floatingNotes(ctx, t, 14, 51);
  sparkles(ctx, t, 18, 61, [0, 0, W, 560], '#ffffff');
}
function scenePalacio(ctx, t, lt, d) {
  // "con autoridad y majestad": salón real luminoso, columnas en 3 planos, estandartes, alfombra y trono de luz
  sky(ctx, ['#2b3f9e', '#4f6bd8', '#9ab4ff', '#ffe9b8']);
  glow(ctx, W / 2, 430, 760, '#fff3c4', 0.6);
  sunburst(ctx, t, W / 2, 430, ['#ffffff', '#fff0b8'], 20, 0.18, 0.08);
  // trono de luz al fondo con corona
  throne(ctx, W / 2, 700, 1, t);
  crown(ctx, W / 2, 235 + Math.sin(t * 1.3) * 10 - 12 * pulse(t, 6), 0.6, t);
  // piso con alfombra en perspectiva
  ctx.fillStyle = lg(ctx, 0, 700, 0, H, ['#c7b8ff', '#8f7ae0']); ctx.fillRect(0, 700, W, H - 700);
  ctx.fillStyle = lg(ctx, 0, 700, 0, H, ['#ff6b8a', '#d6336c']); ctx.beginPath(); ctx.moveTo(W / 2 - 110, 700); ctx.lineTo(W / 2 + 110, 700); ctx.lineTo(W / 2 + 520, H); ctx.lineTo(W / 2 - 520, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.gold; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(W / 2 + s * 110, 700); ctx.lineTo(W / 2 + s * 125, 700); ctx.lineTo(W / 2 + s * 560, H); ctx.lineTo(W / 2 + s * 520, H); ctx.closePath(); ctx.fill(); }
  // columnas: lejos, medio, cerca (paralaje)
  const drift = Math.sin(t * 0.3) * 1;
  [[0.55, 0.45, '#d8ccff'], [0.8, 0.7, '#e9e1ff'], [1.15, 1, '#ffffff']].forEach(([sc, a, c], k) => {
    for (const s of [-1, 1]) { const x = W / 2 + s * (330 + k * 230) + drift * (k + 1) * 20 * s; ctx.globalAlpha = a; column(ctx, x, 120 - k * 60, 760 + k * 120, 70 * sc, c); ctx.globalAlpha = 1; }
  });
  const bc = [PAL.coral, PAL.mint, PAL.purple, PAL.orange, PAL.sky, PAL.pink];
  for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, k = i % 3; banner(ctx, W / 2 + s * (450 + k * 230), 110 - k * 40, 120 + k * 30, 300 + k * 60, bc[i], t, i); }
  confetti(ctx, t, 30, 71, 0.6);
  sparkles(ctx, t, 16, 81, [400, 150, W - 800, 500], '#fff8d0');
}
function sceneMontes(ctx, t, lt, d) {
  // puente (pregunta y respuesta): amanecer sobre montes, filas de estandartes de los "ejércitos" que ondean
  sky(ctx, ['#ff6f91', '#ff9671', '#ffc75f', '#f9f871']);
  sun(ctx, W / 2, 560, 150 + 14 * kick(t), t);
  rays(ctx, t * 0.6, W / 2, 560, 'rgba(255,255,255,0.10)', 16);
  hills(ctx, t * 0.2, 600, ['#c34a8a', '#8e3e9e', '#5a2d8a'], 70, 5);
  // filas de estandartes en 3 planos (más chicos lejos)
  const rowsY = [640, 760, 900], sc = [0.45, 0.7, 1.05];
  rowsY.forEach((y, k) => { const n = 9 - k * 2; for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n + ((k % 2) * W / n / 2); const hop = 10 * pulse(t + i * 0.05, 6) * (k + 1);
    ctx.save(); ctx.translate(x, y - hop); ctx.scale(sc[k], sc[k]);
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-5, -260, 10, 260);
    const c = CONF[(i + k * 3) % CONF.length]; ctx.beginPath(); ctx.moveTo(5, -255); for (let q = 0; q <= 8; q++) ctx.lineTo(5 + q * 18, -255 + Math.sin(t * 5 + q * 0.7 + i) * 6 * q / 8);
    for (let q = 8; q >= 0; q--) ctx.lineTo(5 + q * 18, -165 + Math.sin(t * 5 + q * 0.7 + i) * 7 * q / 8); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -255, 150, -165, [shadeHex(c, 0.3), c, shadeHex(c, -0.25)]); ctx.fill();
    sparkle(ctx, 75, -210, 14, '#fff', 0.8); ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, -264, 10, 0, TAU); ctx.fill();
    ctx.restore(); } });
  // respuesta del coro: destello
  const ans = L.filter(l => l.sec === 'puente' && l.voz === 'coro');
  for (const l of ans) { const a = t - l.a; if (a > 0 && a < 1.2) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - a / 1.2)})`; ctx.fillRect(0, 0, W, H); } }
  sparkles(ctx, t, 12, 91, [0, 0, W, 500], '#ffffff');
}
function sceneFiesta(ctx, t, lt, d) {
  // gran fiesta de noche: fuegos artificiales al compás, guirnaldas de banderines y farolitos
  sky(ctx, ['#0b0f3a', '#26206b', '#5b2a86', '#a83f8f']);
  stars(ctx, t, 120, 13, H * 0.7);
  fireworksOnBeats(ctx, t, 2, [150, 80, W - 300, 380], 3, 260);
  hills(ctx, t * 0.3, 830, ['#3a2a7a', '#2a1d5e', '#1a1240'], 40, 6);
  // casitas con ventanas encendidas (plano medio)
  const r = rng(77);
  for (let i = 0; i < 12; i++) { const w = 120 + r() * 80, h = 110 + r() * 120, x = i * 165 + r() * 40, y = 880; const c = ['#4b3c9a', '#5a3fa8', '#3f3591'][i % 3];
    ctx.fillStyle = lg(ctx, x, y - h, x + w, y, [shadeHex(c, 0.2), c, shadeHex(c, -0.3)]); ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = shadeHex(c, -0.35); ctx.beginPath(); ctx.moveTo(x - 10, y - h); ctx.lineTo(x + w / 2, y - h - 50); ctx.lineTo(x + w + 10, y - h); ctx.fill();
    for (let k = 0; k < 2; k++) { const on = 0.6 + 0.4 * Math.sin(t * 2 + i + k); ctx.fillStyle = `rgba(255,214,102,${on})`; ctx.fillRect(x + 20 + k * (w - 70), y - h + 30, 30, 34); glow(ctx, x + 35 + k * (w - 70), y - h + 47, 50, '#ffd166', 0.3 * on); } }
  ctx.fillStyle = '#140d33'; ctx.fillRect(0, 880, W, H - 880);
  flagLine(ctx, t, 60, 120, 3, 1.1);
  flagLine(ctx, t, 180, 90, 8, 0.8);
  for (let i = 0; i < 6; i++) lantern(ctx, 170 + i * 316, 330 + (i % 2) * 70, 0.8, CONF[(i * 3) % CONF.length], t, i);
  people(ctx, t, H + 70, 16, 12, 'rgba(10,5,30,0.95)', 1.4);
  floatingNotes(ctx, t, 8, 15, 0.8);
}
function sceneFinal(ctx, t, lt, d) {
  // coro final: todo junto y más grande (puertas al centro abiertas, corona, rayos arcoíris, fuegos y confeti)
  sky(ctx, ['#7b2ff7', '#f107a3', '#ff8a3d', '#ffd23f']);
  sunburst(ctx, t, W / 2, 420, ['#ff5fa2', '#ffd23f', '#5ee0c0', '#7cc6ff', '#ff9f43', '#8b7bff', '#a8e05f'], 28, 0.42, 0.22);
  fireworksOnBeats(ctx, t, 2, [100, 60, W - 200, 300], 17, 240);
  gates(ctx, W / 2, 900, 0.95, 1, t, ['#ffffff', '#fff1a8', '#ffb3d9']);
  crown(ctx, W / 2, 210 - 18 * pulse(t, 6) + Math.sin(t * 1.5) * 8, 0.9 + 0.06 * kick(t), t);
  flagLine(ctx, t, 30, 70, 21, 0.8);
  confetti(ctx, t, 120, 23);
  people(ctx, t, H + 80, 20, 19, 'rgba(70,10,80,0.85)', 1.5);
  // cierre: JÚBILO + fundido
  const endA = last('final').b + 0.6;
  if (t > endA) {
    const k = ease.back(prog(t, endA, endA + 0.8));
    ctx.save(); ctx.translate(W / 2, 540); ctx.scale(k, k); text(ctx, 'JÚBILO', 0, 0, { size: 240, fill: PAL.gold, lw: 32 }); ctx.restore();
  }
  const fade = prog(t, DUR - 1.4, DUR - 0.1); if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}

// ============================================================================
// KARAOKE: línea actual grande (se rellena de color palabra por palabra) + la que sigue en pequeño
// ============================================================================
const STY = {
  solista: { size: 92, font: 'Lilita', base: '#ffffff', hi: () => PAL.gold, chip: 'SOLISTA', chipC: PAL.mint },
  coro: { size: 104, font: 'Lilita', base: '#ffffff', hi: (ctx, w) => lg(ctx, -w / 2, 0, w / 2, 0, [PAL.pink, PAL.gold, PAL.mint]), chip: 'CORO', chipC: PAL.pink },
  hablado: { size: 82, font: 'Fredoka', base: 'rgba(255,255,255,0.35)', hi: () => '#fff1b8', chip: 'VOZ', chipC: PAL.gold },
};
const TY = 812, NY = 930; // altura de la línea actual y de la siguiente
function layout(ctx, l, size) {
  const st = STY[l.voz]; let s = size; ctx.font = `${s}px ${st.font}`;
  const sp = () => s * 0.3; let ws = l.words.map(w => ctx.measureText(w[0]).width);
  let tot = ws.reduce((a, b) => a + b, 0) + sp() * (ws.length - 1);
  if (tot > 1640) { s = s * 1640 / tot; ctx.font = `${s}px ${st.font}`; ws = l.words.map(w => ctx.measureText(w[0]).width); tot = ws.reduce((a, b) => a + b, 0) + sp() * (ws.length - 1); }
  let x = -tot / 2; const xs = ws.map(w => { const c = x + w / 2; x += w + sp(); return c; });
  return { s, ws, xs, tot, st };
}
function drawLine(ctx, t, l, cx, cy, scale, alpha, active) {
  const lay = layout(ctx, l, STY[l.voz].size), st = lay.st, s = lay.s;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  const hiFill = st.hi(ctx, lay.tot);
  l.words.forEach((w, i) => {
    const [str, a, b] = w, x = lay.xs[i], ww = lay.ws[i];
    const f = active ? clamp((t - a) / Math.max(0.12, b - a)) : 0;
    const born = active ? t - a : -1;
    const bump = born >= 0 && born < 0.3 ? 1 + 0.16 * Math.sin(born / 0.3 * Math.PI) : 1;
    const lift = born >= 0 && born < 0.3 ? -14 * Math.sin(born / 0.3 * Math.PI) : 0;
    ctx.save(); ctx.translate(x, lift); ctx.scale(bump, bump);
    if (l.voz === 'hablado') { // voz hablada: cada palabra aparece al decirse
      const k = active ? ease.out(clamp(born / 0.35)) : 0;
      text(ctx, str, 0, 0, { size: s, font: st.font, fill: st.base, lw: s * 0.12 });
      if (k > 0) { ctx.globalAlpha = alpha * k; ctx.translate(0, (1 - k) * 18); text(ctx, str, 0, 0, { size: s, font: st.font, fill: hiFill, lw: s * 0.12 }); }
    } else {
      text(ctx, str, 0, 0, { size: s, font: st.font, fill: st.base, lw: s * 0.15 });
      if (f > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-ww / 2 - s * 0.2, -s, (ww + s * 0.3) * f + s * 0.1, s * 2); ctx.clip();
        ctx.translate(-x, 0); ctx.translate(x, 0); text(ctx, str, 0, 0, { size: s, font: st.font, fill: hiFill, lw: s * 0.15, shadow: false }); ctx.restore(); }
    }
    ctx.restore();
  });
  ctx.restore();
  return lay;
}
function pill(ctx, x, y, str, c, a = 1, size = 30) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = `${size}px Lilita`; const w = ctx.measureText(str).width + size * 1.2;
  ctx.fillStyle = 'rgba(18,10,45,0.75)'; rrect(ctx, x, y - size * 0.75, w, size * 1.5, size * 0.75); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + size * 0.62, y, size * 0.22, 0, TAU); ctx.fill();
  text(ctx, str, x + size * 0.95, y + 1, { size, fill: c, lw: 0, shadow: false, align: 'left' });
  ctx.restore(); return w;
}
function drawKaraoke(ctx, t, sec) {
  let ci = -1; for (let i = 0; i < L.length; i++) if (t >= L[i].inA && t < L[i].outB) { ci = i; break; }
  const prevI = L.findIndex((l, i) => t >= l.outB && t < l.outB + 0.25 && (!L[i + 1] || t < L[i + 1].a));
  // panel de fondo
  const show = L.some(l => t >= l.inA - 0.3 && t < l.outB + 0.3);
  const pa = clamp(Math.max(...L.map(l => t < l.inA - 0.3 || t > l.outB + 0.3 ? -9 : Math.min(t - (l.inA - 0.3), l.outB + 0.3 - t))) / 0.3);
  if (show && pa > 0) {
    const pw = 1760, ph = 250, py = 745, p = pulse(t, 6);
    ctx.save(); ctx.globalAlpha = pa; ctx.translate(W / 2, py + ph / 2); ctx.scale(0.9 + 0.1 * ease.out(pa), 0.9 + 0.1 * ease.out(pa)); ctx.translate(-W / 2, -(py + ph / 2));
    ctx.shadowColor = 'rgba(10,5,30,0.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.fillStyle = 'rgba(22,12,52,0.58)'; rrect(ctx, W / 2 - pw / 2, py, pw, ph, 44); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5 + 4 * p; ctx.strokeStyle = sec.acc; ctx.globalAlpha = pa * (0.55 + 0.45 * p); rrect(ctx, W / 2 - pw / 2, py, pw, ph, 44); ctx.stroke();
    ctx.restore();
  }
  // línea que sale (sube y se desvanece)
  if (prevI >= 0 && (ci < 0 || ci !== prevI)) { const k = ease.out(prog(t, L[prevI].outB, L[prevI].outB + 0.25)); if (k < 1) drawLine(ctx, t, L[prevI], W / 2, TY - 120 * k, 1 - 0.25 * k, clamp(1 - k * 1.6), true); }
  if (ci < 0) return;
  const l = L[ci], n = L[ci + 1];
  // entrada: la línea sube desde la posición de "siguiente" (o aparece con rebote si viene tras una pausa)
  const fromNext = l.gapPrev <= GAP;
  const k = ease.out(prog(t, l.inA, l.inA + 0.32));
  const y = fromNext ? lerp(NY, TY, k) : TY + (1 - ease.back(prog(t, l.inA, l.inA + 0.5))) * 40;
  const sc = fromNext ? lerp(0.6, 1, k) : 0.6 + 0.4 * ease.back(prog(t, l.inA, l.inA + 0.5));
  const al = fromNext ? lerp(0.55, 1, k) : clamp((t - l.inA) / 0.3);
  const outK = l.gapNext > GAP ? ease.in(prog(t, l.outB - 0.35, l.outB)) : 0;
  const lay = drawLine(ctx, t, l, W / 2, y - 70 * outK, sc, al * (1 - outK), true);
  // etiqueta de quién canta
  const st = STY[l.voz]; pill(ctx, W / 2 - 860, 728, st.chip, st.chipC, al * (1 - outK), 28);
  // siguiente línea (pequeña y tenue)
  if (n && l.gapNext <= GAP) { const nk = ease.out(prog(t, l.inA + 0.05, l.inA + 0.4)); drawLine(ctx, t, n, W / 2, NY + (1 - nk) * 30, 0.6, 0.5 * nk, false); }
  // cuenta regresiva (tres puntos) antes de una línea que viene tras una pausa
  if (!fromNext && t < l.a) {
    const left = l.a - t, nd = Math.min(3, Math.ceil(left / (PER * 1.5)));
    const x0 = W / 2 + lay.xs[0] * sc - lay.ws[0] * sc / 2;
    for (let i = 0; i < 3; i++) { const on = i < nd; ctx.save(); ctx.translate(x0 + i * 44, TY - 92); const s = on ? 1 + 0.25 * pulse(t, 8) : 0.5; ctx.scale(s, s);
      ctx.globalAlpha = on ? 1 : 0.25; ctx.fillStyle = [PAL.coral, PAL.gold, PAL.mint][i]; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill(); ctx.restore(); }
  }
}
// marca superior: nombre de la sección + título de la canción
function drawHeader(ctx, t, sec) {
  const lt = t - sec.a, k = ease.back(prog(lt, 0.1, 0.6));
  if (sec.id !== 'intro' || t > 3) { ctx.save(); ctx.translate(70 - (1 - k) * 300, 74 + Math.sin(t * 2) * 3); pill(ctx, 0, 0, sec.name, sec.acc, 1, 34); ctx.restore(); }
  const a = clamp((t - 2) / 1.5) * (1 - prog(t, DUR - 2, DUR - 1));
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(W - 70, 74);
    const p = pulse(t, 6); ctx.scale(1 + 0.05 * p, 1 + 0.05 * p);
    text(ctx, 'JÚBILO', 0, 0, { size: 52, fill: PAL.gold, lw: 9, align: 'right' }); ctx.restore(); }
}

// ============================================================================
// ESCENA
// ============================================================================
const SCENE = { fps: 30, duration: DUR, sfx: [], music: [], voice: [], ambience: [], moods: [] };
SCENE.render = function (ctx, t) {
  let si = 0; while (si < SECS.length - 1 && SECS[si + 1].a <= t) si++;
  const sec = SECS[si], lt = t - sec.a, d = sec.b - sec.a;
  // cámara: deriva lenta + golpe de zoom con el bombo (menos en la intro hablada)
  const amt = sec.id === 'intro' ? 0.25 : 1;
  const z = 1.03 + 0.015 * Math.sin(t * 0.21) + amt * (0.018 * kick(t) + 0.012 * pulse(t, 7));
  const rot = 0.004 * Math.sin(t * 0.17) + amt * 0.004 * Math.sin(beatN(t) * 1.7) * pulse(t, 4);
  ctx.save(); ctx.translate(W / 2 + 14 * Math.sin(t * 0.13), H / 2 + 9 * Math.cos(t * 0.11)); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const zi = 1 + 0.06 * (1 - ease.out(prog(lt, 0, 0.5))); ctx.translate(W / 2, H / 2); ctx.scale(zi, zi); ctx.translate(-W / 2, -H / 2);
  sec.draw(ctx, t, lt, d);
  ctx.restore();
  postFX(ctx, t, { bloom: 0.42, vignette: 0.32 });
  // destello blanco breve en el primer golpe de cada sección
  if (si > 0 && lt < 0.22) { ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - lt / 0.22)})`; ctx.fillRect(0, 0, W, H); }
  for (const s of SECS) if (s.a > 0 && Math.abs(t - s.a) < 0.6 && s.id !== 'fanfarria') wipe(ctx, t, s.a - 0.42);
  drawHeader(ctx, t, sec);
  drawKaraoke(ctx, t, sec);
  const fade = prog(t, DUR - 1.4, DUR - 0.1); if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
