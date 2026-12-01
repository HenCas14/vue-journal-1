# Alzad puertas eternas — video karaoke (letra al centro)

**Archivo:** `renders/007-alzad-karaoke.mp4` (1920×1080, 30 fps, 4:48). Audio: la canción original, sin cambios.

## Títulos (elige uno)
1. Alzad puertas eternas — ¡El Rey de gloria ha llegado! (Karaoke con letra)
2. ¡Alzad, alzad, puertas eternas! | Canción de alabanza del Salmo 24 (Letra animada)
3. Alzad puertas eternas — Karaoke cristiano alegre

## Descripción
¡Canta con nosotros! «Alzad puertas eternas» es una canción de alabanza inspirada en el Salmo 24: «Alzad, oh puertas, vuestras cabezas… y entrará el Rey de gloria». Sigue la letra palabra por palabra y celebra al Rey victorioso. 🎺👑

Capítulos:
0:00 Intro — ¡Que se levanten las puertas!
0:26 Entra la banda
0:45 Verso 1
1:14 Pre-coro
1:29 Coro — ¡Alzad, alzad, puertas eternas!
1:58 Instrumental de trompetas
2:12 Verso 2
2:41 Pre-coro
2:56 Coro
3:24 Solo instrumental
3:52 Coro final
4:23 ¡Jesucristo es el Rey!
4:31 Final

Letra:

¡Que se levanten las puertas!
¡Que se abran las entradas eternas!
¡El Rey de gloria viene entrando!
¿Quién es este Rey glorioso?
¡Es Jehová, poderoso y valiente!
¡El Señor invencible, vencedor en la batalla!

Se abren las puertas delante de Él,
tiembla la tierra al ver su poder.
Toda la creación proclama su nombre,
¡Cristo es el Rey, incomparable es!
Suya es la gloria, suyo el honor,
Él es el dueño de toda creación.
Que se levanten las voces del pueblo,
¡Hoy celebramos al gran vencedor!

¡Que se escuche en toda la tierra!
¡Que resuene nuestra adoración!
¡El Rey de gloria está en medio nuestro!
¡Exaltemos su nombre hoy!

¡Alzad, alzad, puertas eternas!
¡Recibamos al Rey victorioso!
¡Alzad, alzad, puertas eternas!
¡Jesucristo es el Rey!
¡Poderoso, fuerte y valiente!
¡Su victoria proclamamos!
¡Alzad, alzad, puertas eternas!
¡El Rey de gloria ha llegado!

No hay otro nombre como el suyo,
no hay otro Dios con tanto poder.
Él es la fuerza de los que esperan,
Él es por siempre nuestro Rey.
Su majestad llena los cielos,
su gloria resplandece en la tierra.
Toda nación cantará su grandeza,
¡Jesucristo reina por siempre!

¡Que se escuche en toda la tierra!
¡Que resuene nuestra adoración!
¡El Rey de gloria está en medio nuestro!
¡Exaltemos su nombre hoy!

¡Alzad, alzad, puertas eternas!
¡Recibamos al Rey victorioso!
¡Alzad, alzad, puertas eternas!
¡Jesucristo es el Rey!
¡Poderoso, fuerte y valiente!
¡Su victoria proclamamos!
¡Alzad, alzad, puertas eternas!
¡El Rey de gloria ha llegado!

¡Alzad, alzad, puertas eternas!
¡Recibamos al Rey victorioso!
¡Alzad, alzad, puertas eternas!
¡Jesucristo es el Rey!
¡Poderoso, fuerte y valiente!
¡Su victoria proclamamos!
¡Alzad, alzad, puertas eternas!
¡El Rey de gloria ha llegado!

¡Jesucristo es el Rey!
¡Jesucristo es el Rey!

Texto base: Salmo 24:7-10.

#Alabanza #Karaoke #AlzadPuertasEternas #Salmo24 #MúsicaCristiana

## Etiquetas
alabanza, karaoke cristiano, letra, salmo 24, alzad oh puertas, puertas eternas, rey de gloria, música cristiana, canto de alabanza

## Producción
- Voz aislada (`separar-voz.py`) → alineación ElevenLabs (`alineacion/voz.json`) → `letra-karaoke.py --voz` (65 palabras atrasadas al ataque real; nunca se adelanta).
- Ritmo: 139.7 BPM (`ritmo.json`).
- Render: `CANCION=audio/alzad.mp3 PARTES=4 animacion/render.sh 007-alzad-karaoke`

## Short — primer coro (`renders/short-alzad-coro.mp4`, 1080×1920, 0:31)
**Título:** ¡Alzad, alzad, puertas eternas! 👑 Canta el coro #Shorts
**Descripción:** Canta con nosotros el coro de «Alzad puertas eternas» (Salmo 24). Canción completa en el canal. #Alabanza #Karaoke #Shorts
- Datos: `python3 animacion/herramientas/recorte-karaoke.py animacion/escenas/007-alzad-karaoke.datos.js animacion/escenas/short-alzad-coro.datos.js coro1` → inicio 88.549 s, duración 30.85 s.
- Audio: `ffmpeg -ss 88.549 -t 30.85 -i audio/alzad.mp3 -af "afade=t=in:d=0.15,afade=t=out:st=29.45:d=1.4" -b:a 320k audio/alzad-short-coro.mp3`
- Render: `CANCION=audio/alzad-short-coro.mp3 PARTES=4 animacion/render.sh short-alzad-coro`
