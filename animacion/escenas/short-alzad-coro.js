// ============================================================================
// Short vertical (1080×1920) de "Alzad puertas eternas": solo el primer coro, letra al centro en 1–2 renglones.
// Datos: short-alzad-coro.datos.js (recorte de 007 con animacion/herramientas/recorte-karaoke.py).
// Fondo nuevo cada 2 líneas: portones que se abren → castillo en fiesta → jardín → puertas en el cielo con corona.
// Render: CANCION=audio/alzad-short-coro.mp3 PARTES=4 animacion/render.sh short-alzad-coro
// Zonas: título arriba (y≈230), letra al centro (cy=880), abajo sin texto (ahí va la interfaz de Shorts).
// ============================================================================
const DUR = Math.floor(RITMO.duracion * 10) / 10;
const L = LETRA, BLOQUES = kPrep(L, 3);
const snap = x => { const b = beatAt(x); return b.i < 0 ? x : RITMO.golpes[b.i]; };
const SECS = [
  { id: 'portones', a: 0, draw: vPortones },
  { id: 'castillo', a: snap(L[2].a - 0.25), draw: vCastillo },
  { id: 'jardin', a: snap(L[4].a - 0.25), draw: vJardin },
  { id: 'cielo', a: snap(L[6].a - 0.25), draw: vCielo },
];
SECS.forEach((s, i) => s.b = i < SECS.length - 1 ? SECS[i + 1].a : DUR);
const SHOTS = SECS;
const CY = 880;

function vDoor(ctx, w, open, side) { // hoja de portón dorado en el borde (se abre hacia afuera)
  ctx.save(); ctx.translate(side < 0 ? 0 : W, 0); ctx.scale(side < 0 ? 1 : -1, 1);
  const ww = w * (1 - 0.82 * open);
  ctx.fillStyle = lg(ctx, 0, 0, ww, H, ['#ffe27a', '#e0a516', '#a86a06']); ctx.fillRect(0, 0, ww, H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ww, H); ctx.clip(); ctx.scale(ww / w, 1);
  ctx.strokeStyle = 'rgba(120,70,0,0.35)'; ctx.lineWidth = 12; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(w * k / 3, 0); ctx.lineTo(w * k / 3, H); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,250,210,0.55)'; ctx.lineWidth = 14; rrect(ctx, 40, 260, w - 80, 420, 24); ctx.stroke(); rrect(ctx, 40, 1200, w - 80, 420, 24); ctx.stroke();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(w - 50, 960, 22, 0, TAU); ctx.fill();
  ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(ww - 14, 0, 14, H); ctx.restore();
}
function vPortones(ctx, t) {
  sky(ctx, ['#2a1466', '#6a2a9c', '#d0569c', '#ffc46a']);
  stars(ctx, t, 80, 3, H * 0.4);
  const open = ease.inOut(prog(t, 0.2, L[1].b));
  glow(ctx, W / 2, CY, 300 + 900 * open, '#fff2b0', 0.4 + 0.5 * open);
  sunburst(ctx, t, W / 2, CY, ['#ffffff', '#fff0a0'], 20, 0.12 + 0.3 * open, 0.15);
  ctx.fillStyle = lg(ctx, 0, 1500, 0, H, ['#7a4aa0', '#3a2260']); ctx.fillRect(0, 1520, W, H - 1520);
  ctx.fillStyle = lg(ctx, 0, 1520, 0, H, ['rgba(255,240,180,0.85)', 'rgba(255,200,120,0.2)']); ctx.beginPath(); ctx.moveTo(W / 2 - 90, 1520); ctx.lineTo(W / 2 + 90, 1520); ctx.lineTo(W / 2 + 380, H); ctx.lineTo(W / 2 - 380, H); ctx.closePath(); ctx.fill();
  vDoor(ctx, 420, open, -1); vDoor(ctx, 420, open, 1);
  sparkles(ctx, t, 10 + 18 * open, 9, [100, 380, W - 200, 200], '#fff4c8');
  const bl = pulse(t, 6); trumpet(ctx, -40 + 120 * open, 1450, 0.7, -0.55 + 0.05 * bl, t, bl, PAL.purple);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, -40 + 120 * open, 1450, 0.7, -0.55 + 0.05 * bl, t, pulse(t + PER, 6), PAL.mint); ctx.restore();
}
function vCastillo(ctx, t) {
  sky(ctx, ['#4f6bff', '#8f7bff', '#ff9ad5', '#ffe2a8']);
  sunburst(ctx, t, W / 2, 1700, ['#ffffff', '#fff0b8', '#ffd6ec'], 26, 0.35, 0.12);
  fireworksOnBeats(ctx, t, 4, [120, 380, W - 240, 160], 21, 150);
  const bc = [PAL.coral, PAL.mint, PAL.gold, PAL.sky];
  [[90, 170, 900], [W - 90, 170, 900], [270, 130, 640], [W - 270, 130, 640]].forEach(([x, w, h], i) => castleTower(ctx, x, 1760, w, h, i % 2 ? '#e8d6ff' : '#f6ecff', t, bc[i]));
  ctx.fillStyle = lg(ctx, 0, 1600, 0, H, ['#d9c6ff', '#a68be0']); ctx.fillRect(0, 1640, W, H - 1640);
  for (let k = 0; k < 15; k++) ctx.fillRect(k * 76, 1610, 40, 34);
  flagLine(ctx, t, 420, 40, 33, 0.65);
  confetti(ctx, t, 60, 35);
  people(ctx, t, H + 80, 10, 37, 'rgba(60,20,90,0.85)', 1.3);
}
function vJardin(ctx, t) {
  sky(ctx, ['#7fd8ff', '#b8ecff', '#e8fbff', '#fff6dc']);
  sun(ctx, W - 180, 470, 80 + 8 * kick(t), t);
  for (let i = 0; i < 3; i++) cloud(ctx, ((i * 420 + t * 18) % (W + 400)) - 200, 560 + (i % 2) * 70, 0.65, 0.9);
  hills(ctx, t * 0.4, 1500, ['#8fe36d', '#5cc46b'], 40, 6);
  const bc = [PAL.pink, PAL.orange, PAL.purple, PAL.coral];
  [[110, 1.0], [W - 110, 1.0], [330, 0.7], [W - 330, 0.7]].forEach(([x, s], i) => bigFlower(ctx, x, H + 40, s * (1 + 0.05 * pulse(t + i * 0.07, 6)), bc[i], t, i));
  for (let i = 0; i < 6; i++) { const an = t * 0.5 + i * 1.1, x = W / 2 + Math.cos(an * 1.3) * 420, y = 1250 + Math.sin(an) * 160 + (i % 3) * 30; butterfly(ctx, x, y, 0.85, t, CONF[i], i); }
  for (let i = 0; i < 3; i++) butterfly(ctx, 160 + i * 380 + Math.sin(t + i) * 60, 520 + Math.cos(t * 0.8 + i) * 40, 0.7, t, CONF[i + 3], i + 6);
  confetti(ctx, t, 30, 63, 0.6);
}
function vCielo(ctx, t) {
  sky(ctx, ['#7b5cff', '#c06bff', '#ff9ad5', '#ffe9b0']);
  glow(ctx, W / 2, CY, 1100, '#fff6d0', 0.8);
  sunburst(ctx, t, W / 2, CY, ['#ffffff', '#fff3c0', '#ffe0f0'], 24, 0.35, 0.14);
  vDoor(ctx, 380, 1, -1); vDoor(ctx, 380, 1, 1);
  for (let i = 0; i < 5; i++) cloud(ctx, i * 260 - 20 + Math.sin(t * 0.5 + i) * 18, 1640 + (i % 2) * 50, 1.6, 1);
  ctx.fillStyle = 'rgba(255,248,220,0.85)'; for (let k = 0; k < 5; k++) { const w = 260 + k * 80, y = 1520 + k * 32; rrect(ctx, W / 2 - w / 2, y, w, 20, 8); ctx.fill(); }
  crown(ctx, W / 2, 500 - 14 * pulse(t, 6) + Math.sin(t * 1.5) * 6, 0.55 + 0.04 * kick(t), t);
  fireworksOnBeats(ctx, t, 2, [120, 380, W - 240, 120], 71, 150);
  cannonsOnBeats(ctx, t, 4, 9);
  confetti(ctx, t, 80, 73);
}

