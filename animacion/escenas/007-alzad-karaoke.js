// ============================================================================
// "Alzad puertas eternas" — video karaoke con la LETRA AL CENTRO (Salmo 24, nueva versión).
// Datos: 007-alzad-karaoke.datos.js (LETRA ajustada al ataque real de la voz aislada + RITMO).
// Biblioteca: animacion/motor/karaoke.js. Etiquetas solo en los instrumentales.
// Render: CANCION=audio/alzad.mp3 PARTES=4 animacion/render.sh 007-alzad-karaoke
// ============================================================================
const DUR = Math.floor(RITMO.duracion * 10) / 10;
const L = LETRA, first = s => L.find(l => l.sec === s), last = s => [...L].reverse().find(l => l.sec === s);
const snap = x => { const b = beatAt(x); return b.i < 0 ? x : RITMO.golpes[b.i]; };
const BLOQUES = kPrep(L, 3);
const SECS = [
  { id: 'intro', a: 0, draw: scenePortones },
  { id: 'banda', a: snap(last('intro').b + 0.6), draw: sceneEntrada },
  { id: 'verso1', a: snap(first('verso1').a - 0.6), draw: sceneValle },
  { id: 'precoro1', a: snap(first('precoro1').a - 0.3), draw: sceneBocinas },
  { id: 'coro1', a: snap(first('coro1').a - 0.6), draw: sceneCastillo },
  { id: 'trompetas', a: snap(last('coro1').b + 1.0), draw: sceneMetales, chip: 'INSTRUMENTAL', acc: PAL.purple },
  { id: 'verso2', a: snap(first('verso2').a - 0.6), draw: sceneNubes },
  { id: 'precoro2', a: snap(first('precoro2').a - 0.3), draw: sceneNeon },
  { id: 'coro2', a: snap(first('coro2').a - 0.6), draw: sceneJardin },
  { id: 'solo', a: snap(last('coro2').b + 1.5), draw: scenePista, chip: 'SOLO INSTRUMENTAL', acc: PAL.pink },
  { id: 'coro3', a: snap(first('coro3').a - 0.6), draw: sceneCielo },
  { id: 'final', a: snap(first('final').a - 0.4), draw: sceneCorona },
  { id: 'cierre', a: snap(last('final').b + 2.5), draw: sceneCierre },
];
SECS.forEach((s, i) => s.b = i < SECS.length - 1 ? SECS[i + 1].a : DUR);
const SHOTS = SECS;
// Composición: la letra ocupa el centro (y≈380–680); las figuras van en los bordes, arriba o abajo.

