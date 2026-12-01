# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Parejas y amigos cercanos que juegan duelos 1 vs 1 de rosco en el celular (en el sillón compartiendo dispositivo o a distancia por sala Online) y buscan partidas ágiles, divertidas y con pique.
- **Secondary:** Jugadores individuales que abren el juego 2 a 5 minutos solos para jugar el Desafío del Día (y compartir su resultado por WhatsApp) o practicar en un rosco libre / relámpago.

## Product Purpose

Mambapalabra es un juego web del rosco de palabras en español rioplatense con conductor animado y voz grabada. Existe para ofrecer un duelo rápido, gracioso y sin fricción desde el navegador del celular (especialmente Safari en iPhone) o escritorio, sin cuentas ni descargas. El éxito se mide en partidas que se sienten vivas desde el lobby, con tensión real mano a mano, ganas de revancha inmediata y resultados que dan ganas de compartir.

## Positioning

Combina un banco propio de 522 definiciones narradas con voz grabada (Fish Audio), un conductor con personalidad propia (el Mini-Yo animado de Facu con modo "Picante" que gasta al jugador cuando pasa palabra), duelos 1 vs 1 locales u online sin registro, y modos rápidos (Desafío del Día compartible y Mini-Rosco Relámpago de 10 letras) todo en una app web estática instantánea.

## Operating Context

- Uso principal en celulares en orientación vertical (iOS Safari y navegadores móviles), con teclado virtual que aparece al escribir respuestas y micrófono del navegador (`SpeechRecognition`) para responder hablando.
- También se juega en escritorio y en salas Online de dos dispositivos sincronizadas contra el proyecto Supabase `MAMBAPALABRA-STAGING` (función `multiplayer-room`).
- El audio en iOS se desbloquea en el primer toque del botón principal de inicio.
- El juego corre 100% estático en GitHub Pages desde la rama `production`, sin paso de build.

## Capabilities and Constraints

- **Modos confirmados:**
  - **1 vs 1 Local** (un dispositivo) y **1 vs 1 Online** (dos dispositivos con código/enlace de sala).
  - **Modo Solo:** Desafío del Día (25 letras determinísticas por fecha, sin comodines, resultado compartible estilo cuadraditos para WhatsApp) y Rosco Libre (Clásico 25 letras o Relámpago 10 letras, con récord personal local).
  - **Formato Clásico (25 letras, 120–200 s)** y **Mini-Rosco Relámpago (10 letras sorteadas, 60 s)** disponible en Solo, Local y Online.
  - **Comodines tácticos** (activables en lobby, ON por defecto salvo en Desafío del Día): 1 uso de **Pista** (muestra longitud y primera/última letra sin frenar el reloj) y 1 uso de **Cambiar pregunta** (sortea otra definición de la misma letra del banco).
  - **Carrera 1 vs 1 visible:** progreso del rival visible en vivo durante el turno propio, más medallas post-partida y resumen compartible.
  - **Muerte Súbita:** desempate a 15 s por pregunta con tira de penales (en Clásico y Relámpago 1v1).
- **Reglas cerradas del banco y audio:**
  - 522 definiciones activas (~15 por letra); rosco de 25 letras (**K y W fuera del sorteo**).
  - No mover, renombrar ni recomprimir archivos en `fish-bank/`, `fish-audio/` o `new-audio/`.
  - Mantener `ASSETS_SHA256.json` y el desbloqueo de audio de iOS intactos.
  - Preservar todos los flujos de voz, texto, repetición en vivo tocando la letra, pausa local, historial por pareja y sincronización Online.

## Brand Commitments

- **Nombre:** MAMBAPALABRA.
- **Activos fijos a conservar:**
  - El **Mini-Yo de Facu** (`static/faca-sprite.webp`, spritesheet 8×11 animado) como conductor protagonista dentro del juego.
  - El **monograma M** (`_cdn/static/31362222-7018-42b4-aa8d-7554039935b4-mambapalabra-monograma-final.png`) como marca del juego.
- **Voz y tono:** español rioplatense cercano, lúdico y picante (con opción de Conductor Picante o Clásico).
- **Decisión de rediseño:** reemplazar completamente la identidad visual oscura actual por un mundo visual nuevo; un intento previo de estética "estudio TV azul con fichas 3D" (`staging/game-feel-v1`, 29/11) fue revertido porque no convenció.

## Evidence on Hand

- `index.html`: aplicación completa actual (HTML, CSS y JS) y referencia de toda la lógica de juego, audio y online.
- `audio-map.json`, `fish-bank/`, `fish-audio/`, `new-audio/`: 522 clips de preguntas/respuestas y frases del conductor.
- `static/faca-sprite.webp`: spritesheet del conductor Mini-Yo.
- `_cdn/static/31362222-7018-42b4-aa8d-7554039935b4-mambapalabra-monograma-final.png`: logo monograma M.
- `ESTADO.md` y `AGENTS.md`: historial de entregas, reglas de publicación y checklist de QA.

## Product Principles

1. **Diversión en 3 segundos:** desde que abrís el enlace hasta que arranca la primera letra tiene que haber cero fricción y ganas inmediatas de jugar.
2. **Legibilidad bajo presión de reloj:** cada segundo cuenta; letra actual, definición, reloj y progreso propio/rival tienen que leerse de un vistazo en una pantalla de celular.
3. **Personalidad sin ruido:** el Mini-Yo y el humor picante hacen único a Mambapalabra, pero nunca deben tapar ni demorar el ritmo de las respuestas.
4. **Revancha y pique social:** cada final tiene que invitar a otra vuelta o a mandar el resultado por WhatsApp.

## Accessibility & Inclusion

- Soporte móvil prioritario (iPhone Safari con teclado virtual y `prefers-reduced-motion`).
- Mejorar accesibilidad de las fichas del rosco (`role`, `aria-label` y contraste alto en todos los estados: pendiente, acierto, error, letra actual).
