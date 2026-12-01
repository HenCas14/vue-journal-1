#!/usr/bin/env python3
"""Analiza el ritmo de una canción para animar al compás.

Uso: python3 ritmo.py cancion.mp3 salida.json [fps]
Guarda: tempo (bpm), golpes (tiempos de cada pulso), y por cuadro: energía total, graves (bombo) y agudos (0-99).
"""
import json, subprocess, sys
import numpy as np

src, out = sys.argv[1], sys.argv[2]; fps = int(sys.argv[3]) if len(sys.argv) > 3 else 30
SR = 22050
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
hop = 256; win = 1024
n = 1 + (len(x) - win) // hop
idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
S = np.abs(np.fft.rfft(x[idx] * np.hanning(win), axis=1))
f = np.fft.rfftfreq(win, 1 / SR)
low = S[:, (f > 30) & (f < 160)].sum(1); high = S[:, f > 4000].sum(1); tot = S.sum(1)
flux = np.maximum(0, np.diff(np.log1p(S), axis=0)).sum(1); flux = np.r_[0, flux]
flux -= np.convolve(flux, np.ones(32) / 32, 'same'); flux = np.maximum(flux, 0)
hr = SR / hop
# tempo por autocorrelación del flujo (80–180 bpm)
ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
lags = np.arange(len(ac)); bpm_l = 60 * hr / np.maximum(lags, 1)
ok = (bpm_l > 80) & (bpm_l < 180)
lag = lags[ok][np.argmax(ac[ok])]
# refina con interpolación
bpm = 60 * hr / lag
period = lag
# fase: la que maximiza la suma del flujo en la rejilla
best = max(range(int(period)), key=lambda p: flux[p::int(round(period))].sum() if True else 0)
beats = []; t = best
while t < len(flux): beats.append(t / hr); t += period
# ajuste fino de cada golpe al pico cercano (±40 ms)
fb = []
for b in beats:
    i = int(b * hr); r = int(0.04 * hr)
    a, c = max(0, i - r), min(len(flux), i + r + 1)
    fb.append(round((a + int(np.argmax(flux[a:c]))) / hr, 3))
def perframe(v):
    tt = np.arange(int(len(x) / SR * fps)) / fps
    vv = np.interp(tt, np.arange(len(v)) / hr, v)
    k = max(1, int(hr / fps)); vv = np.convolve(vv, np.ones(2) / 2, 'same')
    lo, hi = np.percentile(vv, 3), np.percentile(vv, 99.5)
    return [int(z) for z in np.clip((vv - lo) / (hi - lo) * 99, 0, 99)]
json.dump({'bpm': round(bpm, 2), 'fps': fps, 'duracion': round(len(x) / SR, 2), 'golpes': fb,
           'energia': perframe(tot), 'graves': perframe(low), 'agudos': perframe(high)}, open(out, 'w'))
print('bpm', round(bpm, 2), 'golpes', len(fb))
