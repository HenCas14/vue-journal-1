#!/usr/bin/env python3
"""Prepara los datos de un video karaoke a partir de la letra, la alineación forzada y el análisis de ritmo.

Uso: python3 letra-karaoke.py letra.txt alineacion.json ritmo.json salida.datos.js
letra.txt: una línea por verso; encabezados "[seccion | voz]" (voz: solista, coro, hablado); '#' = comentario.
Genera: const LETRA = [{sec, voz, text, a, b, words:[[palabra, inicio, fin], ...]}, ...]; const RITMO = {...};
"""
import json, sys
letra, alin, ritmo, out = sys.argv[1:5]
words = [w for w in json.load(open(alin))['words'] if w['text'].strip()]
sec = voz = None; lines = []; k = 0
for raw in open(letra, encoding='utf-8'):
    l = raw.strip()
    if not l or l.startswith('#'): continue
    if l.startswith('['):
        sec, voz = [x.strip() for x in l.strip('[]').split('|')]; continue
    toks = l.split(); ws = words[k:k + len(toks)]; k += len(toks)
    wl = []
    for i, (tok, w) in enumerate(zip(toks, ws)):
        a, b = w['start'], w['end']
        # la alineación suele "estirar" la primera palabra sobre la pausa anterior: se recorta
        if i == 0 and b - a > 0.8: a = b - 0.8
        wl.append([tok, round(a, 2), round(max(b, a + 0.08), 2)])
    lines.append({'sec': sec, 'voz': voz, 'text': l, 'a': wl[0][1], 'b': wl[-1][2], 'words': wl})
assert k == len(words), f'{k} palabras en la letra vs {len(words)} alineadas'
r = json.load(open(ritmo))
with open(out, 'w', encoding='utf-8') as f:
    f.write('const LETRA = ' + json.dumps(lines, ensure_ascii=False) + ';\n')
    f.write('const RITMO = ' + json.dumps(r, separators=(',', ':')) + ';\n')
print(len(lines), 'líneas →', out)
