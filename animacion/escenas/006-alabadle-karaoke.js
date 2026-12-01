// ============================================================================
// "Alabadle" — video karaoke con la LETRA AL CENTRO (Salmo 150: firmamento e instrumentos).
// Datos: 006-alabadle-karaoke.datos.js (LETRA ajustada al ataque real de la voz aislada + RITMO).
// Biblioteca: animacion/motor/karaoke.js (elementos, ritmo y motor karaokeCentro).
// Render: CANCION=audio/alabadle.mp3 PARTES=4 animacion/render.sh 006-alabadle-karaoke
// ============================================================================
const DUR = Math.floor(RITMO.duracion * 10) / 10;
const L = LETRA, first = s => L.find(l => l.sec === s), last = s => [...L].reverse().find(l => l.sec === s);
const snap = x => { const b = beatAt(x); return b.i < 0 ? x : RITMO.golpes[b.i]; };
const BLOQUES = kPrep(L, 3);
const FIN_VOZ = last('final').b;
const SECS = [
  { id: 'intro', a: 0, name: 'INTRO', acc: PAL.sky, draw: sceneFirmamento },
  { id: 'fanfarria', a: last('intro').b + 1.4, name: '¡TROMPETAS!', acc: PAL.orange, draw: sceneAmanecer },
  { id: 'verso1', a: snap(first('verso1').a - 0.6), name: 'VERSO 1', acc: PAL.mint, draw: scenePlaneta },
  { id: 'precoro1', a: snap(first('precoro1').a - 0.4), name: 'PRE-CORO', acc: PAL.coral, draw: sceneTambores },
  { id: 'coro1', a: snap(first('coro1').a - 0.6), name: 'CORO', acc: PAL.gold, draw: sceneArcoiris },
  { id: 'cuerdas', a: snap(last('coro1').b + 1.0), name: 'INSTRUMENTAL', acc: PAL.purple, draw: sceneCuerdas, chip: true },
  { id: 'verso2', a: snap(first('verso2').a - 0.6), name: 'VERSO 2', acc: PAL.orange, draw: sceneCiudad },
  { id: 'precoro2', a: snap(first('precoro2').a - 0.4), name: 'PRE-CORO', acc: PAL.gold, draw: sceneCimbalos },
  { id: 'coro2', a: snap(first('coro2').a - 0.6), name: 'CORO', acc: PAL.sky, draw: sceneMar },
  { id: 'banda', a: snap(last('coro2').b + 3.0), name: 'SOLO INSTRUMENTAL', acc: PAL.pink, draw: sceneBanda, chip: true },
  { id: 'coro3', a: snap(first('coro3').a - 0.6), name: 'CORO FINAL', acc: PAL.mint, draw: sceneAurora },
  { id: 'final', a: snap(first('final').a - 0.4), name: '¡OTRA VEZ!', acc: PAL.gold, draw: sceneGranFinal },
  { id: 'cierre', a: snap(FIN_VOZ + 4.5), name: '¡ALABADLE!', acc: PAL.gold, draw: sceneCierre },
];
SECS.forEach((s, i) => s.b = i < SECS.length - 1 ? SECS[i + 1].a : DUR);
const SHOTS = SECS; // para cuadro-por-toma.js

// Regla de composición: la letra va al centro (y≈380–680), así que los escenarios ponen sus figuras
// en los bordes, arriba o abajo, y dejan el centro con cielo/luz.