function doorPanel(ctx, x, w, open, side, t) { // hoja de portón gigante en el borde (se abre hacia afuera)
  ctx.save(); ctx.translate(side < 0 ? 0 : W, 0); ctx.scale(side < 0 ? 1 : -1, 1);
  const ww = w * (1 - 0.8 * open);
  ctx.fillStyle = lg(ctx, 0, 0, ww, H, ['#ffe27a', '#e0a516', '#a86a06']); ctx.fillRect(0, 0, ww, H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ww, H); ctx.clip(); ctx.scale(ww / w, 1);
  ctx.strokeStyle = 'rgba(120,70,0,0.35)'; ctx.lineWidth = 12; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(w * k / 4, 0); ctx.lineTo(w * k / 4, H); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,250,210,0.55)'; ctx.lineWidth = 14; rrect(ctx, 50, 120, w - 100, 300, 24); ctx.stroke(); rrect(ctx, 50, 620, w - 100, 300, 24); ctx.stroke();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(w - 60, 540, 22, 0, TAU); ctx.fill();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = '#c98a0e'; ctx.beginPath(); ctx.arc(30, 90 + k * 180, 12, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(ww - 14, 0, 14, H);
  ctx.restore();
}
function sceneEntrada(ctx, t, lt) { // ¡entra la banda!: estallido de luz, trompetas, fuegos y el título en dos renglones
  sky(ctx, ['#ff5f8f', '#ff9a52', '#ffd36b', '#fff1b0']);
  sunburst(ctx, t, W / 2, 520, ['#ffffff', '#fff0b8', '#ffd0e0', '#d6fff4'], 30, 0.5, 0.15 + 0.1 * kick(t));
  glow(ctx, W / 2, 520, 900, '#ffffff', 0.45);
  fireworksOnBeats(ctx, t, 4, [120, 60, W - 240, 220], 5, 200);
  const e = ease.back(prog(lt, 0.3, 1.5)), bl = pulse(t, 6), br = pulse(t + PER, 6);
  trumpet(ctx, -150 + 420 * e, 860, 1.05, -0.4 + 0.05 * bl, t, bl, PAL.purple);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, -150 + 420 * e, 860, 1.05, -0.4 + 0.05 * br, t, br, PAL.mint); ctx.restore();
  confetti(ctx, t, 70, 31, ease.out(prog(lt, 0.5, 3)));
  people(ctx, t, H + 80, 18, 7, 'rgba(90,20,70,0.85)', 1.3);
  // título: se va antes de que aparezca la letra del verso 1
  const tA = 1 - prog(t, first('verso1').a - 3.4, first('verso1').a - 2.5); if (tA <= 0) return;
  ctx.save(); ctx.globalAlpha = tA;
  [['¡ALZAD', 190, 390], ['PUERTAS ETERNAS!', 150, 580]].forEach(([word, size, y], row) => {
    ctx.font = `${size}px Lilita`; let x = W / 2 - ctx.measureText(word).width / 2;
    [...word].forEach((ch, i) => { const cw = ctx.measureText(ch).width, sc = pop(lt, 0.8 + row * 6 * PER * 0.6 + i * PER * 0.6, 0.7);
      if (sc > 0 && ch !== ' ') { ctx.save(); ctx.translate(x + cw / 2, y + Math.sin(t * 3 + i) * 8 - 18 * pulse(t + i * 0.08, 7)); ctx.scale(sc, sc); ctx.rotate(Math.sin(t * 2 + i) * 0.05);
        text(ctx, ch, 0, 0, { size, fill: CONF[(i + row * 3) % CONF.length], lw: size * 0.13 }); ctx.restore(); }
      x += cw; }); });
  ctx.restore();
}
function scenePortones(ctx, t, lt) {
  // intro: "¡Que se levanten las puertas!": portones dorados gigantes en los bordes que se abren y dejan pasar la luz
  sky(ctx, ['#1a1046', '#3b1f7a', '#a04a9c', '#ffb36a']);
  stars(ctx, t, 120, 3, H * 0.6);
  const open = ease.inOut(prog(t, L[0].a, L[2].b));
  glow(ctx, W / 2, 540, 400 + 900 * open, '#fff2b0', 0.4 + 0.5 * open);
  sunburst(ctx, t, W / 2, 540, ['#ffffff', '#fff0a0'], 20, 0.12 + 0.3 * open, 0.15);
  // camino de luz y murallas abajo
  ctx.fillStyle = lg(ctx, 0, 900, 0, H, ['#7a4aa0', '#3a2260']); ctx.fillRect(0, 930, W, H - 930);
  ctx.fillStyle = lg(ctx, 0, 930, 0, H, ['rgba(255,240,180,0.85)', 'rgba(255,200,120,0.2)']); ctx.beginPath(); ctx.moveTo(W / 2 - 120, 930); ctx.lineTo(W / 2 + 120, 930); ctx.lineTo(W / 2 + 500, H); ctx.lineTo(W / 2 - 500, H); ctx.closePath(); ctx.fill();
  doorPanel(ctx, 0, 620, open, -1, t); doorPanel(ctx, 0, 620, open, 1, t);
  // "¿Quién es este Rey glorioso?": destellos; "Jehová poderoso": corona que baja
  sparkles(ctx, t, 10 + 20 * open, 9, [300, 80, W - 600, 300], '#fff4c8');
  const ck = ease.out(prog(t, L[4].a, L[4].a + 1.5));
  if (ck > 0) crown(ctx, W / 2, -120 + 290 * ck + Math.sin(t * 1.5) * 8, 0.7, t);
  if (t < 1.0) { ctx.fillStyle = `rgba(0,0,0,${1 - ease.out(t)})`; ctx.fillRect(0, 0, W, H); }
}
function sceneValle(ctx, t) {
  // verso 1 ("tiembla la tierra... toda la creación"): valle de montañas, cascada, pinos y aves
  sky(ctx, ['#5ab8ff', '#8fd3ff', '#d4f1ff', '#fff4d8']);
  sun(ctx, W / 2, 140, 85 + 8 * kick(t), t);
  for (let i = 0; i < 4; i++) cloud(ctx, ((i * 520 + t * 18) % (W + 400)) - 200, 110 + (i % 2) * 80, 0.75, 0.9);
  // montañas a los lados (3 planos) que "tiemblan" un poco con el bombo
  const sh = 3 * kick(t) * Math.sin(t * 40);
  [[['#9fb4e6', 0.55], 380, 300], [['#7a8fd0', 0.8], 470, 230], [['#5b6fb8', 1], 560, 160]].forEach(([[c], top, inset], k) => {
    for (const sd of [-1, 1]) { const bx = sd < 0 ? 0 : W; ctx.beginPath(); ctx.moveTo(bx, H); ctx.lineTo(bx, top + sh); ctx.lineTo(bx - sd * (inset + 320), top + 120 + sh); ctx.lineTo(bx - sd * (inset + 560), H); ctx.closePath();
      ctx.fillStyle = lg(ctx, bx, top, bx - sd * 500, H, [shadeHex(c, 0.2), c, shadeHex(c, -0.3)]); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.moveTo(bx, top + sh); ctx.lineTo(bx - sd * 120, top + 45 + sh); ctx.lineTo(bx, top + 70 + sh); ctx.fill(); } });
  waterfall(ctx, 250, 520, 1000, 90, t);
  ctx.fillStyle = lg(ctx, 0, 940, 0, H, ['#6fd38a', '#2f9e5b']); ctx.fillRect(0, 960, W, H - 960);
  ctx.fillStyle = 'rgba(120,210,255,0.8)'; ctx.beginPath(); ctx.ellipse(W / 2, 1010, 520, 26, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 9; i++) pineTree(ctx, i < 5 ? 40 + i * 90 : W - 40 - (i - 5) * 95, 1000 + (i % 2) * 40, 0.8 + (i % 3) * 0.2);
  for (let i = 0; i < 6; i++) bird(ctx, ((i * 330 + t * 85) % (W + 300)) - 150, 230 + Math.sin(t + i) * 30 + (i % 3) * 30, 0.8, t, i);
  sparkles(ctx, t, 10, 13, [0, 0, W, 300], '#ffffff');
}
function sceneBocinas(ctx, t, lt, d) {
  // pre-coro ("que se escuche en toda la tierra"): ondas de sonido desde el centro y bocinas que retumban
  const up = prog(lt, 0, d);
  sky(ctx, ['#1b0b4a', '#4a148c', '#b0287a', '#ff7a45']);
  soundRings(ctx, t, W / 2, 520, 7, 0.35 + 0.3 * up);
  for (let i = 0; i < 4; i++) spotlight(ctx, 300 + i * 440, -30, Math.sin(t * (0.9 + i * 0.2) + i) * 0.5, 1200, CONF[i * 2], 0.18 + 0.22 * kick(t));
  ctx.fillStyle = lg(ctx, 0, 900, 0, H, ['#2a0b3d', '#12061e']); ctx.fillRect(0, 900, W, H - 900);
  const k = kick(t);
  speaker(ctx, 170, 1060, 1.0, k, '#3a2b6b'); speaker(ctx, W - 170, 1060, 1.0, k, '#3a2b6b');
  speaker(ctx, 420, 1080, 0.7, pulse(t, 6), '#5b2b6b'); speaker(ctx, W - 420, 1080, 0.7, pulse(t, 6), '#5b2b6b');
  people(ctx, t, H + 90, 10, 15, 'rgba(10,4,26,0.95)', 0.7 + up);
  sparkles(ctx, t, 10 + 14 * up, 17, [0, 0, W, 260], '#ffe6f2');
}
function sceneCastillo(ctx, t) {
  // coro 1 ("¡Recibamos al Rey victorioso!"): castillo en fiesta, torres con banderas, fuegos y corona arriba
  sky(ctx, ['#4f6bff', '#8f7bff', '#ff9ad5', '#ffe2a8']);
  sunburst(ctx, t, W / 2, 1150, ['#ffffff', '#fff0b8', '#ffd6ec'], 28, 0.35, 0.12);
  fireworksOnBeats(ctx, t, 4, [380, 40, W - 760, 160], 21, 170);
  const bc = [PAL.coral, PAL.mint, PAL.gold, PAL.sky, PAL.pink, PAL.purple];
  [[90, 200, 760], [300, 150, 600], [W - 90, 200, 760], [W - 300, 150, 600]].forEach(([x, w, h], i) => castleTower(ctx, x, 1080, w, h, i % 2 ? '#e8d6ff' : '#f6ecff', t, bc[i]));
  ctx.fillStyle = lg(ctx, 0, 900, 0, H, ['#d9c6ff', '#a68be0']); ctx.fillRect(0, 960, W, H - 960);
  for (let k = 0; k < 26; k++) ctx.fillRect(k * 76, 930, 40, 34);
  flagLine(ctx, t, 30, 50, 33, 0.7);
  crown(ctx, W / 2, 175 - 16 * pulse(t, 6) + Math.sin(t * 1.5) * 6, 0.62 + 0.04 * kick(t), t);
  confetti(ctx, t, 90, 35);
  people(ctx, t, H + 80, 18, 37, 'rgba(60,20,90,0.85)', 1.3);
}
function sceneMetales(ctx, t) {
  // interludio de trompetas: fila de trompetas que se mecen y suenan por turnos, notas y reflectores
  sky(ctx, ['#2a0e5e', '#5a1a9a', '#b02a9a', '#ff7a59']);
  for (let i = 0; i < 4; i++) spotlight(ctx, 240 + i * 480, -30, Math.sin(t * 1.1 + i * 1.6) * 0.6, 1300, CONF[i * 2 + 1], 0.25);
  floatingNotes(ctx, t, 12, 41, 0.8);
  ctx.fillStyle = lg(ctx, 0, 880, 0, H, ['#3a1460', '#1a0830']); ctx.fillRect(0, 900, W, H - 900);
  const b = beatN(t);
  for (let i = 0; i < 6; i++) { const x = 80 + i * 340 - (i > 2 ? 0 : 0), side = i < 3 ? 1 : -1, on = (b % 6) === i ? pulse(t, 5) : 0.15 * pulse(t, 6);
    ctx.save(); ctx.translate(x, 960 + 15 * Math.sin(t * 4 + i)); if (side < 0) ctx.scale(-1, 1); trumpet(ctx, side < 0 ? -40 : 0, 0, 0.62, -0.5 + 0.08 * Math.sin(t * 4 + i), t, on, CONF[i]); ctx.restore(); }
  sparkles(ctx, t, 14, 43, [0, 0, W, 300], '#ffffff');
}
function sceneNubes(ctx, t) {
  // verso 2 ("su majestad llena los cielos"): sobre un mar de nubes al atardecer, rayos de luz y palomas
  sky(ctx, ['#ff8fb1', '#ffb38a', '#ffd98a', '#fff3c8']);
  glow(ctx, W / 2, 900, 1000, '#fff2b0', 0.7);
  sunburst(ctx, t, W / 2, 900, ['#ffffff', '#fff3c0'], 22, 0.25, 0.08);
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 8; i++) { const sp = 12 + layer * 14, x = ((i * 300 + t * sp + layer * 140) % (W + 400)) - 200;
    cloud(ctx, x, 880 + layer * 70 + Math.sin(t * 0.5 + i) * 10, 1.4 + layer * 0.5, 0.75 + layer * 0.12); }
  for (let i = 0; i < 5; i++) { const x = ((i * 420 + t * 70) % (W + 300)) - 150, y = 160 + (i % 3) * 70 + Math.sin(t * 1.3 + i) * 25; dove(ctx, x, y, 0.8, t, i); }
  sparkles(ctx, t, 16, 47, [0, 0, W, 320], '#ffffff');
}
function sceneNeon(ctx, t, lt, d) {
  // pre-coro 2: atardecer retro de neón con sol a rayas, piso de líneas que avanza al compás y láseres
  const up = prog(lt, 0, d);
  sky(ctx, ['#0b0630', '#2a0b52', '#7a1a8f', '#ff3d7f']);
  stars(ctx, t, 80, 53, 500);
  retroSun(ctx, W / 2, 860, 260 + 10 * kick(t));
  synthGrid(ctx, t, 880, PAL.pink);
  for (let i = 0; i < 4; i++) { laser(ctx, i < 2 ? 0 : W, 900, (i < 2 ? -0.35 : Math.PI + 0.35) + Math.sin(t * 1.3 + i) * 0.25, [PAL.mint, PAL.sky, PAL.pink, PAL.gold][i], 0.35 + 0.4 * up); }
  sparkles(ctx, t, 12, 55, [0, 0, W, 300], '#ffe0ff');
}
function sceneJardin(ctx, t) {
  // coro 2: jardín gigante de flores de colores que bailan, mariposas y globos de jabón
  sky(ctx, ['#7fd8ff', '#b8ecff', '#e8fbff', '#fff6dc']);
  sun(ctx, W - 230, 150, 85 + 8 * kick(t), t);
  for (let i = 0; i < 4; i++) cloud(ctx, ((i * 520 + t * 18) % (W + 400)) - 200, 110 + (i % 2) * 70, 0.7, 0.9);
  hills(ctx, t * 0.4, 860, ['#8fe36d', '#5cc46b'], 40, 6);
  const bc = [PAL.pink, PAL.orange, PAL.purple, PAL.coral, PAL.sky, PAL.gold];
  [[90, 1.05], [300, 0.8], [W - 90, 1.05], [W - 300, 0.8], [520, 0.55], [W - 520, 0.55]].forEach(([x, s], i) => bigFlower(ctx, x, H + 40, s * (1 + 0.05 * pulse(t + i * 0.07, 6)), bc[i], t, i));
  for (let i = 0; i < 8; i++) { const an = t * 0.5 + i * 0.8, x = (i % 2 ? W - 260 : 260) + Math.cos(an * 1.3) * 200, y = 300 + Math.sin(an) * 180 + (i % 4) * 40; butterfly(ctx, x, y, 0.8, t, CONF[i], i); }
  const r = rng(61); for (let i = 0; i < 12; i++) { const x0 = r() * W, sp = 40 + r() * 40, y = H - ((t * sp + r() * 900) % (H + 100)), x = x0 + Math.sin(t + i) * 30; if (Math.abs(x - W / 2) < 700 && y > 330 && y < 720) continue;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 18 + (i % 3) * 8, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(x - 6, y - 6, 4, 0, TAU); ctx.fill(); }
  confetti(ctx, t, 40, 63, 0.6);
}
function scenePista(ctx, t) {
  // solo instrumental: pista de baile de luces en perspectiva, tres bolas disco y láseres al ritmo
  sky(ctx, ['#0d0628', '#26105e', '#4a1a8f']);
  for (let i = 0; i < 6; i++) laser(ctx, W / 2 + (i - 2.5) * 260, 0, Math.PI / 2 + Math.sin(t * 1.5 + i) * 0.6, CONF[i], 0.25 + 0.3 * pulse(t + i * 0.05, 5));
  discoBall(ctx, 380, 150 + Math.sin(t) * 8, 70, t); discoBall(ctx, W / 2, 110, 60, t + 1); discoBall(ctx, W - 380, 150 + Math.sin(t + 2) * 8, 70, t + 2);
  ledFloor(ctx, t, 760);
  people(ctx, t, H + 70, 18, 67, 'rgba(8,3,22,0.95)', 1.5);
  floatingNotes(ctx, t, 8, 69, 0.6);
}
function sceneCielo(ctx, t) {
  // coro final: las puertas eternas abiertas de par en par sobre las nubes, escalera de luz y confeti dorado
  sky(ctx, ['#7b5cff', '#c06bff', '#ff9ad5', '#ffe9b0']);
  glow(ctx, W / 2, 700, 1100, '#fff6d0', 0.8);
  sunburst(ctx, t, W / 2, 700, ['#ffffff', '#fff3c0', '#ffe0f0'], 26, 0.35, 0.14);
  doorPanel(ctx, 0, 560, 1, -1, t); doorPanel(ctx, 0, 560, 1, 1, t);
  for (let i = 0; i < 7; i++) cloud(ctx, i * 300 - 40 + Math.sin(t * 0.5 + i) * 18, 990 + (i % 2) * 40, 1.6, 1);
  ctx.fillStyle = 'rgba(255,248,220,0.85)'; for (let k = 0; k < 5; k++) { const w = 300 + k * 90, y = 900 + k * 34; rrect(ctx, W / 2 - w / 2, y, w, 22, 8); ctx.fill(); }
  fireworksOnBeats(ctx, t, 4, [380, 40, W - 760, 140], 71, 160);
  confetti(ctx, t, 100, 73);
  for (let i = 0; i < 4; i++) dove(ctx, ((i * 520 + t * 60) % (W + 300)) - 150, 150 + (i % 2) * 60, 0.7, t, i);
}
function sceneCorona(ctx, t) {
  // "¡Jesucristo es el Rey!" ×2: corona gigante arriba, rayos arcoíris, fuegos y cañones de confeti
  sky(ctx, ['#7b2ff7', '#f107a3', '#ff8a3d', '#ffd23f']);
  sunburst(ctx, t, W / 2, 180, ['#ff5fa2', '#ffd23f', '#5ee0c0', '#7cc6ff', '#ff9f43', '#8b7bff', '#a8e05f'], 28, 0.42, 0.22);
  crown(ctx, W / 2, 190 - 16 * pulse(t, 6), 0.95 + 0.08 * kick(t), t);
  fireworksOnBeats(ctx, t, 2, [80, 60, W - 160, 300], 75, 220);
  cannonsOnBeats(ctx, t, 4, 9);
  confetti(ctx, t, 110, 77);
  people(ctx, t, H + 80, 20, 79, 'rgba(70,10,80,0.85)', 1.6);
}
function sceneCierre(ctx, t, lt) {
  // fanfarria final: título, cita del salmo (referencia en el renglón de abajo, alineada a la derecha) y fundido
  sky(ctx, ['#1a0b4a', '#4a1a8f', '#b02a8f', '#ff7a59']);
  sunburst(ctx, t, W / 2, 420, ['#ffd23f', '#ff5fa2', '#5ee0c0', '#7cc6ff'], 24, 0.3, 0.2);
  doorPanel(ctx, 0, 360, 1, -1, t); doorPanel(ctx, 0, 360, 1, 1, t);
  fireworksOnBeats(ctx, t, 2, [200, 60, W - 400, 260], 83, 240);
  confetti(ctx, t, 100, 85);
  const k = ease.back(prog(lt, 0.2, 1.0)), p = pulse(t, 6);
  ctx.save(); ctx.translate(W / 2, 400 - 12 * p); ctx.scale(k * (1 + 0.04 * p), k * (1 + 0.04 * p)); ctx.rotate(Math.sin(t * 2) * 0.02);
  text(ctx, '¡ALZAD', 0, -100, { size: 170, fill: PAL.gold, lw: 24 }); text(ctx, 'PUERTAS ETERNAS!', 0, 70, { size: 140, fill: PAL.gold, lw: 20 }); ctx.restore();
  const s2 = ease.out(prog(lt, 1.0, 1.8)), s3 = ease.out(prog(lt, 1.5, 2.3)), vs = 'Alzad, oh puertas, vuestras cabezas';
  ctx.font = '58px Lilita'; const vw = ctx.measureText(vs).width;
  if (s2 > 0) { ctx.globalAlpha = s2; text(ctx, vs, W / 2, 690 + (1 - s2) * 20, { size: 58, fill: '#ffffff', lw: 10 }); }
  if (s3 > 0) { ctx.globalAlpha = s3; text(ctx, 'Salmo 24:7', W / 2 + vw / 2, 762 + (1 - s3) * 20, { size: 44, fill: PAL.gold, lw: 8, align: 'right' }); }
  ctx.globalAlpha = 1;
  people(ctx, t, H + 80, 20, 87, 'rgba(20,6,40,0.95)', 1.4);
}

