# ESTADO — Mambapalabra

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado: 2026-12-07 · por: Antigravity
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\mambapalabra`
- Rama de trabajo: `production` · Commit base: `4869ac9` (publicado y verificado en vivo en GitHub Pages, deploy `47855297558`)
- Sin commitear: nada
- Qué se hizo: Publicado y verificado en el link oficial `https://facundocapello-blip.github.io/Mambapalabra/` el paquete **PWA + Carácter de Portada (`B1.13.5-CABINA-PWA`)** (`6116f42..4869ac9`, run `47855297558` exitoso): nuevos íconos `icon-512.png`, `icon-192.png` y `apple-touch-icon.png` (medallón verde `M` con halo de 25 puntos del rosco sobre `#121212`), `manifest.webmanifest` en `#121212` + hashes actualizados en `ASSETS_SHA256.json`, Service Worker `sw.js` (network-first para shell HTML/CSS/JS, cache-first para assets/audios estáticos, sin tocar Supabase Online), **Mini-Yo saludando dentro del aro verde del rosco** en `#dailyCard`, y tipografía **`Bricolage Grotesque`** + **`DM Sans`**.
- Pruebas reales: `node --test tests/game-modes.test.mjs` (15/15 PASS); `impeccable detect --json index.html` (`[]`, 0 hallazgos); `powershell -NoProfile -File qa/smoke.ps1` en vivo (`index: 200 (313 KB)`, `assets OK: 10/10`, `SMOKE OK`); HTTP 200 (`Last-Modified: Mon, 07 Dec 2026 15:32:47 GMT`) en link oficial `/`, `?v=2`, `sw.js`, `manifest.webmanifest` e `icon-192.png`; Chrome DevTools móvil `390×844` sobre el link oficial (`B1.13.5-CABINA-PWA`, `swRegistered: true`, `swState: "activated"`, `hasLobbyHost: true`, `Bricolage Grotesque`, `rows: [72,72,72]`, arranque local OK `controlsW: [174,174]`, 0 errores de consola).
- Publicado: https://facundocapello-blip.github.io/Mambapalabra/ · versión `B1.13.5-CABINA-PWA` (`4869ac9`, deploy `47855297558`)
- Estable / rollback: tag `estable-20261130` (`a5e6cbe`)
- En curso: nadie
- Errores pendientes: ninguno
- Próxima tarea recomendada: Probar `https://facundocapello-blip.github.io/Mambapalabra/` en iPhone real (instalación en pantalla de inicio PWA, tacto 50/50 y desbloqueo de audio iOS; checklist en `~/work/mambapalabra-prueba-iphone.md`).
- Ramas remotas abiertas: `feature/b113-rosco-audio-ux`, `main`, `qa/b112-guest-voice-handoff`, `rediseno-rosco-centro`, `staging/game-feel-v1`
- Ramas archivadas el 2026-11-30 (tag `archivo/<rama>`): ninguna.
- Decisiones cerradas (no revertir): Se publica desde `production` (rama por defecto en GitHub desde 2026-11-30). `main` no tiene el juego: no publicar desde ahí. Modo Online **activo** (aprobado). Rosco de **25 letras** sin K ni W (aprobado). 522 definiciones en el juego. No mover ni renombrar `fish-bank/`, `fish-audio/`, `new-audio/`. Identidad visual **Mesa de Juego Porteña** (`DESIGN.md`, aprobada 2026-12-01).

Actualizado: 2026-12-01