function sceneFirmamento(ctx, t, lt, d) {
  // "en la magnificencia de su firmamento": espacio profundo, galaxia, nebulosas y estrellas fugaces por frase
  sky(ctx, ['#05031a', '#140b3d', '#2b1366', '#46207a']);
  nebula(ctx, t, 3, ['#ff5fa2', '#8b7bff', '#5ec8ff', '#5ee0c0'], 0.22);
  stars(ctx, t, 260, 7, H);
  galaxy(ctx, W / 2, 300, 620, t, 0.55 + 0.25 * ease.out(prog(t, L[1].a, L[1].b)));
  L.filter(l => l.sec === 'intro').forEach((l, i) => shootingStar(ctx, 200 + i * 380, 60 + (i % 2) * 90, t - l.a, 0.45 + (i % 2) * 0.15));
  // "por sus proezas": planetas que se asoman en los bordes
  const pk = ease.out(prog(t, L[2].a - 0.3, L[2].a + 1.2));
  ctx.save(); ctx.translate(-160 + 300 * pk, 900); ctx.rotate(t * 0.05); ctx.fillStyle = lg(ctx, -150, -150, 150, 150, ['#ffb3c7', '#ff5fa2', '#8a2b6b']); ctx.beginPath(); ctx.arc(0, 0, 180, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,180,0.7)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, 0, 290, 60, -0.3, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(W + 140 - 300 * pk, 170); ctx.fillStyle = lg(ctx, -120, -120, 120, 120, ['#c8f0ff', '#5ec8ff', '#2a5aa8']); ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-40, -50, 50, 22, -0.5, 0, TAU); ctx.fill(); ctx.restore();
  // "su grandeza": estallido de luz que anuncia la fanfarria
  const gz = prog(t, L[3].words[7][1], L[3].b + 1.2);
  if (gz > 0) { glow(ctx, W / 2, 520, 1400 * ease.out(gz), '#fff4d0', 0.9 * gz); sunburst(ctx, t, W / 2, 520, ['#ffffff', '#ffe9a8'], 24, 0.4 * gz, 0.3); }
  if (t < 1.2) { ctx.fillStyle = `rgba(0,0,0,${1 - ease.out(t / 1.2)})`; ctx.fillRect(0, 0, W, H); }
}
function sceneAmanecer(ctx, t, lt, d) {
  // fanfarria: amanecer enorme desde abajo, trompetas a los lados y el título letra por letra
  sky(ctx, ['#ff6fa5', '#ff9a62', '#ffd36b', '#fff1b0']);
  sunburst(ctx, t, W / 2, H + 120, ['#ffffff', '#fff0b8', '#ffd0e0'], 30, 0.5, 0.1 + 0.08 * kick(t));
  sun(ctx, W / 2, H + 60 - 120 * ease.out(prog(lt, 0, 6)), 260, t);
  for (let i = 0; i < 6; i++) cloud(ctx, ((i * 400 + t * 25) % (W + 400)) - 200, 120 + (i % 3) * 90, 0.8, 0.85);
  const e = ease.back(prog(lt, 0.4, 1.8)), bl = pulse(t, 6), br = pulse(t + PER, 6);
  trumpet(ctx, -150 + 430 * e, 640, 1.1, -0.45 + 0.05 * bl, t, bl, PAL.purple);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, -150 + 430 * e, 640, 1.1, -0.45 + 0.05 * br, t, br, PAL.mint); ctx.restore();
  confetti(ctx, t, 50, 31, ease.out(prog(lt, 1, 4)));
  // el título se va antes de que aparezca la letra del verso 1 (centro limpio)
  const tA = 1 - prog(t, first('verso1').a - 3.4, first('verso1').a - 2.5); ctx.save(); ctx.globalAlpha = tA;
  const word = '¡ALABADLE!', s0 = 1.0; ctx.font = '210px Lilita'; const tw = ctx.measureText(word).width; let x = W / 2 - tw / 2;
  [...word].forEach((ch, i) => { const cw = ctx.measureText(ch).width, sc = pop(lt, s0 + i * PER * 0.75, 0.7);
    if (sc > 0) { ctx.save(); ctx.translate(x + cw / 2, 430 + Math.sin(t * 3 + i) * 10 - 20 * pulse(t + i * 0.08, 7)); ctx.scale(sc, sc); ctx.rotate(Math.sin(t * 2 + i) * 0.05); text(ctx, ch, 0, 0, { size: 210, fill: CONF[i % CONF.length], lw: 28 }); ctx.restore(); }
    x += cw; });
  ctx.restore();
}
function scenePlaneta(ctx, t, lt, d) {
  // "en todo lugar... toda lengua": el horizonte del planeta abajo, aviones de papel y pájaros dando la vuelta
  sky(ctx, ['#1b2a7a', '#3a55c4', '#58a6ef', '#a8e6ff']);
  stars(ctx, t, 60, 17, 260);
  planetHorizon(ctx, t, H + 1250, 1500);
  for (let i = 0; i < 6; i++) { const an = t * 0.25 + i * TAU / 6, x = W / 2 + Math.cos(an) * 930, y = 520 + Math.sin(an) * 420;
    if (y > 330 && y < 720 && Math.abs(x - W / 2) < 700) continue; // no tapar la letra
    ctx.save(); ctx.translate(x, y); ctx.rotate(an + Math.PI / 2); ctx.scale(1.1, 1.1);
    ctx.fillStyle = lg(ctx, -40, -20, 40, 20, ['#ffffff', CONF[i % CONF.length]]); ctx.beginPath(); ctx.moveTo(50, 0); ctx.lineTo(-40, -30); ctx.lineTo(-20, 0); ctx.lineTo(-40, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.moveTo(50, 0); ctx.lineTo(-20, 0); ctx.lineTo(-40, 30); ctx.closePath(); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 7; i++) bird(ctx, ((i * 280 + t * 90) % (W + 300)) - 150, 120 + (i % 3) * 50 + Math.sin(t + i) * 20, 0.8, t, i);
  // globos aerostáticos a los lados
  [[180, PAL.coral], [W - 200, PAL.purple]].forEach(([x, c], i) => { const y = 330 + Math.sin(t * 0.8 + i * 2) * 40; ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = lg(ctx, -90, -110, 90, 110, [shadeHex(c, 0.4), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.ellipse(0, 0, 95, 115, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.ellipse(k * 46, 0, 12, 108 - Math.abs(k) * 12, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 100); ctx.lineTo(-24, 160); ctx.moveTo(40, 100); ctx.lineTo(24, 160); ctx.stroke();
    ctx.fillStyle = '#a36a3a'; rrect(ctx, -30, 158, 60, 42, 8); ctx.fill(); ctx.restore(); });
  sparkles(ctx, t, 12, 19, [0, 0, W, 300], '#ffffff');
}
function sceneTambores(ctx, t, lt, d) {
  // pre-coro: tambores que retumban en cada golpe, panderos que giran y columnas de luz que crecen
  const up = prog(lt, 0, d);
  sky(ctx, ['#3a0b52', '#7a1a6e', '#d43d6b', '#ff8c42']);
  for (let i = 0; i < 9; i++) { const x = i * 240 + 30, h = (500 + 400 * up) * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.3 + t))); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lg(ctx, 0, H, 0, H - h, [`rgba(${toRGB(CONF[i % CONF.length])},${0.35 + 0.3 * kick(t)})`, `rgba(${toRGB(CONF[i % CONF.length])},0)`]); ctx.fillRect(x, H - h, 110, h); ctx.restore(); }
  ctx.fillStyle = lg(ctx, 0, 880, 0, H, ['#2a0b3d', '#14061f']); ctx.fillRect(0, 880, W, H - 880);
  const hit = pulse(t, 7), hit2 = pulse(t + PER / 2, 7);
  drum(ctx, 260, 1000, 1.0, hit, PAL.coral); drum(ctx, W - 260, 1000, 1.0, hit2, PAL.sky);
  drum(ctx, 620, 1060, 0.7, hit2, PAL.purple); drum(ctx, W - 620, 1060, 0.7, hit, PAL.mint);
  tambourine(ctx, 180, 190, 0.9, t * 0.8, hit, PAL.mint); tambourine(ctx, W - 180, 190, 0.9, -t * 0.8, hit2, PAL.pink);
  sparkles(ctx, t, 10 + 14 * up, 23, [0, 0, W, 300], '#ffe6f2');
}
function sceneArcoiris(ctx, t, lt, d) {
  // coro: ¡alegría! arcoíris gigante, nubes abajo, cañones de confeti al compás y destellos
  sky(ctx, ['#4fc3f7', '#8fdcff', '#d6f4ff', '#fff3d6']);
  sunburst(ctx, t, W / 2, H + 80, ['#ffffff', '#fff6c8'], 26, 0.35, 0.12);
  rainbow(ctx, W / 2, H + 120, 1080 + 12 * kick(t), 58, 0.9);
  sun(ctx, 260, 170, 90 + 8 * kick(t), t);
  for (let i = 0; i < 9; i++) cloud(ctx, i * 230 - 40 + Math.sin(t * 0.6 + i) * 20, 960 + (i % 2) * 40 - 14 * pulse(t + i * 0.05, 6), 1.3 + (i % 3) * 0.2, 1);
  for (let i = 0; i < 4; i++) balloon(ctx, (i < 2 ? 120 + i * 150 : W - 120 - (i - 2) * 150), 560 - ((t * 30 + i * 160) % 500), 0.9, CONF[i * 2], t, i);
  cannonsOnBeats(ctx, t, 8, 3);
  confetti(ctx, t, 60, 37, 0.8);
}
function sceneCuerdas(ctx, t, lt, d) {
  // interludio: arpa y guitarra a los lados, pentagrama ondulante con notas que viajan
  sky(ctx, ['#2a1060', '#53208f', '#8b3fbf', '#c76bd6']);
  nebula(ctx, t, 9, ['#ff5fa2', '#5ec8ff', '#ffd23f'], 0.15);
  stars(ctx, t, 90, 29, H);
  staff(ctx, t, 470, 40, 0.75);
  const p = pulse(t, 5);
  harp(ctx, 260, 1040, 1.05, t, p);
  guitar(ctx, W - 300, 1010, 1.0, 0.35 + 0.04 * Math.sin(t * 4), t, pulse(t + PER / 2, 6), PAL.coral);
  floatingNotes(ctx, t, 8, 41, 0.6);
}
function sceneCiudad(ctx, t, lt, d) {
  // verso 2 ("con autoridad... al poderoso de Israel"): ciudad dorada de cúpulas al atardecer, palmeras y banderines
  sky(ctx, ['#ff7a59', '#ffa45b', '#ffd27a', '#fff0c0']);
  sun(ctx, W / 2, 700, 150, t);
  rays(ctx, t * 0.5, W / 2, 700, 'rgba(255,255,255,0.06)', 16);
  for (let i = 0; i < 5; i++) bird(ctx, ((i * 330 + t * 60) % (W + 300)) - 150, 150 + (i % 3) * 40, 0.7, t, i);
  domeCity(ctx, t, 820);
  ctx.fillStyle = lg(ctx, 0, 960, 0, H, ['#c9703f', '#8f4a2a']); ctx.fillRect(0, 960, W, H - 960);
  palm(ctx, 110, 1080, 1.1, t); palm(ctx, W - 120, 1080, 1.2, t + 1); palm(ctx, 330, 1100, 0.8, t + 2); palm(ctx, W - 360, 1100, 0.85, t + 3);
  flagLine(ctx, t, 40, 60, 12, 0.75);
  // al "poderoso de Israel": estallido de corona
  const ln = L.find(l => l.text.includes('Israel')), k = prog(t, ln.words[1][1], ln.b + 1.2);
  if (k > 0 && k < 1) crown(ctx, W / 2, 250 - 30 * ease.out(k), 0.8 * ease.back(clamp(k * 3)), t);
  sparkles(ctx, t, 12, 47, [0, 0, W, 320], '#fff8d0');
}
function sceneCimbalos(ctx, t, lt, d) {
  // pre-coro 2: escenario nocturno, címbalos que chocan en cada golpe fuerte y reflectores de colores
  const up = prog(lt, 0, d);
  sky(ctx, ['#0d0a2e', '#2a1170', '#5a1a8f', '#a32a7a']);
  for (let i = 0; i < 6; i++) spotlight(ctx, 160 + i * 320, -30, Math.sin(t * (0.9 + i * 0.13) + i) * 0.55, 1300, CONF[i], 0.2 + 0.25 * kick(t));
  ctx.fillStyle = lg(ctx, 0, 880, 0, H, ['#2a1550', '#120826']); ctx.fillRect(0, 880, W, H - 880);
  eqBars(ctx, t, 880, 28, 140 + 160 * up, 0.5);
  const c1 = pulse(t, 4), c2 = pulse(t + PER, 4);
  cymbal(ctx, 230, 330, 0.95, -0.25, beatN(t) % 2 ? c1 : 0); cymbal(ctx, W - 230, 330, 0.95, 0.25, beatN(t) % 2 ? 0 : c1);
  people(ctx, t, H + 60, 16, 51, 'rgba(10,4,26,0.95)', 0.7 + up);
  sparkles(ctx, t, 12 + 12 * up, 53, [0, 0, W, 260], '#ffffff');
}
function sceneMar(ctx, t, lt, d) {
  // coro 2: mar alegre al mediodía, veleros de colores, peces que saltan al compás, gaviotas
  sky(ctx, ['#2ec5ff', '#7fdcff', '#c9f3ff', '#fff6d8']);
  sun(ctx, W - 260, 170, 100 + 8 * kick(t), t);
  for (let i = 0; i < 5; i++) cloud(ctx, ((i * 450 + t * 20) % (W + 400)) - 200, 110 + (i % 2) * 70, 0.8, 0.95);
  for (let i = 0; i < 6; i++) bird(ctx, ((i * 300 + t * 80) % (W + 300)) - 150, 240 + Math.sin(t + i) * 20, 0.8, t, i);
  waves(ctx, t, 800, ['#3fb6ff', '#2394e8', '#1772c9', '#0f56a3']);
  boat(ctx, 220 + Math.sin(t * 0.3) * 30, 840, 0.9, t, PAL.coral); boat(ctx, W - 260 + Math.sin(t * 0.3 + 2) * 30, 860, 1.0, t, PAL.purple);
  const b = beatN(t); for (let k = 0; k < 3; k++) { const bi = Math.floor(b / 4) * 4 - k * 4; if (bi < 0) continue; const r = rng(bi);
    fishJump(ctx, 300 + r() * (W - 900), 930, t - RITMO.golpes[bi], CONF[bi % CONF.length]); }
  sparkles(ctx, t, 14, 59, [0, 790, W, 200], '#ffffff');
}
function sceneBanda(ctx, t, lt, d) {
  // solo instrumental (trompeta, guitarra, bajo, batería): los instrumentos bailan en círculo
  sky(ctx, ['#16093d', '#3a1780', '#7a2fbf', '#ff5fa2']);
  sunburst(ctx, t, W / 2, 540, ['#ff5fa2', '#7a2fbf', '#5ec8ff', '#3a1780'], 24, 0.22, 0.25);
  discoBall(ctx, W / 2, 150 + Math.sin(t) * 8, 90, t);
  const p = pulse(t, 6), R = 650 + 20 * kick(t);
  const items = [
    (x, y, k) => trumpet(ctx, x - 120, y, 0.75, -0.2, t, pulse(t, 6), PAL.coral),
    (x, y, k) => guitar(ctx, x, y + 250, 0.5, 0.4, t, pulse(t + PER / 2, 6), PAL.sky),
    (x, y, k) => drum(ctx, x, y + 110, 0.6, pulse(t, 7), PAL.purple),
    (x, y, k) => tambourine(ctx, x, y, 0.7, t, pulse(t + PER / 2, 6), PAL.gold),
    (x, y, k) => guitar(ctx, x, y + 250, 0.5, -0.4, t, pulse(t, 6), PAL.mint),
    (x, y, k) => cymbal(ctx, x, y - 20, 0.45, 0.2, pulse(t, 4)),
  ];
  items.forEach((f, i) => { const an = t * 0.35 + i * TAU / items.length, x = W / 2 + Math.cos(an) * R, y = 540 + Math.sin(an) * 330 - 18 * p; f(x, y, i); });
  floatingNotes(ctx, t, 10, 61, 0.7);
  people(ctx, t, H + 70, 18, 63, 'rgba(12,4,30,0.95)', 1.3);
}
function sceneAurora(ctx, t, lt, d) {
  // coro final: noche de aurora boreal sobre montañas nevadas y faroles de papel que suben
  sky(ctx, ['#040a26', '#0c1f4f', '#183a78', '#2b5d9c']);
  stars(ctx, t, 220, 71, H * 0.8);
  aurora(ctx, t, 1 + 0.4 * kick(t));
  snowMountains(ctx, t, 900, ['#6b7fc9', '#4a5aa8', '#2c3a7a']);
  const r = rng(73); for (let i = 0; i < 16; i++) { const x0 = r() * W, sp = 30 + r() * 40, ph = r() * 30; const y = H + 80 - ((t * sp + ph * 40) % (H + 200)), x = x0 + Math.sin(t * 0.7 + i) * 40;
    if (Math.abs(x - W / 2) < 700 && y > 330 && y < 720) continue; skyLantern(ctx, x, y, 0.6 + r() * 0.6, t, [PAL.orange, PAL.coral, PAL.gold][i % 3]); }
  fireworksOnBeats(ctx, t, 8, [150, 60, W - 300, 160], 75, 170);
}
function sceneGranFinal(ctx, t, lt, d) {
  // última repetición: todo junto, más grande — rayos de colores, arcoíris, instrumentos, fuegos y confeti
  sky(ctx, ['#7b2ff7', '#f107a3', '#ff8a3d', '#ffd23f']);
  sunburst(ctx, t, W / 2, 540, ['#ff5fa2', '#ffd23f', '#5ee0c0', '#7cc6ff', '#ff9f43', '#8b7bff', '#a8e05f'], 28, 0.42, 0.22);
  rainbow(ctx, W / 2, H + 160, 1150 + 14 * kick(t), 54, 0.8);
  fireworksOnBeats(ctx, t, 2, [100, 40, W - 200, 200], 77, 220);
  const hit = pulse(t, 7);
  trumpet(ctx, 120, 860, 0.85, -0.5 + 0.05 * hit, t, hit, PAL.purple);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, 120, 860, 0.85, -0.5 + 0.05 * hit, t, pulse(t + PER, 7), PAL.mint); ctx.restore();
  tambourine(ctx, 170, 170, 0.8, t, hit, PAL.mint); tambourine(ctx, W - 170, 170, 0.8, -t, pulse(t + PER / 2, 7), PAL.pink);
  cannonsOnBeats(ctx, t, 4, 9);
  confetti(ctx, t, 110, 79);
  people(ctx, t, H + 80, 20, 81, 'rgba(70,10,80,0.85)', 1.6);
}
function sceneCierre(ctx, t, lt, d) {
  // fanfarria final: título grande, fuegos artificiales, confeti y fundido a negro
  sky(ctx, ['#1a0b4a', '#4a1a8f', '#b02a8f', '#ff7a59']);
  sunburst(ctx, t, W / 2, 470, ['#ffd23f', '#ff5fa2', '#5ee0c0', '#7cc6ff'], 24, 0.3, 0.2);
  fireworksOnBeats(ctx, t, 2, [100, 60, W - 200, 340], 83, 260);
  confetti(ctx, t, 100, 85);
  const k = ease.back(prog(lt, 0.2, 1.0)), p = pulse(t, 6);
  ctx.save(); ctx.translate(W / 2, 470 - 14 * p); ctx.scale(k * (1 + 0.04 * p), k * (1 + 0.04 * p)); ctx.rotate(Math.sin(t * 2) * 0.02);
  text(ctx, '¡ALABADLE!', 0, 0, { size: 230, fill: PAL.gold, lw: 32 }); ctx.restore();
  // cita: el versículo en un renglón y la referencia debajo, alineada a la derecha del versículo
  const s2 = ease.out(prog(lt, 1.0, 1.8)), s3 = ease.out(prog(lt, 1.5, 2.3)), vs = 'Todo lo que respira alabe al Señor';
  ctx.font = '58px Lilita'; const vw = ctx.measureText(vs).width;
  if (s2 > 0) { ctx.globalAlpha = s2; text(ctx, vs, W / 2, 650 + (1 - s2) * 20, { size: 58, fill: '#ffffff', lw: 10 }); }
  if (s3 > 0) { ctx.globalAlpha = s3; text(ctx, 'Salmo 150:6', W / 2 + vw / 2, 722 + (1 - s3) * 20, { size: 44, fill: PAL.gold, lw: 8, align: 'right' }); }
  ctx.globalAlpha = 1;
  people(ctx, t, H + 80, 20, 87, 'rgba(20,6,40,0.95)', 1.4);
}