// ============================================================================
const SCENE = { fps: 30, duration: DUR, sfx: [], music: [], voice: [], ambience: [], moods: [] };
SCENE.render = function (ctx, t) {
  let si = 0; while (si < SECS.length - 1 && SECS[si + 1].a <= t) si++;
  const sec = SECS[si], lt = t - sec.a, d = sec.b - sec.a;
  const z = 1.03 + 0.015 * Math.sin(t * 0.21) + 0.018 * kick(t) + 0.012 * pulse(t, 7);
  const rot = 0.004 * Math.sin(t * 0.17) + 0.004 * Math.sin(beatN(t) * 1.7) * pulse(t, 4);
  ctx.save(); ctx.translate(W / 2 + 14 * Math.sin(t * 0.13), H / 2 + 9 * Math.cos(t * 0.11)); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const zi = 1 + 0.06 * (1 - ease.out(prog(lt, 0, 0.5))); ctx.translate(W / 2, H / 2); ctx.scale(zi, zi); ctx.translate(-W / 2, -H / 2);
  sec.draw(ctx, t, lt, d);
  ctx.restore();
  postFX(ctx, t, { bloom: 0.4, vignette: 0.3 });
  if (si > 0 && lt < 0.22) { ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - lt / 0.22)})`; ctx.fillRect(0, 0, W, H); }
  for (const s of SECS) if (s.a > 0 && Math.abs(t - s.a) < 0.6 && s.id !== 'banda' && s.id !== 'cierre') wipe(ctx, t, s.a - 0.42);
  // cabecera: etiqueta solo en los instrumentales; título arriba a la derecha
  if (sec.chip) { const hk = ease.back(prog(lt, 0.1, 0.6)); ctx.save(); ctx.translate(70 - (1 - hk) * 300, 74 + Math.sin(t * 2) * 3); pill(ctx, 0, 0, sec.chip, sec.acc, 1, 34); ctx.restore(); }
  const ta = clamp((t - 2) / 1.5) * (sec.id === 'cierre' ? 1 - clamp(lt / 0.5) : 1);
  if (ta > 0) { ctx.save(); ctx.globalAlpha = ta; ctx.translate(W - 70, 74); const p = pulse(t, 6); ctx.scale(1 + 0.05 * p, 1 + 0.05 * p); text(ctx, 'ALZAD', 0, 0, { size: 52, fill: PAL.gold, lw: 9, align: 'right' }); ctx.restore(); }
  karaokeCentro(ctx, t, L, BLOQUES, { cy: 520, dy: 150, maxW: 1700, etiquetas: false });
  const fade = prog(t, DUR - 1.6, DUR - 0.1); if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
