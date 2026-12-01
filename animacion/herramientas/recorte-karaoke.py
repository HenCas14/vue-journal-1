#!/usr/bin/env python3
"""Recorta los datos de un karaoke (LETRA + RITMO) a un tramo de la canción, p. ej. para un Short.

Uso: python3 recorte-karaoke.py entrada.datos.js salida.datos.js SECCIONES [antes] [despues]
SECCIONES: nombres separados por coma (p. ej. coro1). El tramo va desde `antes` s (por defecto 4 golpes)
antes de la primera línea hasta `despues` s (2.0) tras la última. Los tiempos quedan relativos al recorte.
Imprime "inicio duración" para cortar el audio con ffmpeg.
"""
import json, re, sys
src, out, secs = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
t = open(src, encoding='utf-8').read()
L = json.loads(re.search(r'const LETRA = (.*?);\n', t).group(1)); R = json.loads(re.search(r'const RITMO = (.*?);\n', t).group(1))
sel = [l for l in L if l['sec'] in secs]
per = 60 / R['bpm']; antes = float(sys.argv[4]) if len(sys.argv) > 4 else 4 * per; despues = float(sys.argv[5]) if len(sys.argv) > 5 else 2.0
t0 = sel[0]['a'] - antes
g = [x for x in R['golpes'] if x <= t0]; t0 = g[-1] if g else t0  # arrancar en un golpe
t1 = sel[-1]['b'] + despues; dur = round(t1 - t0, 2); fps = R['fps']
sh = lambda x: round(x - t0, 2)
for l in sel:
    l['a'], l['b'] = sh(l['a']), sh(l['b']); l['words'] = [[w, sh(a), sh(b)] for w, a, b in l['words']]
f0, f1 = int(t0 * fps), int(t1 * fps)
R2 = dict(R, duracion=dur, golpes=[sh(x) for x in R['golpes'] if t0 <= x <= t1], energia=R['energia'][f0:f1], graves=R['graves'][f0:f1], agudos=R['agudos'][f0:f1])
with open(out, 'w', encoding='utf-8') as f:
    f.write('const LETRA = ' + json.dumps(sel, ensure_ascii=False) + ';\n')
    f.write('const RITMO = ' + json.dumps(R2, separators=(',', ':')) + ';\n')
print(round(t0, 3), dur)