// ============================================================================
const SCENE = { fps: 30, duration: DUR, sfx: [], music: [], voice: [], ambience: [], moods: [] };
SCENE.render = function (ctx, t) {
  let si = 0; while (si < SECS.length - 1 && SECS[si + 1].a <= t) si++;
  const sec = SECS[si], lt = t - sec.a, d = sec.b - sec.a;
  const amt = sec.id === 'intro' ? 0.2 : 1; // la intro hablada no lleva golpes de ritmo
  const z = 1.03 + 0.015 * Math.sin(t * 0.21) + amt * (0.018 * kick(t) + 0.012 * pulse(t, 7));
  const rot = 0.004 * Math.sin(t * 0.17) + amt * 0.004 * Math.sin(beatN(t) * 1.7) * pulse(t, 4);
  ctx.save(); ctx.translate(W / 2 + 14 * Math.sin(t * 0.13), H / 2 + 9 * Math.cos(t * 0.11)); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const zi = 1 + 0.06 * (1 - ease.out(prog(lt, 0, 0.5))); ctx.translate(W / 2, H / 2); ctx.scale(zi, zi); ctx.translate(-W / 2, -H / 2);
  sec.draw(ctx, t, lt, d);
  ctx.restore();
  postFX(ctx, t, { bloom: 0.4, vignette: 0.3 });
  if (si > 0 && lt < 0.22) { ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - lt / 0.22)})`; ctx.fillRect(0, 0, W, H); }
  for (const s of SECS) if (s.a > 0 && Math.abs(t - s.a) < 0.6 && s.id !== 'fanfarria' && s.id !== 'cierre') wipe(ctx, t, s.a - 0.42);
  // cabecera: etiqueta solo en los instrumentales (chip: true) y título arriba a la derecha
  const hk = ease.back(prog(lt, 0.1, 0.6));
  if (sec.chip) { ctx.save(); ctx.translate(70 - (1 - hk) * 300, 74 + Math.sin(t * 2) * 3); pill(ctx, 0, 0, sec.name, sec.acc, 1, 34); ctx.restore(); }
  const ta = clamp((t - 2) / 1.5) * (sec.id === 'cierre' ? 1 - clamp(lt / 0.5) : 1);
  if (ta > 0) { ctx.save(); ctx.globalAlpha = ta; ctx.translate(W - 70, 74); const p = pulse(t, 6); ctx.scale(1 + 0.05 * p, 1 + 0.05 * p); text(ctx, 'ALABADLE', 0, 0, { size: 52, fill: PAL.gold, lw: 9, align: 'right' }); ctx.restore(); }
  karaokeCentro(ctx, t, L, BLOQUES, { cy: 520, dy: 150, maxW: 1700, etiquetas: false });
  const fade = prog(t, DUR - 1.6, DUR - 0.1); if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