const SCENE = { fps: 30, duration: DUR, sfx: [], music: [], voice: [], ambience: [], moods: [] };
SCENE.render = function (ctx, t) {
  let si = 0; while (si < SECS.length - 1 && SECS[si + 1].a <= t) si++;
  const sec = SECS[si], lt = t - sec.a;
  const z = 1.03 + 0.015 * Math.sin(t * 0.21) + 0.02 * kick(t) + 0.012 * pulse(t, 7);
  const rot = 0.004 * Math.sin(t * 0.17) + 0.004 * Math.sin(beatN(t) * 1.7) * pulse(t, 4);
  ctx.save(); ctx.translate(W / 2 + 10 * Math.sin(t * 0.13), H / 2 + 12 * Math.cos(t * 0.11)); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const zi = 1 + 0.06 * (1 - ease.out(prog(lt, 0, 0.5))); ctx.translate(W / 2, H / 2); ctx.scale(zi, zi); ctx.translate(-W / 2, -H / 2);
  sec.draw(ctx, t, lt);
  ctx.restore();
  postFX(ctx, t, { bloom: 0.4, vignette: 0.28 });
  if (si > 0 && lt < 0.2) { ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - lt / 0.2)})`; ctx.fillRect(0, 0, W, H); }
  for (const s of SECS) if (s.a > 0 && Math.abs(t - s.a) < 0.6) wipe(ctx, t, s.a - 0.42);
  // título arriba en dos renglones: entra con rebote y late con el ritmo
  const k = ease.back(prog(t, 0.05, 0.7)), p = pulse(t, 6);
  ctx.save(); ctx.translate(W / 2, 200 - 10 * p); ctx.scale(k * (1 + 0.05 * p), k * (1 + 0.05 * p)); ctx.rotate(Math.sin(t * 2) * 0.02);
  [['¡ALZAD', 130, -20], ['PUERTAS ETERNAS!', 92, 105]].forEach(([word, size, y], row) => { ctx.font = `${size}px Lilita`; let x = -ctx.measureText(word).width / 2;
    [...word].forEach((ch, i) => { const cw = ctx.measureText(ch).width; if (ch !== ' ') text(ctx, ch, x + cw / 2, y + Math.sin(t * 3 + i * 0.7) * 6, { size, fill: CONF[(i + row * 3) % CONF.length], lw: size * 0.14 }); x += cw; }); });
  ctx.restore();
  karaokeCentro(ctx, t, L, BLOQUES, { cy: CY, dy: 260, maxW: 940, etiquetas: false, wrap: true });
  if (t < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; ctx.fillRect(0, 0, W, H); }
  const fade = prog(t, DUR - 1.2, DUR - 0.05); if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
