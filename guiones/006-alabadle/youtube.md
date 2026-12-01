# Alabadle — video karaoke (letra al centro)

**Archivo:** `renders/006-alabadle-karaoke.mp4` (1920×1080, 30 fps, 5:03). Audio: la canción original, sin cambios.

## Títulos (elige uno)
1. Alabadle — ¡Alabad a Dios en su santuario! (Karaoke con letra)
2. ¡Alabadle, alabadle! | Canción de alabanza del Salmo 150 (Letra animada)
3. Alabadle — Karaoke cristiano alegre (Salmo 150)

## Descripción
¡Canta con nosotros! «Alabadle» es una canción de alabanza inspirada en el Salmo 150: «¡Alabad a Dios en su santuario; alabadle en la magnificencia de su firmamento!». Sigue la letra palabra por palabra y alaba con trompetas, panderos, cuerdas y címbalos. 🎺🥁🎸

Capítulos:
0:00 Intro — ¡Alabad a Dios en su santuario!
0:19 Fanfarria
0:45 Verso 1
1:12 Pre-coro
1:28 Coro — ¡Alabadle, alabadle!
1:57 Instrumental
2:13 Verso 2
2:41 Pre-coro
2:56 Coro
3:26 Solo instrumental
3:58 Coro final
4:26 ¡Otra vez!
4:45 Final

Letra:

¡Alabad a Dios en su santuario!
¡Alabadle en la magnificencia de su firmamento!
¡Alabadle por sus proezas!
¡Alabadle conforme a la muchedumbre de su grandeza!

Que se escuche en todo lugar,
que toda lengua venga a cantar.
Él es digno de adoración,
grande y sublime es nuestro Señor.
Por sus obras le alabaré,
por su grandeza celebraré.
Toda la gloria sea para Él,
¡por los siglos Él es Rey!

¡Que se escuche nuestra voz!
¡Que se levante la adoración!
¡No hay nadie como nuestro Dios!
¡Él es digno de exaltación!

¡Alabadle, alabadle!
¡Con alegría y con poder!
¡Alabadle, alabadle!
¡Él es digno de honra y poder!
¡Todo el pueblo cante hoy!
¡Que resuene nuestra voz!
¡Alabadle, alabadle!
¡Gloria sea al Señor!

Él es quien reina con autoridad,
suya es la fuerza y la majestad.
No hay enemigo que pueda vencer,
¡al poderoso de Israel!
Con alegría venimos ante Él,
con nuestras voces proclamamos su poder.
Toda rodilla se doblará,
¡Jesucristo por siempre reinará!

¡Que se escuche nuestra voz!
¡Que se levante la adoración!
¡No hay nadie como nuestro Dios!
¡Él es digno de exaltación!

¡Alabadle, alabadle!
¡Con alegría y con poder!
¡Alabadle, alabadle!
¡Él es digno de honra y poder!
¡Todo el pueblo cante hoy!
¡Que resuene nuestra voz!
¡Alabadle, alabadle!
¡Gloria sea al Señor!

¡Alabadle, alabadle!
¡Con alegría y con poder!
¡Alabadle, alabadle!
¡Él es digno de honra y poder!
¡Todo el pueblo cante hoy!
¡Que resuene nuestra voz!
¡Alabadle, alabadle!
¡Gloria sea al Señor!

¡Alabadle, alabadle!
¡Con alegría y con poder!
¡Alabadle, alabadle!
¡Gloria sea al Señor!

Texto base: Salmo 150.

#Alabanza #Karaoke #Alabadle #Salmo150 #MúsicaCristiana

## Etiquetas
alabanza, karaoke cristiano, letra, salmo 150, alabadle, alabad a Dios en su santuario, música cristiana, canto de alabanza, alabanza alegre

## Nota de producción
- **Sincronía mejorada** respecto a Júbilo (allá la letra iba adelantada):
  1. Voz aislada con `animacion/herramientas/separar-voz.py` (MDX-Net Voc_FT) → `audio/alabadle-voz.wav`.
  2. Alineación forzada de ElevenLabs sobre la voz aislada (`alineacion/voz.json`).
  3. `letra-karaoke.py --voz`: la primera palabra de cada línea no puede "comerse" la pausa (máx. 0.9 s) y cada inicio
     se **atrasa** hasta el ataque real de la voz (nunca se adelanta). Primera palabra de línea: retraso típico 0.46 s → 0.02 s.
  4. La línea cambia 0.12 s antes (antes 0.3 s) y la anterior queda visible arriba mientras se sostiene la última palabra.
- Ritmo: 139.7 BPM (`ritmo.json`).
- Render: `CANCION=audio/alabadle.mp3 PARTES=4 animacion/render.sh 006-alabadle-karaoke`

## Short — primer coro (`renders/short-alabadle-coro.mp4`, 1080×1920, 0:31)
**Título:** ¡Alabadle, alabadle! 🎺 Canta el coro #Shorts
**Descripción:** Canta con nosotros el coro de «Alabadle» (Salmo 150). Canción completa en el canal. #Alabanza #Karaoke #Shorts
- Datos: `python3 animacion/herramientas/recorte-karaoke.py animacion/escenas/006-alabadle-karaoke.datos.js animacion/escenas/short-alabadle-coro.datos.js coro1` → imprime inicio (87.42 s) y duración (30.76 s).
- Audio: `ffmpeg -ss 87.423 -t 30.76 -i audio/alabadle.mp3 -af "afade=t=in:d=0.15,afade=t=out:st=29.36:d=1.4" -b:a 320k audio/alabadle-short-coro.mp3`
- Render: `CANCION=audio/alabadle-short-coro.mp3 PARTES=4 animacion/render.sh short-alabadle-coro`