## Publicado
- 07/12: **PWA instalable + Mini-Yo en portada + Tipografía propia (`B1.13.5-CABINA-PWA`)** (`4869ac9`, deploy `47855297558`): nuevos íconos `icon-512.png`/`icon-192.png`/`apple-touch-icon.png` con halo de 25 puntos del rosco, `manifest.webmanifest` en `#121212`, Service Worker `sw.js` (network-first shell + cache-first media, sin tocar Supabase Online), Mini-Yo saludando en `#dailyCard` y tipografía `Bricolage Grotesque` + `DM Sans` (0 hallazgos en `impeccable detect`).
- 06/12: **Cabina de Estudio — Alineación 50/50 y fixes de `$impeccable critique` (`B1.13.4-CABINA`)** (`6116f42`, deploy `47608213556`): corrección P0 del rosco en escritorio (`157px` → `299px`), ejes estrictos `50/50` (`0px` desvío) en botones principales y comodines, orden limpio `Definición → Input → Acciones → Estado → Comodines`, título Paso 2 centrado al píxel, riel unificado `480px`, filas de portada parejas (`72px`), marcador/reloj único abajo del rosco (`SEG`/`BIEN` `11px`) + tira compacta del rival arriba en 1v1, y flujo Online Host vs Guest separado.
- 05/12: **Cabina de Estudio (`B1.13.3-CABINA`)** (`3b334d8`, deploy `47595536857`): rediseño anti-slop inspirado en `spotify/DESIGN.md` (`#121212`/`#181818`/`#242424`, píldoras `999px`, `#1ED760`), nuevo logo circular SVG, centro del rosco simétrico con Mini-Yo y letra centrados, orbes inferiores de tiempo (izquierda) y aciertos (derecha), y corrección completa de accesibilidad (`aria-label`, inputs `16px`, áreas táctiles ≥ `44px`, contraste WCAG AA+).
- 01/12: **Portada "Tapa de 4 Fichas" + nuevo logo SVG Micro-Rosco** (`b823730`, deploy `46764020244`): portada limpia sin formularios en pantalla inicial (`#lobbyCover` con Desafío del Día, 1 vs 1 Local, 1 vs 1 Online y Solo Libre → paso 2 `#lobbySetup` con `← Modos` y `Escape`), nuevo logo SVG Ficha Kraft M + 3 fichitas (`static/logo-mambapalabra.svg` + inline en portada y topbar) y mejoras de contraste WCAG AA (>5:1) y padding.
- 01/12: **Mambapalabra v2 — "Mesa de Juego Porteña" (`B1.13.2-MESA-V2`)**: rediseño visual completo a mesa lino cálida con fichas troqueladas (`styles.css`, `DESIGN.md`), extracción del módulo puro testeado `game-modes.js` (15 tests con `node --test`) y 4 mecánicas nuevas: (1) **Desafío del Día** determinístico por fecha local con bloqueo diario, repaso, racha (`mamba:daily:v1`) y **Solo Libre** con récord personal (`mamba:soloRecords:v1`); (2) **Mini-Rosco Relámpago** de 10 letras · 60 s en Solo, 1v1 Local y 1v1 Online (con Muerte Súbita de 15 s); (3) **Comodines tácticos opcionales** (`PISTA` sin frenar reloj + `CAMBIAR` definición con audio); (4) **Carrera 1v1 en vivo** (tira horizontal del rival en la planilla), **Medallas post-partida** (hasta 3) y botón **Compartir** para WhatsApp sin spoilers. Suma ocultamiento de definición en Pausa y botón "Volver al lobby".
- 29/11: mejoras de jugabilidad, ritmo y sonido conservando el diseño original (`B1.13.1-UX1-GF1`): hold visual de ~0,5 s del rosco saliente al fallar/pasapalabra, Mini-Yo con `explain` al leer y `think` con ≤ 30 s, Conductor Picante (75% Pasapalabra / 25% Diushhbag en el 1º, Cagón desde el 2º) con selector Picante/Clásico en `•••`, Muerte Súbita con reloj de 15 s por pregunta y tira de penales, FX ascendentes por racha + tick ≤ 10 s + vibración háptica, botón `● ESCUCHANDO` cancelable con un toque, globo central tocable (`🔊`) para repetir definición sin frenar reloj, modo compacto automático con teclado virtual en iOS, Match Point, clímax de 1,2 s con mini-roscos en el final, botón `⇄` en el lobby y alternancia de quién empieza en revancha.
- 16/11: pausa entre la letra y la definición acortada a ~0,25 s en 472 clips `qNNNN` (antes mediana 0,53 s, máx. 1 s). Corte por frames MP3 sin recomprimir; mismos nombres de archivo, hashes actualizados. Globo de la letra dentro del círculo, con colita hacia el mini yo.
- 17/11: tiempos más ágiles (voz acepta la respuesta correcta al instante y corta a ~1 s de silencio; intro de la 1ª partida sin doble presentación; cuenta 3-2-1 más corta; voz del conductor a velocidad normal). Mini yo con bordes limpios (`static/faca-sprite.webp`, 2x). Un solo aviso al responder, debajo del rosco. Lobby sin texto de versión y Online destacado. Final con ✓/✗/pendientes, lista de las que no salieron e historial local por pareja de nombres.
- 15/11: mini yo de Facu como conductor en el centro del rosco (sprite de Black Mamba, `static/faca-sprite.png`, sin halo blanco): saluda en la intro, gesticula al leer, piensa al esperar, salta si acierta, se agarra la cabeza si erra o se acaba el tiempo, mira a los costados en pasapalabra. Letra en globo (dice "CONTIENE" cuando corresponde), ficha del aro en contorno, aro de tiempo desde arriba, RESPONDER deshabilitado legible. La definición ya no se ve antes de que el conductor la lea.
- 15/11: Justicia (J, #144) con definición nueva sin la respuesta ("Poder del Estado encargado de aplicar las leyes y resolver los conflictos."); `q0144.mp3` regenerado con la misma voz Fish.
- 15/11: precarga de la segunda intro (`04_intro_solo`) mientras suena la primera y de las preguntas de muerte súbita (la primera mientras suena "Empate…", las siguientes mientras suena el resultado). Limpieza: sin `announcePlayer` ni `PHRASES.switchTo`.
- 15/11: conductor sin anuncio de nombres (el turno se anuncia por `aria-live` en `#activeName`); aviso "Vamos con las pendientes" al empezar la segunda vuelta; cues cortos (correcto, tiempo, pendientes) a 1,12×; precarga de los próximos audios mientras el jugador responde (bache cue→definición de 113–473 ms a 6–20 ms en prueba local). Auditoría en `reviews/audit-plan-full.md` (sin commitear).
- 15/11: +124 preguntas de YouTube (Pasapalabra programas 213, 214 y 215) con voz Fish. Banco del juego 398 → 522; Sheet Banco A-0429…T-0552.
- `https://facundocapello-blip.github.io/Mambapalabra/` — rama `production`, HTTP 200 verificado 10/11 (index 259 KB, audio-map 60 KB).
- Refactor 10/11: `index.html` 376 KB → 255 KB (-32%). `audio-map.json` fuera del HTML, con fetch y fallback. Código muerto (PIPER_AUDIO_MAP, RESERVE) eliminado.
- Versión visible en el lobby: **B1.13.1-UX1 · RC6**.
- Último commit: `ece420e` (= `origin/production`, 10/11). Encima de `275c793` (merge del refactor `d2764e4`).

## Abierto
- Probar en iPhone real: checklist en `~/work/mambapalabra-prueba-iphone.md`.
- Rosco de 25 letras: K y W sacadas del juego el 16/11/2026 (quedan en el banco, no se sortean). Restaurar en `LETTERS` de `index.html` si se quieren de vuelta.
- PWA: manifest + Service Worker (`sw.js`) + íconos Cabina de Estudio implementados en `B1.13.5-CABINA-PWA` (falta validar instalación en pantalla de inicio en iPhone real).
- Verificar: `node --test tests/game-modes.test.mjs` (15 tests) y `powershell -NoProfile -File qa/smoke.ps1`.

## Trampas
- GitHub Pages cachea 10 minutos: usar `?v=N` antes de decir que algo no se publicó.
- No renombrar ni mover nada de `fish-bank/`, `fish-audio/`, `new-audio/`: el mapa de audio los referencia.
- El modo Online está activo contra el Supabase MAMBAPALABRA-STAGING (qbzrqinnhrgeqvgtifrt). Si da 503/521, el proyecto está pausado: restaurarlo en Supabase.
- `main` no tiene el juego. Publicar desde `main` deja el sitio roto.
- `index.html.bak-pre-refactor` es backup local y está en `.gitignore`.

## Verificar
- `powershell -NoProfile -File qa/smoke.ps1` — HTTP, build B1.13 y 10 assets al azar contra `ASSETS_SHA256.json`; con `-Full`, los 193 hashes.
