# Júbilo — video karaoke (motion lyrics)

**Archivo:** `renders/005-jubilo-karaoke.mp4` (1920×1080, 30 fps, 4:19). Audio: la canción original, sin cambios.

## Títulos (elige uno)
1. Júbilo — ¡Alzad, oh puertas! (Karaoke con letra)
2. ¡Alzad, alzad, puertas eternas! | Júbilo (Letra animada)
3. Júbilo — Canción de alabanza del Salmo 24 (Karaoke)

## Descripción
¡Canta con nosotros! «Júbilo» es una canción de alabanza basada en el Salmo 24: «¡Alzad, oh puertas, vuestras cabezas, y entrará el Rey de gloria!». Sigue la letra palabra por palabra y celebra al Rey de gloria. 🎺👑

Capítulos:
0:00 Intro — ¡Alzad, oh puertas!
0:24 Fanfarria
0:47 Verso 1
1:17 Pre-coro
1:33 Coro — ¡Alzad, alzad, puertas eternas!
2:02 Instrumental
2:21 Verso 2
2:53 Puente — ¿Quién es el Rey de gloria?
3:17 Instrumental
3:37 Coro final

Letra:

¡Alzad, oh puertas, vuestras cabezas!
¡Y alzaos vosotras, puertas eternas!
¡Y entrará el Rey de gloria!
¿Quién es este Rey de gloria?
¡Jehová el fuerte y valiente!
¡Jehová el poderoso en batalla!

Se abren las puertas delante de Él,
tiembla la tierra al ver su poder.
Toda la creación proclama su nombre,
¡Cristo es el Rey, incomparable es!
Suya es la gloria, suyo el honor,
Él es el dueño de toda creación.
Hoy levantamos nuestra alabanza,
¡Al Rey de gloria damos honor!

Que se escuche nuestra voz,
que retumbe la canción.
¡El Rey de gloria está aquí!
¡Exaltemos al Señor!

¡Alzad, alzad, puertas eternas!
¡Que entre el Rey de gloria!
¡Alzad, alzad, puertas eternas!
¡Jesucristo es el Rey!
¡Poderoso, fuerte y valiente!
¡Su victoria proclamamos!
¡Alzad, alzad, puertas eternas!
¡Que entre el Rey de gloria!

Él es quien reina con autoridad,
suya es la fuerza y la majestad.
No hay enemigo que pueda vencer
al poderoso que reina por siempre.
Con alegría venimos ante Él,
con nuestras voces proclamamos su poder.
Toda rodilla se doblará,
¡Jesucristo por siempre reinará!

¿Quién es el Rey de gloria?
¡El Señor, fuerte y valiente!

¡Él es el Rey!

¿Quién es el poderoso?

¡Jehová de los ejércitos!
¡Jehová de los ejércitos!

¡Alzad, alzad, puertas eternas!
¡Que entre el Rey de gloria!
¡Alzad, alzad, puertas eternas!
¡Jesucristo es el Rey!
¡Alzad, alzad, puertas eternas!
¡Que entre el Rey de gloria!

¡Alzad, alzad, puertas eternas!
¡Que entre el Rey de gloria!
¡Que entre el Rey de gloria!

Texto base: Salmo 24:7-10.

#Alabanza #Karaoke #Júbilo #Salmo24 #MúsicaCristiana

## Etiquetas
alabanza, karaoke cristiano, letra, salmo 24, alzad oh puertas, rey de gloria, música cristiana, júbilo, canto de alabanza

## Nota de producción
- La letra de Suno marcaba un `[Chorus]` después del verso 2, pero en la canción **no se canta**: el verso 2 pasa directo al puente. El video sigue al audio.
- Tiempos por palabra: alineación forzada de ElevenLabs (`alineacion/cancion.json`); ritmo (132.5 BPM): `ritmo.json`.
- Regenerar datos: `python3 animacion/herramientas/letra-karaoke.py guiones/005-jubilo/letra.txt guiones/005-jubilo/alineacion/cancion.json guiones/005-jubilo/ritmo.json animacion/escenas/005-jubilo-karaoke.datos.js`
- Render: `CANCION=audio/jubilo.mp3 PARTES=4 animacion/render.sh 005-jubilo-karaoke`
