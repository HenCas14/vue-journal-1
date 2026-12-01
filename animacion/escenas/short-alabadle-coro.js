// ============================================================================
// Short vertical (1080×1920) de "Alabadle": solo el primer coro, letra al centro en 1–2 renglones.
// Datos: short-alabadle-coro.datos.js (recorte de 006 con animacion/herramientas/recorte-karaoke.py).
// Fondo nuevo cada 2 líneas: arcoíris → tambores → mar → gran final.
// Render: CANCION=audio/alabadle-short-coro.mp3 PARTES=4 animacion/render.sh short-alabadle-coro
// Zonas: título arriba (y≈230), letra al centro (cy=880), abajo libre de texto (ahí va la interfaz de Shorts).
// ============================================================================
const DUR = Math.floor(RITMO.duracion * 10) / 10;
const L = LETRA, BLOQUES = kPrep(L, 3);
const snap = x => { const b = beatAt(x); return b.i < 0 ? x : RITMO.golpes[b.i]; };
const SECS = [
  { id: 'arcoiris', a: 0, draw: vArcoiris },
  { id: 'tambores', a: snap(L[2].a - 0.25), draw: vTambores },
  { id: 'mar', a: snap(L[4].a - 0.25), draw: vMar },
  { id: 'final', a: snap(L[6].a - 0.25), draw: vFinal },
];
SECS.forEach((s, i) => s.b = i < SECS.length - 1 ? SECS[i + 1].a : DUR);
const SHOTS = SECS;
const CY = 880;

