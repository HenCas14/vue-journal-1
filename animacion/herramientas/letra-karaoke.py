#!/usr/bin/env python3
"""Prepara los datos de un video karaoke a partir de la letra, la alineación forzada y el análisis de ritmo.

Uso: python3 letra-karaoke.py letra.txt alineacion.json ritmo.json salida.datos.js [--voz voz.wav]
letra.txt: una línea por verso; encabezados "[seccion | voz]" (voz: solista, coro, hablado); '#' = comentario.
--voz: pista de voz aislada (separar-voz.py). Con ella, el inicio de cada palabra se ajusta al ataque real
       de la voz: la alineación forzada tiende a arrancar las palabras durante la pausa anterior (adelantadas).
Genera: const LETRA = [{sec, voz, text, a, b, words:[[palabra, inicio, fin], ...]}, ...]; const RITMO = {...};
"""
import json, subprocess, sys
import numpy as np

args = sys.argv[1:]; voz = None
if '--voz' in args: i = args.index('--voz'); voz = args[i + 1]; del args[i:i + 2]
letra, alin, ritmo, out = args[:4]
words = [w for w in json.load(open(alin))['words'] if w['text'].strip()]

def onsets(path):
    """Fuerza de ataque de la voz cada 10 ms (flujo espectral 150–5000 Hz menos su media local)."""
    SR, hop, win = 16000, 160, 1024
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    n = 1 + (len(x) - win) // hop; od = np.zeros(n)
    f = np.fft.rfftfreq(win, 1 / SR); band = (f > 150) & (f < 5000); prev = None
    for k0 in range(0, n, 4000):  # por bloques para no gastar memoria
        k1 = min(n, k0 + 4000); idx = np.arange(win)[None, :] + hop * np.arange(k0, k1)[:, None]
        Lg = np.log1p(np.abs(np.fft.rfft(x[idx] * np.hanning(win), axis=1))[:, band] * 50)
        full = Lg if prev is None else np.vstack([prev, Lg])
        d = np.maximum(0, np.diff(full, axis=0)).sum(1)
        od[k0 + (0 if prev is None else 0) + (1 if prev is None else 0):k1] = d; prev = Lg[-1:]
    od = np.convolve(od, np.hanning(5) / np.hanning(5).sum(), 'same')
    return np.maximum(0, od - np.convolve(od, np.ones(100) / 100, 'same'))

wl_all = [[w['text'], w['start'], w['end']] for w in words]
# 1) la primera palabra de una línea no puede durar más de 0.9 s (se "comió" la pausa)
starts_line = set(); k = 0; raw_lines = []
sec = vz = None
for raw in open(letra, encoding='utf-8'):
    l = raw.strip()
    if not l or l.startswith('#'): continue
    if l.startswith('['): sec, vz = [x.strip() for x in l.strip('[]').split('|')]; continue
    raw_lines.append((sec, vz, l, k)); starts_line.add(k); k += len(l.split())
assert k == len(words), f'{k} palabras en la letra vs {len(words)} alineadas'
for i in starts_line:
    if wl_all[i][2] - wl_all[i][1] > 0.9: wl_all[i][1] = wl_all[i][2] - 0.9
# 2) ajuste al ataque real de la voz
moved = []
if voz:
    od = onsets(voz); thr = np.percentile(od, 80)
    for i, w in enumerate(wl_all):
        s, e = w[1], w[2]
        a = int(max(0, s - 0.12) * 100); b = int(min(e - 0.08, s + (0.7 if i in starts_line else 0.35)) * 100)
        if b <= a + 1: continue
        seg = od[a:b]; m = seg.max()
        if m < thr: continue
        pk = [j for j in range(1, len(seg) - 1) if seg[j] >= seg[j - 1] and seg[j] >= seg[j + 1] and seg[j] >= 0.6 * m]
        if not pk: continue
        ns = (a + pk[0]) / 100 - 0.02  # el ataque empieza un poco antes del pico
        if i and ns < wl_all[i - 1][1] + 0.08: continue
        if ns - s > 0.04: moved.append(ns - s); w[1] = round(ns, 2)  # solo se atrasa: nunca adelantar la letra
        if i and wl_all[i - 1][2] > w[1]: wl_all[i - 1][2] = w[1]
    mv = np.array(moved) if moved else np.zeros(1)
    print(f'ajuste a la voz: {len(moved)} palabras movidas, mediana {np.median(mv):+.2f}s, máx {mv.max():+.2f}s')
lines = []
for sec, vz, l, k0 in raw_lines:
    toks = l.split(); wl = []
    for tok, w in zip(toks, wl_all[k0:k0 + len(toks)]):
        wl.append([tok, round(w[1], 2), round(max(w[2], w[1] + 0.08), 2)])
    lines.append({'sec': sec, 'voz': vz, 'text': l, 'a': wl[0][1], 'b': wl[-1][2], 'words': wl})
r = json.load(open(ritmo))
with open(out, 'w', encoding='utf-8') as f:
    f.write('const LETRA = ' + json.dumps(lines, ensure_ascii=False) + ';\n')
    f.write('const RITMO = ' + json.dumps(r, separators=(',', ':')) + ';\n')
print(len(lines), 'líneas →', out)
