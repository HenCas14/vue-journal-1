// ============================================================================
// Biblioteca para videos KARAOKE (canciones). Se carga después de los datos de la escena (LETRA, RITMO).
// Ritmo: kick(t) bombo 0–1, ene(t) energía, pulse(t) golpe que decae, beatN(t) número de golpe.
// Elementos con luz y sombra: confeti, destellos, fuegos artificiales, notas, corona, trompeta, puertas,
// colinas, nubes, globos, flores, público, ecualizador, bola disco, columnas, estandartes, banderines...
// Motor de letra centrada: karaokeCentro(ctx, t, L, o)  (ver 006-alabadle-karaoke.js)
// ============================================================================
if (typeof RITMO === 'undefined') window.RITMO = { bpm: 120, fps: 30, duracion: 1, golpes: [], energia: [0], graves: [0], agudos: [0] };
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
// ELEMENTOS NUEVOS (Alabadle, Salmo 150: firmamento e instrumentos)
// ============================================================================
function nebula(ctx, t, seed, colors, a = 0.35) { // nubes de color del espacio (se suman con 'lighter')
  const r = rng(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const x = r() * W + Math.sin(t * 0.1 + i) * 80, y = r() * H * 0.8 + Math.cos(t * 0.08 + i) * 50, R = 300 + r() * 400; glow(ctx, x, y, R, colors[i % colors.length], a * (0.6 + 0.4 * Math.sin(t * 0.3 + i))); }
  ctx.restore();
}
function galaxy(ctx, x, y, R, t, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.42); ctx.rotate(t * 0.05); ctx.globalAlpha = a;
  glow(ctx, 0, 0, R * 0.55, '#fff4d6', 0.8); const r = rng(42);
  for (let i = 0; i < 520; i++) { const arm = i % 3, d = Math.pow(r(), 0.7) * R, an = arm * TAU / 3 + d / R * 4.2 + (r() - 0.5) * 0.5; const c = d < R * 0.3 ? '#fff1c4' : [PAL.pink, PAL.sky, PAL.purple, '#ffffff'][i % 4];
    ctx.fillStyle = c; ctx.globalAlpha = a * (0.35 + 0.65 * r()) * (1 - d / R * 0.6); ctx.beginPath(); ctx.arc(Math.cos(an) * d, Math.sin(an) * d, 1 + r() * 2.6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function shootingStar(ctx, x, y, age, ang = 0.5, len = 380) {
  if (age < 0 || age > 1.1) return; const p = ease.out(clamp(age / 0.8)), fade = 1 - clamp((age - 0.6) / 0.5);
  const hx = x + Math.cos(ang) * 900 * p, hy = y + Math.sin(ang) * 900 * p;
  ctx.save(); ctx.globalAlpha = fade; ctx.strokeStyle = lg(ctx, hx - Math.cos(ang) * len, hy - Math.sin(ang) * len, hx, hy, ['rgba(255,255,255,0)', '#bfe6ff', '#ffffff']);
  ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx - Math.cos(ang) * len, hy - Math.sin(ang) * len); ctx.lineTo(hx, hy); ctx.stroke();
  sparkle(ctx, hx, hy, 22, '#ffffff', 1); ctx.restore();
}
function drum(ctx, x, y, s, hit, c = PAL.coral) { // tambor con parche, aros y tensores; hit 0..1 lo hace vibrar
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 - 0.04 * hit)); softShadow(ctx, 0, 10, 190, 26, 0.3);
  ctx.fillStyle = lg(ctx, -160, 0, 160, 0, [shadeHex(c, 0.3), c, shadeHex(c, -0.35)]); ctx.fillRect(-160, -200, 320, 200); ctx.beginPath(); ctx.ellipse(0, 0, 160, 40, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#f4d27a'; ctx.lineWidth = 6; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 44, -190); ctx.lineTo(k * 44 + 22, -10 + Math.abs(k) * 4); ctx.stroke(); }
  ctx.fillStyle = lg(ctx, 0, -230, 0, -170, ['#fff6c8', '#e9b43a']); ctx.beginPath(); ctx.ellipse(0, -200, 168, 46, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = lg(ctx, -150, -240, 150, -160, ['#ffffff', '#f3ead8', '#d8ccb0']); ctx.beginPath(); ctx.ellipse(0, -200, 150, 38 - 6 * hit, 0, 0, TAU); ctx.fill();
  if (hit > 0.05) { ctx.strokeStyle = `rgba(255,255,255,${hit})`; ctx.lineWidth = 6; for (let k = 1; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(0, -200, 150 + k * 40 * (1 - hit), 38 + k * 12 * (1 - hit), 0, 0, TAU); ctx.stroke(); } }
  ctx.fillStyle = lg(ctx, -160, -10, 160, 20, ['#fff6c8', '#d39a14']); ctx.beginPath(); ctx.ellipse(0, 0, 166, 44, 0, 0, Math.PI); ctx.lineTo(-166, -8); ctx.ellipse(0, -8, 166, 40, 0, Math.PI, 0, true); ctx.fill();
  // baquetas: golpean en cada pulso
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 120, -330); ctx.rotate(sd * (0.6 - 0.5 * hit)); ctx.fillStyle = lg(ctx, -8, 0, 8, 0, ['#f6d9a8', '#b98552']); rrect(ctx, -8, -20, 16, 150, 8); ctx.fill(); ctx.fillStyle = '#f6e6c8'; ctx.beginPath(); ctx.arc(0, 130, 14, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function tambourine(ctx, x, y, s, rot, shake, c = PAL.mint) { // pandero
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(shake * 30) * 0.08 * shake); ctx.scale(s, s);
  glow(ctx, 0, 0, 190, c, 0.25 * shake);
  ctx.fillStyle = lg(ctx, -110, -110, 110, 110, ['#fff8e8', '#efe1c4', '#cdb894']); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.fill();
  ctx.lineWidth = 26; ctx.strokeStyle = lg(ctx, -120, -120, 120, 120, [shadeHex(c, 0.35), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.arc(0, 0, 112, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3; ctx.save(); ctx.translate(Math.cos(an) * 112, Math.sin(an) * 112); ctx.rotate(an + shake * Math.sin(i * 7) * 0.5);
    ctx.fillStyle = lg(ctx, -14, -24, 14, 24, ['#fff6bf', PAL.gold, '#b8800c']); ctx.beginPath(); ctx.ellipse(0, -12, 20, 8, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 12, 20, 8, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-36, -40, 26, 12, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function cymbal(ctx, x, y, s, tilt, crash) { // címbalo dorado con atril; crash 0..1 hace onda y brillo
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#4a4560'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 520); ctx.moveTo(0, 520); ctx.lineTo(-90, 600); ctx.moveTo(0, 520); ctx.lineTo(90, 600); ctx.stroke();
  ctx.rotate(tilt + 0.12 * crash * Math.sin(crash * 20));
  if (crash > 0.02) { ctx.strokeStyle = `rgba(255,236,150,${crash})`; ctx.lineWidth = 10; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 200 + (1 - crash) * 260 + k * 60, 50 + (1 - crash) * 70 + k * 15, 0, 0, TAU); ctx.stroke(); } glow(ctx, 0, 0, 360, '#fff1a8', 0.7 * crash); }
  ctx.fillStyle = lg(ctx, -200, -50, 200, 50, ['#fff6bf', '#f2c037', '#c48a10', '#f6d466']); ctx.beginPath(); ctx.ellipse(0, 0, 200, 46, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(140,90,10,0.35)'; ctx.lineWidth = 3; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 200 * k / 6, 46 * k / 6, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = lg(ctx, -30, -24, 30, 10, ['#fff9d8', '#d9a21c']); ctx.beginPath(); ctx.ellipse(0, -8, 34, 18, 0, 0, TAU); ctx.fill();
  sparkle(ctx, -90, -14, 16 + 22 * crash, '#ffffff', 0.9);
  ctx.restore();
}
function rainbow(ctx, cx, cy, R, w, a = 1) {
  const cols = ['#ff5b6e', '#ff9f43', '#ffd23f', '#7ee081', '#5ec8ff', '#8b7bff'];
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'butt';
  cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, R - i * w, Math.PI, 0); ctx.stroke(); });
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.arc(cx, cy, R + w * 0.3, Math.PI, 0); ctx.stroke();
  ctx.restore();
}
function harp(ctx, x, y, s, t, pluck) { // arpa dorada con cuerdas que vibran
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); softShadow(ctx, 0, 0, 160, 22, 0.3);
  const g = lg(ctx, -150, -560, 150, 0, ['#fff4b8', PAL.gold, '#b8800c']);
  ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(-120, -20); ctx.lineTo(-120, -520); ctx.stroke();
  ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-120, -520); ctx.bezierCurveTo(0, -600, 60, -380, 160, -420); ctx.stroke();
  ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(-120, -20); ctx.lineTo(160, -420); ctx.stroke();
  for (let k = 0; k < 9; k++) { const u = (k + 1) / 10, bx = -120 + 280 * u, by = -20 - 400 * u, tx = bx, ty = -520 + 90 * Math.sin(u * 2.6) - 40 * u; const v = pluck * Math.sin(t * 60 + k) * 7 * (k % 2 ? 1 : 0.6);
    ctx.strokeStyle = CONF[k % CONF.length]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + v, (by + ty) / 2, tx, ty); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; rrect(ctx, -132, -500, 10, 440, 5); ctx.fill();
  ctx.restore();
}
function guitar(ctx, x, y, s, rot, t, strum, c = PAL.coral) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = lg(ctx, -20, -620, 20, -250, ['#8a5a2e', '#5e3a1a']); rrect(ctx, -24, -620, 48, 380, 10); ctx.fill();
  ctx.fillStyle = '#3a2412'; rrect(ctx, -34, -700, 68, 90, 18); ctx.fill();
  ctx.fillStyle = lg(ctx, -190, -300, 190, 120, [shadeHex(c, 0.35), c, shadeHex(c, -0.35)]);
  ctx.beginPath(); ctx.ellipse(0, -230, 120, 110, 0, 0, TAU); ctx.ellipse(0, -20, 170, 150, 0, 0, TAU); ctx.fill('nonzero');
  ctx.fillStyle = '#2b1a3a'; ctx.beginPath(); ctx.arc(0, -150, 52, 0, TAU); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -150, 62, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#3a2412'; rrect(ctx, -60, 40, 120, 26, 8); ctx.fill();
  for (let k = 0; k < 6; k++) { const xx = -20 + k * 8, v = strum * Math.sin(t * 70 + k) * 5; ctx.strokeStyle = 'rgba(255,255,240,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx, -690); ctx.quadraticCurveTo(xx + v, -300, xx, 50); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-90, -80, 30, 60, 0.3, 0, TAU); ctx.fill();
  ctx.restore();
}
function staff(ctx, t, y, amp, a = 0.6) { // pentagrama ondulante con notas que viajan
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
  const Y = (x, k) => y + k * 22 + Math.sin(x * 0.004 + t * 2) * amp;
  for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let x = -20; x <= W + 20; x += 30) ctx.lineTo(x, Y(x, k)); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const x = ((i * 240 + t * 160) % (W + 200)) - 100; note(ctx, x, Y(x, (i * 3) % 5) + 8, 0.7, CONF[i % CONF.length], -0.1, i % 3 === 1); }
  ctx.restore();
}
function domeCity(ctx, t, base, warm = 1) { // ciudad dorada de cúpulas y torres (genérica), 3 planos
  const r = rng(303);
  [[0.55, '#b9586b', 330], [0.8, '#d9784f', 230], [1, '#eea05a', 140]].forEach(([sc, c, hgt], k) => {
    const n = 7 + k * 2; for (let i = 0; i < n; i++) { const w = (130 + r() * 120) * sc, h = (hgt + r() * 160) * sc, x = i * W / n + r() * 60 - 40 + k * 30, y = base + k * 40;
      ctx.fillStyle = lg(ctx, x, y - h, x + w, y, [shadeHex(c, 0.15), c, shadeHex(c, -0.25)]); ctx.fillRect(x, y - h, w, h + 200);
      ctx.fillStyle = 'rgba(120,60,20,0.18)'; ctx.fillRect(x + w * 0.7, y - h, w * 0.3, h + 200);
      if (r() < 0.55) { const tq = i % 2 === 0; ctx.fillStyle = lg(ctx, x, y - h - w * 0.5, x + w, y - h, tq ? ['#9ff0f0', '#2bb3c0', '#17808f'] : ['#fff4c0', '#f2c037', '#c48a10']); ctx.beginPath(); ctx.ellipse(x + w / 2, y - h, w * 0.42, w * 0.45, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = PAL.gold; ctx.fillRect(x + w / 2 - 3, y - h - w * 0.45 - 30, 6, 30); }
      else { for (let q = 0; q < 4; q++) ctx.fillRect(x + q * w / 4, y - h - 16, w / 8, 16); }
      ctx.fillStyle = `rgba(255,215,120,${0.7 + 0.3 * Math.sin(t * 2 + i)})`; for (let q = 0; q < 2; q++) { rrect(ctx, x + w * 0.2 + q * w * 0.4, y - h * 0.6, w * 0.18, h * 0.22, w * 0.09); ctx.fill(); }
    } });
}
function palm(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -180, 10, -360); ctx.stroke();
  ctx.translate(10, -360);
  for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.48 + Math.sin(t * 1.5 + i) * 0.06; ctx.save(); ctx.rotate(an);
    ctx.fillStyle = lg(ctx, 0, -20, 200, 20, ['#5fd17a', '#2f9e5b']); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(110, -50, 210, 30); ctx.quadraticCurveTo(110, -10, 0, 0); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function waves(ctx, t, base, colors) {
  colors.forEach((c, i) => { const y0 = base + i * 70, a = 18 + i * 8, sp = 1 + i * 0.6;
    ctx.beginPath(); ctx.moveTo(-50, H + 50); for (let x = -50; x <= W + 50; x += 20) ctx.lineTo(x, y0 + Math.sin(x * 0.012 + t * sp * 2 + i) * a + Math.sin(x * 0.004 - t * sp) * a * 0.8); ctx.lineTo(W + 50, H + 50); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, y0 - a, 0, H, [shadeHex(c, 0.25), c, shadeHex(c, -0.3)]); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -50; x <= W + 50; x += 20) ctx.lineTo(x, y0 + Math.sin(x * 0.012 + t * sp * 2 + i) * a + Math.sin(x * 0.004 - t * sp) * a * 0.8); ctx.stroke(); });
}
function boat(ctx, x, y, s, t, c) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 8); ctx.rotate(Math.sin(t * 1.6 + x) * 0.06); ctx.scale(s, s);
  ctx.fillStyle = lg(ctx, -100, 0, 100, 50, ['#ffffff', '#d6dcf5']); ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(110, 0); ctx.lineTo(80, 50); ctx.lineTo(-80, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c; ctx.fillRect(-110, 0, 220, 12);
  ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-4, -200, 8, 200);
  ctx.fillStyle = lg(ctx, 0, -190, 100, -20, ['#ffffff', '#e8ecff']); ctx.beginPath(); ctx.moveTo(8, -190); ctx.quadraticCurveTo(90, -100, 100, -20); ctx.lineTo(8, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lg(ctx, -80, -150, 0, -20, [shadeHex(c, 0.3), c]); ctx.beginPath(); ctx.moveTo(-8, -160); ctx.lineTo(-8, -20); ctx.lineTo(-90, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(4, -200); ctx.lineTo(50, -188); ctx.lineTo(4, -176); ctx.fill();
  ctx.restore();
}
function fishJump(ctx, x, y, age, c) { // pez que salta en arco
  if (age < 0 || age > 1.2) return; const p = age / 1.2, px = x + p * 260, py = y - Math.sin(p * Math.PI) * 260;
  ctx.save(); ctx.translate(px, py); ctx.rotate(-Math.cos(p * Math.PI) * 0.9);
  ctx.fillStyle = lg(ctx, -50, -24, 50, 24, [shadeHex(c, 0.4), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.ellipse(0, 0, 54, 26, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(-86, -26); ctx.lineTo(-80, 0); ctx.lineTo(-86, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(28, -6, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#1d1830'; ctx.beginPath(); ctx.arc(30, -6, 4, 0, TAU); ctx.fill();
  ctx.restore();
  for (const q of [0.04, 0.96]) { const e = Math.abs(p - q); if (e < 0.2) { ctx.strokeStyle = `rgba(255,255,255,${1 - e * 5})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x + q * 260, y, 40 + e * 300, 10 + e * 50, 0, 0, TAU); ctx.stroke(); } }
}
function aurora(ctx, t, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [['#5ee0c0', 180, 0], ['#7cc6ff', 260, 1.7], ['#ff5fa2', 340, 3.1], ['#8b7bff', 220, 4.4]].forEach(([c, y0, ph]) => {
    for (let x = -40; x < W + 40; x += 16) { const y = y0 + Math.sin(x * 0.004 + t * 0.6 + ph) * 70 + Math.sin(x * 0.011 - t * 0.4) * 25, h = 160 + 90 * Math.sin(x * 0.007 + t + ph);
      ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [`rgba(${toRGB(c)},0)`, `rgba(${toRGB(c)},${0.22 * a})`, `rgba(${toRGB(c)},0)`]); ctx.fillRect(x, y, 18, h); } });
  ctx.restore();
}
function snowMountains(ctx, t, base, colors) {
  colors.forEach((c, i) => { const r = rng(500 + i), y0 = base + i * 80, n = 5 + i * 2; ctx.beginPath(); ctx.moveTo(-60, H);
    const peaks = []; for (let k = 0; k <= n; k++) { const x = -60 + k * (W + 120) / n, h = 160 + r() * 200 - i * 40; peaks.push([x, y0 - h]); ctx.lineTo(x - (W + 120) / n / 2, y0); ctx.lineTo(x, y0 - h); }
    ctx.lineTo(W + 60, y0); ctx.lineTo(W + 60, H); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, y0 - 300, 0, H, [shadeHex(c, 0.2), c, shadeHex(c, -0.35)]); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.85 - i * 0.15})`; for (const [x, y] of peaks) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 44, y + 60); ctx.lineTo(x - 14, y + 48); ctx.lineTo(x, y + 66); ctx.lineTo(x + 18, y + 46); ctx.lineTo(x + 44, y + 60); ctx.closePath(); ctx.fill(); } });
}
function skyLantern(ctx, x, y, s, t, c) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t + x) * 0.06); ctx.scale(s, s);
  glow(ctx, 0, 10, 120, '#ffc46b', 0.55);
  ctx.fillStyle = lg(ctx, -40, -60, 40, 60, ['#fff1c8', c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.moveTo(-34, -56); ctx.lineTo(34, -56); ctx.lineTo(42, 50); ctx.lineTo(-42, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(0, 52, 20, 7, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function confettiCannon(ctx, x, y, ang, age, seed) { // disparo de confeti desde un punto
  if (age < 0 || age > 2.2) return; const r = rng(seed);
  for (let i = 0; i < 46; i++) { const a = ang + (r() - 0.5) * 0.7, v = 900 + r() * 700, px = x + Math.cos(a) * v * age * Math.exp(-age * 0.9), py = y + Math.sin(a) * v * age * Math.exp(-age * 0.9) + 260 * age * age;
    ctx.save(); ctx.translate(px, py); ctx.rotate(age * 8 + i); ctx.globalAlpha = 1 - clamp((age - 1.4) / 0.8); ctx.fillStyle = CONF[i % CONF.length]; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); }
  ctx.globalAlpha = 1;
}
function cannonsOnBeats(ctx, t, every, seed) {
  const b = beatN(t); for (let k = 0; k < 2; k++) { const bi = Math.floor(b / every) * every - k * every; if (bi < 0) continue; const age = t - RITMO.golpes[bi];
    confettiCannon(ctx, 0, H, -1.05, age, bi * 7 + seed); confettiCannon(ctx, W, H, -Math.PI + 1.05, age, bi * 11 + seed); }
}

// ============================================================================
// MOTOR DE LETRA CENTRADA (karaoke clásico): anterior arriba (tenue, ya coloreada), actual al centro
// (se rellena palabra por palabra), siguiente abajo. Las líneas se agrupan en "bloques" separados por pausas.
// o: { cy, dy, maxW, etiquetas (false = sin la etiqueta SOLISTA/CORO/VOZ), wrap (partir en 2 renglones: verticales) }
// ============================================================================
const K_STY = {
  solista: { size: 112, font: 'Lilita', base: '#ffffff', hi: () => PAL.gold, chip: 'SOLISTA', chipC: PAL.mint },
  coro: { size: 124, font: 'Lilita', base: '#ffffff', hi: (ctx, w) => lg(ctx, -w / 2, 0, w / 2, 0, [PAL.pink, PAL.gold, PAL.mint]), chip: 'CORO', chipC: PAL.pink },
  hablado: { size: 96, font: 'Fredoka', base: 'rgba(255,255,255,0.28)', hi: () => '#fff1b8', chip: 'VOZ', chipC: PAL.gold },
};
function kPrep(L, gap = 3) {
  let blk = 0;
  L.forEach((l, i) => { const p = L[i - 1], n = L[i + 1]; l.gapPrev = p ? l.a - p.b : 99; l.gapNext = n ? n.a - l.b : 99;
    if (i && l.gapPrev > gap) blk++; l.blk = blk; l.idx = i;
    l.inA = l.gapPrev > gap ? l.a - 2.4 : Math.max(l.a - 0.12, p.a + 0.2); });
  const B = []; L.forEach(l => (B[l.blk] = B[l.blk] || []).push(l));
  B.forEach(ls => { ls.a = ls[0].inA; ls.b = ls[ls.length - 1].b + 1.2; });
  return B;
}
function kLayout(ctx, l, maxW, wrap = false) {
  // Mide la línea; si no cabe, la reduce. Con wrap (videos verticales) la parte en dos renglones equilibrados.
  const st = K_STY[l.voz]; let s = st.size; ctx.font = `${s}px ${st.font}`;
  const ws0 = l.words.map(w => ctx.measureText(w[0]).width), sp0 = s * 0.3, n = ws0.length;
  const rowW = (a, b) => ws0.slice(a, b).reduce((x, y) => x + y, 0) + sp0 * (b - a - 1);
  let rows = [[0, n]];
  if (wrap && n > 1 && rowW(0, n) > maxW) { let best = 1, bw = 1e9; for (let k = 1; k < n; k++) { const m = Math.max(rowW(0, k), rowW(k, n)); if (m < bw) { bw = m; best = k; } } rows = [[0, best], [best, n]]; }
  const widest = Math.max(...rows.map(([a, b]) => rowW(a, b))), k = Math.min(1, maxW / widest);
  s *= k; const ws = ws0.map(w => w * k), sp = sp0 * k, lh = s * 1.08;
  const xs = [], ys = [];
  rows.forEach(([a, b], r) => { let x = -rowW(a, b) * k / 2; for (let i = a; i < b; i++) { xs[i] = x + ws[i] / 2; ys[i] = (r - (rows.length - 1) / 2) * lh; x += ws[i] + sp; } });
  return { s, ws, xs, ys, tot: widest * k, rows: rows.length, st };
}
function kLine(ctx, t, l, cx, cy, sc, alpha, maxW, cur, wrap = false) {
  const lay = kLayout(ctx, l, maxW, wrap), st = lay.st, s = lay.s;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha = alpha;
  const hi = st.hi(ctx, lay.tot);
  l.words.forEach(([str, a, b], i) => {
    const x = lay.xs[i], ww = lay.ws[i], f = clamp((t - a) / Math.max(0.12, b - a)), born = t - a;
    const k = cur && born >= 0 && born < 0.28 ? Math.sin(born / 0.28 * Math.PI) : 0;
    ctx.save(); ctx.translate(x, lay.ys[i] - 12 * k); ctx.scale(1 + 0.14 * k, 1 + 0.14 * k);
    if (l.voz === 'hablado') {
      text(ctx, str, 0, 0, { size: s, font: st.font, fill: st.base, lw: s * 0.12 });
      const e = ease.out(clamp(born / 0.35)); if (e > 0) { ctx.globalAlpha = alpha * e; ctx.translate(0, (1 - e) * 16); text(ctx, str, 0, 0, { size: s, font: st.font, fill: hi, lw: s * 0.12 }); }
    } else {
      text(ctx, str, 0, 0, { size: s, font: st.font, fill: st.base, lw: s * 0.15 });
      if (f > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-ww / 2 - s * 0.2, -s, (ww + s * 0.3) * f + s * 0.12, s * 2); ctx.clip(); text(ctx, str, 0, 0, { size: s, font: st.font, fill: hi, lw: s * 0.15, shadow: false }); ctx.restore(); }
    }
    ctx.restore();
  });
  ctx.restore(); return lay;
}
function karaokeCentro(ctx, t, L, B, o = {}) {
  const CY = o.cy ?? 520, DY = o.dy ?? 150, maxW = o.maxW ?? 1700;
  const blk = B.find(b => t >= b.a - 0.2 && t < b.b + 0.45); if (!blk) return;
  const app = ease.out(clamp((t - blk.a) / 0.4)), dis = ease.in(clamp((t - blk.b) / 0.45)), vis = app * (1 - dis);
  // velo oscuro suave detrás de la letra (legible sobre cualquier fondo)
  ctx.save(); ctx.globalAlpha = vis; ctx.translate(W / 2, CY); ctx.scale(1, o.wrap ? 0.6 : 0.34);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1050); g.addColorStop(0, 'rgba(14,6,40,0.55)'); g.addColorStop(0.6, 'rgba(14,6,40,0.32)'); g.addColorStop(1, 'rgba(14,6,40,0)');
  ctx.fillStyle = g; ctx.fillRect(-1100, -1100, 2200, 2200); ctx.restore();
  let ci = 0; blk.forEach((l, j) => { if (t >= l.inA) ci = j; });
  const cl = blk[ci], tr = ci > 0 ? ease.out(prog(t, cl.inA, cl.inA + 0.32)) : 1, sPos = ci - 1 + tr;
  const beat = 1 + (cl.voz === 'hablado' ? 0 : 0.018 * pulse(t, 6));
  let curLay = null;
  blk.forEach((l, j) => {
    const off = j - sPos, ao = Math.abs(off); if (ao > 1.6) return;
    const sc = lerp(1, 0.58, Math.min(1, ao)) * (j === ci ? beat : 1), al = (ao <= 1 ? lerp(1, 0.5, ao) : 0.5 * (1.6 - ao) / 0.6) * vis;
    const pop = j === 0 && ci === 0 ? 0.7 + 0.3 * ease.back(clamp((t - blk.a) / 0.5)) : 1;
    const lay = kLine(ctx, t, l, W / 2, CY + off * DY - 40 * dis, sc * pop, al, maxW, j === ci, o.wrap);
    if (j === ci) curLay = lay;
  });
  if (!curLay) return;
  // etiqueta de quién canta + cuenta regresiva antes de un bloque
  const x0 = W / 2 - curLay.tot / 2 * Math.min(1, beat), st = K_STY[cl.voz];
  const ca = vis * (ci > 0 ? 1 : 1) * clamp((t - cl.inA) / 0.3 + (ci > 0 ? 1 : 0));
  const cyT = CY - 98 - (curLay.rows - 1) * curLay.s * 0.54; // encima del primer renglón
  const cw = o.etiquetas === false ? -34 : pill(ctx, x0, cyT, st.chip, st.chipC, ca, 28); // o.etiquetas:false oculta SOLISTA/CORO
  if (ci === 0 && t < cl.a) {
    const nd = Math.min(3, Math.ceil((cl.a - t) / (PER * 1.5)));
    for (let i = 0; i < 3; i++) { const on = i < nd; ctx.save(); ctx.translate(x0 + cw + 34 + i * 44, cyT); const s = on ? 1 + 0.25 * pulse(t, 8) : 0.5; ctx.scale(s, s);
      ctx.globalAlpha = vis * (on ? 1 : 0.25); ctx.fillStyle = [PAL.coral, PAL.gold, PAL.mint][i]; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill(); ctx.restore(); }
  }
}
function pill(ctx, x, y, str, c, a = 1, size = 30) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = `${size}px Lilita`; const w = ctx.measureText(str).width + size * 1.2;
  ctx.fillStyle = 'rgba(18,10,45,0.75)'; rrect(ctx, x, y - size * 0.75, w, size * 1.5, size * 0.75); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + size * 0.62, y, size * 0.22, 0, TAU); ctx.fill();
  text(ctx, str, x + size * 0.95, y + 1, { size, fill: c, lw: 0, shadow: false, align: 'left' });
  ctx.restore(); return w;
}

function planetHorizon(ctx, t, cy, R) { // horizonte de un planeta visto de lado: océano, continentes que giran, nubes y atmósfera
  glow(ctx, W / 2, cy - R, 900, '#9ff0ff', 0.5);
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = lg(ctx, 0, cy - R, 0, cy - R + 500, ['#3fa9f5', '#1f6fd1', '#123f8f']); ctx.fillRect(0, cy - R, W, R * 2);
  const r = rng(909), off = t * 40;
  for (let i = 0; i < 9; i++) { const bx = ((r() * 3000 + off) % 3000) - 540, by = cy - R + 90 + r() * 260, s = 0.6 + r() * 0.9;
    ctx.save(); ctx.translate(bx, by); ctx.scale(s, s * 0.45);
    ctx.fillStyle = lg(ctx, -200, -120, 200, 120, ['#9be36d', '#4fb84f', '#2f8a43']); ctx.beginPath();
    for (let k = 0; k < 12; k++) { const an = k * TAU / 12, rr = 160 + 60 * Math.sin(k * 2.3 + i); ctx.lineTo(Math.cos(an) * rr * 1.4, Math.sin(an) * rr); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(240,220,150,0.5)'; ctx.beginPath(); ctx.ellipse(40, 20, 60, 40, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 7; i++) { const bx = ((r() * 3000 + off * 1.6) % 3000) - 540, by = cy - R + 60 + r() * 300; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(bx, by, 160 + r() * 120, 18, 0, 0, TAU); ctx.fill(); }
  // sombra hacia abajo-derecha (volumen) y brillo del borde
  const sh = ctx.createRadialGradient(W / 2 - R * 0.3, cy - R * 0.6, R * 0.3, W / 2, cy, R); sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(0.7, 'rgba(0,0,40,0)'); sh.addColorStop(1, 'rgba(0,0,40,0.45)'); ctx.fillStyle = sh; ctx.fillRect(0, cy - R, W, R * 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(170,240,255,0.8)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(W / 2, cy, R + 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.strokeStyle = 'rgba(170,240,255,0.25)'; ctx.lineWidth = 50; ctx.beginPath(); ctx.arc(W / 2, cy, R + 30, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
}

// ============================================================================
// ELEMENTOS NUEVOS (Alzad puertas eternas, Salmo 24)
// ============================================================================
function speaker(ctx, x, y, s, k, c = '#3a2b6b') { // bocina que retumba con el bombo (k 0..1)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); softShadow(ctx, 0, 8, 130, 18, 0.3);
  ctx.fillStyle = lg(ctx, -110, -320, 110, 0, [shadeHex(c, 0.3), c, shadeHex(c, -0.35)]); rrect(ctx, -110, -320, 220, 320, 24); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; rrect(ctx, -100, -310, 30, 300, 14); ctx.fill();
  for (const [cy, r] of [[-230, 48], [-95, 78]]) { const rr = r * (1 + 0.1 * k);
    ctx.fillStyle = '#16102e'; ctx.beginPath(); ctx.arc(0, cy, r + 12, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -rr, cy - rr, rr, cy + rr, ['#8a86b8', '#4a4580', '#24204a']); ctx.beginPath(); ctx.arc(0, cy, rr, 0, TAU); ctx.fill();
    ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, cy, rr * 0.28, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function soundRings(ctx, t, x, y, n = 6, a = 0.5) { // ondas de sonido que salen del centro al compás
  for (let i = 0; i < n; i++) { const ph = ((t / PER) + i / n) % 1, r = 120 + ph * 1100; ctx.strokeStyle = CONF[i % CONF.length]; ctx.globalAlpha = a * (1 - ph); ctx.lineWidth = 14 * (1 - ph) + 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function castleTower(ctx, x, base, w, h, c, t, flagC) { // torre de castillo con almenas, ventanas iluminadas y bandera
  ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [shadeHex(c, 0.3), c, shadeHex(c, -0.3)]); ctx.fillRect(x - w / 2, base - h, w, h + 40);
  for (let k = 0; k < 4; k++) ctx.fillRect(x - w / 2 - 8 + k * (w + 16) / 4, base - h - 34, (w + 16) / 8, 36);
  ctx.fillRect(x - w / 2 - 8, base - h - 6, w + 16, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + w * 0.22, base - h, w * 0.28, h + 40);
  for (let k = 0; k < 3; k++) { const wy = base - h + 70 + k * 120; if (wy > base - 40) break; ctx.fillStyle = `rgba(255,214,110,${0.75 + 0.25 * Math.sin(t * 2 + k + x)})`; rrect(ctx, x - 16, wy, 32, 52, 16); ctx.fill(); glow(ctx, x, wy + 26, 60, '#ffd166', 0.25); }
  ctx.fillStyle = '#5b3a1e'; ctx.fillRect(x - 3, base - h - 150, 6, 120);
  ctx.beginPath(); ctx.moveTo(x + 3, base - h - 148); for (let q = 0; q <= 6; q++) ctx.lineTo(x + 3 + q * 16, base - h - 148 + Math.sin(t * 5 + q * 0.8 + x) * 5 * q / 6);
  for (let q = 6; q >= 0; q--) ctx.lineTo(x + 3 + q * 16, base - h - 98 + Math.sin(t * 5 + q * 0.8 + x) * 6 * q / 6); ctx.closePath();
  ctx.fillStyle = lg(ctx, x, base - h - 150, x + 100, base - h - 100, [shadeHex(flagC, 0.3), flagC, shadeHex(flagC, -0.25)]); ctx.fill();
}
function butterfly(ctx, x, y, s, t, c, i) {
  const f = Math.abs(Math.sin(t * 10 + i * 2)); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.3); ctx.scale(s, s);
  for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd * (0.25 + 0.75 * f), 1);
    ctx.fillStyle = lg(ctx, 0, -40, 50, 40, [shadeHex(c, 0.45), c, shadeHex(c, -0.2)]); ctx.beginPath(); ctx.ellipse(28, -16, 30, 24, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(22, 18, 20, 16, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(30, -18, 7, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#2b1a3a'; rrect(ctx, -4, -26, 8, 52, 4); ctx.fill(); ctx.restore();
}
function bigFlower(ctx, x, y, s, c, t, i) { // flor gigante del jardín (tallo, hojas, pétalos con luz)
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.2 + i) * 0.05); ctx.scale(s, s);
  ctx.strokeStyle = lg(ctx, 0, 0, 0, -400, ['#1f7a44', '#3cbf6e']); ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -200, 0, -400); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, -180, sd * 120, -120, ['#5fd17a', '#2f9e5b']); ctx.beginPath(); ctx.ellipse(sd * 60, -170 + sd * 30, 70, 24, sd * -0.5, 0, TAU); ctx.fill(); }
  ctx.translate(0, -400); ctx.rotate(t * 0.3 + i);
  for (let k = 0; k < 8; k++) { ctx.rotate(TAU / 8); ctx.fillStyle = lg(ctx, 0, -110, 0, 0, [shadeHex(c, 0.45), c, shadeHex(c, -0.15)]); ctx.beginPath(); ctx.ellipse(0, -62, 34, 62, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = lg(ctx, -30, -30, 30, 30, ['#fff1a8', PAL.gold, '#c98a0e']); ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(120,60,0,0.35)'; for (let k = 0; k < 10; k++) { const an = k * 2.4; ctx.beginPath(); ctx.arc(Math.cos(an) * 16 * (k % 3) / 2, Math.sin(an) * 16 * (k % 3) / 2, 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function synthGrid(ctx, t, horizon, c = '#ff5fa2') { // piso retro de líneas de neón que avanza al ritmo
  ctx.fillStyle = lg(ctx, 0, horizon, 0, H, ['#2a0b52', '#120626']); ctx.fillRect(0, horizon, W, H - horizon);
  ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.shadowColor = c; ctx.shadowBlur = 14;
  for (let i = -16; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 30, horizon); ctx.lineTo(W / 2 + i * 260, H + 40); ctx.stroke(); }
  const off = (t / PER) % 1; for (let j = 0; j < 12; j++) { const z = (j + off) / 12, y = horizon + (H - horizon) * z * z; ctx.globalAlpha = z; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function retroSun(ctx, x, y, r) {
  glow(ctx, x, y, r * 2.2, '#ff7ab8', 0.5);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = lg(ctx, 0, y - r, 0, y + r, ['#fff27a', '#ff9f43', '#ff3d7f']); ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.fillStyle = '#2a0b52'; for (let k = 0; k < 6; k++) { const yy = y + r * (0.1 + k * 0.16), hh = 4 + k * 3; ctx.fillRect(x - r, yy, 2 * r, hh); } ctx.restore();
}
function ledFloor(ctx, t, horizon) { // pista de baile de cuadros de luz en perspectiva
  const rows = 9, cols = 14, b = beatN(t);
  for (let j = 0; j < rows; j++) { const z0 = j / rows, z1 = (j + 1) / rows, y0 = horizon + (H - horizon) * z0 * z0, y1 = horizon + (H - horizon) * z1 * z1;
    for (let i = -cols; i < cols; i++) { const xa = (q, z) => W / 2 + q * 200 * (0.15 + z * z * 1.6);
      const on = ((i * 7 + j * 3 + b) % 5 === 0) || ((i + j + b) % 4 === 0); const c = CONF[Math.abs(i * 3 + j + b) % CONF.length];
      ctx.fillStyle = on ? c : '#1d1240'; ctx.globalAlpha = on ? 0.55 + 0.45 * pulse(t, 4) : 1;
      ctx.beginPath(); ctx.moveTo(xa(i, z0) + 2, y0 + 1); ctx.lineTo(xa(i + 1, z0) - 2, y0 + 1); ctx.lineTo(xa(i + 1, z1) - 2, y1 - 1); ctx.lineTo(xa(i, z1) + 2, y1 - 1); ctx.closePath(); ctx.fill(); } }
  ctx.globalAlpha = 1;
}
function laser(ctx, x, y, ang, c, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${toRGB(c)},${a})`; ctx.lineWidth = 6; ctx.shadowColor = c; ctx.shadowBlur = 18; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * 2600, y + Math.sin(ang) * 2600); ctx.stroke(); ctx.restore(); }
function waterfall(ctx, x, top, bot, w, t) {
  ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, ['#bff0ff', '#5ec8ff', '#2a8fd8']); ctx.fillRect(x - w / 2, top, w, bot - top);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const xx = x - w / 2 + 10 + k * (w - 20) / 5, o = (t * 400 + k * 90) % 160; for (let y = top - 160 + o; y < bot; y += 160) { ctx.beginPath(); ctx.moveTo(xx, Math.max(top, y)); ctx.lineTo(xx, Math.min(bot, y + 70)); ctx.stroke(); } }
  for (let k = 0; k < 8; k++) { const a = (t * 1.5 + k / 8) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - a)})`; ctx.beginPath(); ctx.arc(x + (k - 3.5) * w / 6, bot - a * 50, 20 + a * 30, 0, TAU); ctx.fill(); }
}
function pineTree(ctx, x, y, s, c = '#2f9e5b') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-10, -40, 20, 40);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = lg(ctx, -80, 0, 80, 0, [shadeHex(c, 0.25), c, shadeHex(c, -0.3)]); ctx.beginPath(); ctx.moveTo(0, -230 + k * 60); ctx.lineTo(90 - k * 10, -40 - (2 - k) * 50 + 20); ctx.lineTo(-90 + k * 10, -40 - (2 - k) * 50 + 20); ctx.closePath(); ctx.fill(); } ctx.restore(); }
function dove(ctx, x, y, s, t, i) { // paloma blanca
  const f = Math.sin(t * 8 + i * 2); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = lg(ctx, -50, -20, 50, 20, ['#ffffff', '#dfe6ff']); ctx.beginPath(); ctx.ellipse(0, 0, 46, 18, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(42, -10, 14, 0, TAU); ctx.fill();
  ctx.fillStyle = PAL.orange; ctx.beginPath(); ctx.moveTo(54, -10); ctx.lineTo(66, -6); ctx.lineTo(54, -4); ctx.fill();
  ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(-20, -70 * f, 30, -60 * f); ctx.quadraticCurveTo(20, -20 * f, 14, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-74, -14); ctx.lineTo(-74, 14); ctx.closePath(); ctx.fill(); ctx.restore();
}