function vArcoiris(ctx, t) {
  sky(ctx, ['#3fbaf5', '#8fdcff', '#d6f4ff', '#fff3d6']);
  sunburst(ctx, t, W / 2, H * 0.72, ['#ffffff', '#fff6c8'], 24, 0.35, 0.12);
  rainbow(ctx, W / 2, H * 0.78, 640 + 10 * kick(t), 44, 0.9);
  sun(ctx, 190, 420, 80 + 8 * kick(t), t);
  for (let i = 0; i < 6; i++) cloud(ctx, i * 210 - 20 + Math.sin(t * 0.6 + i) * 16, H * 0.8 + (i % 2) * 50 - 12 * pulse(t + i * 0.05, 6), 1.2 + (i % 3) * 0.2, 1);
  for (let i = 0; i < 4; i++) cloud(ctx, ((i * 330 + t * 22) % (W + 300)) - 150, 520 + (i % 2) * 60, 0.6, 0.85);
  for (let i = 0; i < 3; i++) balloon(ctx, i === 1 ? W - 110 : 100 + i * 60, 1350 - ((t * 45 + i * 260) % 900), 0.85, CONF[i * 3], t, i);
  cannonsOnBeats(ctx, t, 8, 3);
  confetti(ctx, t, 50, 37, 0.8);
}
function vTambores(ctx, t, lt) {
  sky(ctx, ['#3a0b52', '#7a1a6e', '#d43d6b', '#ff8c42']);
  for (let i = 0; i < 5; i++) { const x = i * 230 + 20, h = 1300 * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.3 + t))); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lg(ctx, 0, H, 0, H - h, [`rgba(${toRGB(CONF[i % CONF.length])},${0.35 + 0.3 * kick(t)})`, `rgba(${toRGB(CONF[i % CONF.length])},0)`]); ctx.fillRect(x, H - h, 120, h); ctx.restore(); }
  ctx.fillStyle = lg(ctx, 0, 1560, 0, H, ['#2a0b3d', '#14061f']); ctx.fillRect(0, 1560, W, H - 1560);
  const hit = pulse(t, 7), hit2 = pulse(t + PER / 2, 7);
  drum(ctx, 250, 1700, 0.95, hit, PAL.coral); drum(ctx, W - 250, 1700, 0.95, hit2, PAL.sky);
  drum(ctx, W / 2, 1820, 0.7, hit2, PAL.purple);
  tambourine(ctx, 170, 470, 0.85, t * 0.8, hit, PAL.mint); tambourine(ctx, W - 170, 470, 0.85, -t * 0.8, hit2, PAL.pink);
  sparkles(ctx, t, 16, 23, [0, 0, W, 600], '#ffe6f2');
}
function vMar(ctx, t) {
  sky(ctx, ['#2ec5ff', '#7fdcff', '#c9f3ff', '#fff6d8']);
  sun(ctx, W - 200, 440, 95 + 8 * kick(t), t);
  for (let i = 0; i < 4; i++) cloud(ctx, ((i * 380 + t * 20) % (W + 400)) - 200, 560 + (i % 2) * 70, 0.75, 0.95);
  for (let i = 0; i < 5; i++) bird(ctx, ((i * 260 + t * 80) % (W + 300)) - 150, 1180 + Math.sin(t + i) * 20, 0.8, t, i);
  waves(ctx, t, 1420, ['#3fb6ff', '#2394e8', '#1772c9', '#0f56a3']);
  boat(ctx, 200 + Math.sin(t * 0.3) * 30, 1460, 0.9, t, PAL.coral); boat(ctx, W - 210 + Math.sin(t * 0.3 + 2) * 30, 1480, 0.95, t, PAL.purple);
  const b = beatN(t); for (let k = 0; k < 3; k++) { const bi = Math.floor(b / 4) * 4 - k * 4; if (bi < 0) continue; const r = rng(bi);
    fishJump(ctx, 150 + r() * (W - 500), 1560, t - RITMO.golpes[bi], CONF[bi % CONF.length]); }
  sparkles(ctx, t, 12, 59, [0, 1400, W, 300], '#ffffff');
}
function vFinal(ctx, t) {
  sky(ctx, ['#7b2ff7', '#f107a3', '#ff8a3d', '#ffd23f']);
  sunburst(ctx, t, W / 2, CY, ['#ff5fa2', '#ffd23f', '#5ee0c0', '#7cc6ff', '#ff9f43', '#8b7bff', '#a8e05f'], 26, 0.42, 0.22);
  rainbow(ctx, W / 2, H * 0.86, 680 + 12 * kick(t), 40, 0.8);
  fireworksOnBeats(ctx, t, 2, [80, 380, W - 160, 260], 77, 190);
  const hit = pulse(t, 7);
  trumpet(ctx, 70, 1500, 0.7, -0.6 + 0.05 * hit, t, hit, PAL.purple);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); trumpet(ctx, 70, 1500, 0.7, -0.6 + 0.05 * hit, t, pulse(t + PER, 7), PAL.mint); ctx.restore();
  cannonsOnBeats(ctx, t, 4, 9);
  confetti(ctx, t, 80, 79);
  people(ctx, t, H + 80, 10, 81, 'rgba(70,10,80,0.85)', 1.6);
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
  // título arriba: entra con rebote y late con el ritmo
  const k = ease.back(prog(t, 0.05, 0.7)), p = pulse(t, 6);
  ctx.save(); ctx.translate(W / 2, 250 - 10 * p); ctx.scale(k * (1 + 0.05 * p), k * (1 + 0.05 * p)); ctx.rotate(Math.sin(t * 2) * 0.02);
  ctx.font = '150px Lilita'; const word = '¡ALABADLE!'; let x = -ctx.measureText(word).width / 2;
  [...word].forEach((ch, i) => { const cw = ctx.measureText(ch).width; text(ctx, ch, x + cw / 2, Math.sin(t * 3 + i * 0.7) * 8, { size: 150, fill: CONF[i % CONF.length], lw: 22 }); x += cw; });
  ctx.restore();
  karaokeCentro(ctx, t, L, BLOQUES, { cy: CY, dy: 260, maxW: 940, etiquetas: false, wrap: true });
  if (t < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; ctx.fillRect(0, 0, W, H); }
  const fade = prog(t, DUR - 1.2, DUR - 0.05); if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
