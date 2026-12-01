// ============================================================================
// "Júbilo" — video karaoke (motion lyrics) de una canción de alabanza (Salmo 24).
// Datos: 005-jubilo-karaoke.datos.js (LETRA con tiempos por palabra + RITMO: bpm, golpes, energía por cuadro).
// Un escenario nuevo por sección; todo se mueve al compás del bombo (RITMO.graves) y de los golpes.
// Render: CANCION=audio/jubilo.mp3 PARTES=4 animacion/render.sh 005-jubilo-karaoke
// ============================================================================
const DUR = Math.floor(RITMO.duracion * 10) / 10;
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
