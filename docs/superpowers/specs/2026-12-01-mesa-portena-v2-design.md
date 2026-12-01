# Diseño: Mambapalabra v2 — "Mesa de Juego Porteña" y Nuevas Mecánicas

- **Fecha:** 2026-12-01
- **Estado:** Borrador para revisión (pendiente de aprobación de Facu)
- **Rama objetivo de desarrollo:** `feature/mesa-portena-v2` (nacida de `production`, sin tocar `production` hasta aprobar pruebas en escritorio e iPhone)
- **Referencia visual aprobada:** `.impeccable/mocks/decision/model-pick.png`
- **Contexto de producto:** `PRODUCT.md`

---

## 1. Intención y Por qué

Hoy Mambapalabra tiene una base sólida de contenido y audio (522 definiciones con voz Fish Audio, Mini-Yo animado, Conductor Picante, Muerte Súbita de 15 s y modo Online en Supabase), pero sufre dos problemas que frenan su disfrute:

1. **Visualmente se siente fría y utilitaria:** el tema oscuro azul petróleo actual no transmite calidez de juego y el lobby parece un formulario de configuración. Un intento previo de estética "estudio TV azul 3D" (`staging/game-feel-v1`, 29/11) fue revertido porque tampoco convenció.
2. **La diversión se estanca fuera del 1 vs 1 largo:** todas las partidas duran lo mismo (25 letras / 150 s), no existe modo 1 jugador para ratos libres, no hay decisiones tácticas más allá de responder o pasar, y durante el turno propio se pierde de vista cómo viene el rival.

Esta iteración reemplaza por completo la identidad visual por **Mesa de Juego Porteña** y suma **4 mecánicas de diversión de alto impacto** usando el 100% de los 522 audios existentes (sin regrabar nada ni agregar infraestructura).

---

## 2. Objetivos, No-Objetivos y Anti-Objetivos

### Objetivos
- Reemplazar toda la identidad visual (Lobby, Partida, Muerte Súbita, Teclado Compacto iOS y Pantalla Final) por el sistema **Mesa de Juego Porteña**, fiel a `.impeccable/mocks/decision/model-pick.png`.
- Agregar **Modo Solo** con dos variantes: **Desafío del Día** (rosco determinístico por fecha, sin comodines, resultado compartible estilo cuadraditos para WhatsApp) y **Rosco Libre** (Clásico 25 o Relámpago 10, con récord personal).
- Agregar **Mini-Rosco Relámpago** (10 letras sorteadas de las 25 · 60 s por jugador) jugable en Solo, 1 vs 1 Local y 1 vs 1 Online (con Muerte Súbita de 15 s en caso de empate 1v1).
- Agregar **Comodines tácticos opcionales** (ON por defecto en 1v1 y Solo Libre; desactivados en Desafío del Día): 1 uso de **Pista** (longitud + primera/última letra sin frenar el reloj) y 1 uso de **Cambiar pregunta** (otra definición de la misma letra del banco de 522).
- Agregar **Carrera 1 vs 1 en vivo** (tira de progreso del rival siempre visible en el marcador durante el turno propio) y **Medallas post-partida + Compartir resultado** (WhatsApp / portapapeles).
- Preservar íntegramente el audio en iOS Safari, la estabilidad de reconocimiento de voz, el modo Online existente y la accesibilidad del rosco.

### No-Objetivos
- No agregar backend propio, base de datos nueva, cuentas de usuario ni rankings globales en servidor.
- No regrabar ni modificar audios en `fish-bank/`, `fish-audio/` o `new-audio/`.
- No incluir K ni W en el sorteo del rosco (decisión cerrada: 25 letras).
- No agregar modo Turbo / Letras Doradas x2 ni modo Grupo/Fiesta de 3+ jugadores en esta iteración.
- No introducir build step (Webpack/Vite/React): sigue publicándose como sitio estático directo en GitHub Pages.

### Anti-Objetivos (qué haría fallar este trabajo aunque funcione técnicamente)
- Que el nuevo diseño sea lindo pero difícil de leer rápido en iPhone con 10 segundos en el reloj o con el teclado virtual abierto.
- Romper el desbloqueo de audio de iOS al primer toque en cualquiera de los botones de arranque (Desafío del Día, Jugar Local, Solo Libre, Crear/Unirse Online).
- Romper partidas Online en Supabase o provocar desincronizaciones al usar Relámpago o Comodines.
- Que el Lobby quede recargado o requiera más de 2 toques para empezar a jugar.

---

## 3. Restricciones Fijas

- **Publicación y rama:** `production` es la rama publicada en GitHub Pages; todo se desarrolla en `feature/mesa-portena-v2` con commits chicos por bloque y solo se integra a `production` tras verificación real.
- **Assets intocables:** no mover, renombrar ni recomprimir `fish-bank/`, `fish-audio/`, `new-audio/`. Si se agrega o modifica algún asset estático, actualizar `ASSETS_SHA256.json`.
- **Activos de marca conservados:**
  - Mini-Yo animado (`static/faca-sprite.webp`, spritesheet 8×11) en el centro del rosco.
  - Monograma M (`_cdn/static/31362222-7018-42b4-aa8d-7554039935b4-mambapalabra-monograma-final.png`) en la marca del lobby y la barra superior.
- **Compatibilidad Online:** el servidor Supabase (`MAMBAPALABRA-STAGING`, función `multiplayer-room`) guarda `game_state` como JSON libre; las nuevas propiedades (`format`, `lifelines`, `totalSeconds`, estado de comodines por jugador) deben viajar dentro de `game_state` sin cambiar la API ni el esquema de tabla, y degradar limpio si se lee una sala vieja.
- **Accesibilidad:** cada ficha del rosco mantiene `role="listitem"` y `aria-label` descriptivo; contraste mínimo WCAG AA (≥ 4.5:1 en textos, ≥ 3:1 en fichas/controles); respeto a `prefers-reduced-motion`.

---

## 4. Enfoques Considerados y Decisión

1. **Enfoque A (Elegido) — Todo integrado por fases en rama propia (`feature/mesa-portena-v2`), sin tocar `production` hasta aprobar:**
   - Un solo rediseño coherente del Lobby, Partida y Final ya pensado desde el inicio para los 4 bloques de mecánicas, construido en commits pequeños y verificables por fase dentro de la arquitectura estática actual (HTML + CSS + JS sin bundler).
   - *Trade-off:* mayor superficie antes del merge final a `production`, mitigado por commits chicos y pruebas completas en escritorio e iPhone antes de publicar.
2. **Enfoque B — Dos entregas separadas a `production`:** primero solo visual + carrera/medallas, luego Solo + Relámpago + Comodines. *Descartado:* obligaba a diseñar y ajustar el Lobby dos veces.
3. **Enfoque C — Spike HTML navegable descartable:** maqueta aparte antes de tocar `index.html`. *Descartado:* Facu ya validó el mockup visual `model-pick.png` y prefirió avanzar directo por fases sobre el juego real en rama propia.

---

## 5. Diseño Visual — "Mesa de Juego Porteña"

Basado en `.impeccable/mocks/decision/model-pick.png`:

### Paleta y Superficies
- **Fondo principal (mesa lino cálido):** `#F3E9D8` con gradiente sutil de luz diagonal cálida (`#EFE3CF` → `#F6EFE2`) y grano muy sutil en CSS puro (sin imágenes pesadas que frenen carga).
- **Superficies de tarjeta (papel hueso):** `#FAF7F1` con borde nítido de tinta (`1.5px solid #17171A` o `rgba(23,23,26,.18)` según jerarquía) y sombra de apoyo corta y nítida (estilo cartón apoyado, nunca glow neón difuso).
- **Cartón kraft (fichas sin jugar, comodines, insignia M):** `#E8DBC4` con borde `#C9B798` / `#17171A`.
- **Tinta principal:** `#17171A` (texto y letras de fichas sin jugar); tinta secundaria `#5A5349`.
- **Estados semánticos del rosco (fichas troqueladas):**
  - **Correcta:** esmeralda `#179660` con texto `#FAF7F1`.
  - **Incorrecta:** bermellón `#DE4231` con texto `#FAF7F1`.
  - **Pendiente (pasada):** ocre `#E5A016` con texto `#17171A`.
  - **Letra actual (en juego):** ficha elevada en bermellón `#DE4231` con aro/halo táctil claro y escala `1.24`, acompañada por el globo central en `#FAF7F1` con letra en tinta negra e ícono `🔊`.
  - **Anillo de tiempo:** aro perimetral nítido en bermellón `#DE4231` sobre riel `#DED0B8` (pasa a rojo urgente con pulso en ≤ 30 s o ≤ 5 s en Muerte Súbita).

### Tipografía
- **Display y títulos / letras del rosco:** `Bricolage Grotesque` (weights 700–800) ya cargada en el sitio, con tracking ajustado y `font-variant-numeric: tabular-nums` en todos los cronómetros y puntajes.
- **Cuerpo y definiciones:** `Inter` (weights 500–700), tamaño cómodo (16–17 px) sobre tarjeta blanca de alto contraste.

### Estructura de Pantallas

#### A. Lobby (primer pantalla)
- **Encabezado compacto:** ficha kraft con el monograma M + `MAMBAPALABRA` + subtítulo corto (`El rosco en mesa · 522 definiciones`).
- **Bloque protagonista — Desafío del Día:** tarjeta destacada en papel hueso con sello de fecha (`DESAFÍO DEL DÍA · 1 DIC`), indicador de estado (pendiente o resultado de hoy + racha diaria `🔥 N días`) y botón directo `JUGAR HOY` (o `COMPARTIR RESULTADO` si ya lo jugaste hoy, más opción de ver resumen).
- **Selector de modo en pestañas táctiles (mazo):** `[ 1 vs 1 Local ]` · `[ Online ]` · `[ Solo Libre ]` para que el lobby quepa limpio sin scroll eterno en celular:
  - **1 vs 1 Local:** inputs de nombres con botón `⇄`, selector segmentado de formato (**Clásico 25** / **Relámpago 10 · 60 s**; cuando está en Clásico muestra el selector de segundos `120/150/180/200`), toggle **Comodines (Pista + Cambiar): ON/OFF**, botón principal bermellón `JUGAR LOCAL`.
  - **Online:** nombre, selector **Clásico 25** (con selector de segundos `120/150/180/200`) / **Relámpago 10 · 60 s** y **Comodines ON/OFF** (para quien crea la sala), botones `Crear sala` / `Unirme a una sala`, recuperación de sesión activa y panel de código/enlace.
  - **Solo Libre:** nombre opcional (usa el último guardado), selector **Clásico 25** (con selector de segundos `120/150/180/200`) / **Relámpago 10 · 60 s**, toggle **Comodines ON/OFF**, récord personal visible (`Mejor marca: 22/25 · 01:18`) y botón `JUGAR SOLO`. *(Decisión propuesta: mostrar el mismo selector de tiempo en los tres modos cuando está en Clásico, ocultándolo en Relámpago que siempre es 60 s).*

#### B. Pantalla de Partida (fiel a `model-pick.png`)
1. **Barra superior:** ficha kraft M + `MAMBAPALABRA` a la izquierda; botones circulares delineados `Ⅱ` (Pausa, oculto en Online) y `≡` (Menú de opciones: Voz, Conductor Picante/Clásico, Música, FX, Reiniciar) a la derecha.
2. **Planilla de marcador superior (Scorepad):**
   - **En 1 vs 1:** tarjeta blanca con dos columnas (`MAMBA` y `FACU`), borde bermellón en el jugador activo, `✓ aciertos · ✕ errores · ⏱ reloj · 🔥 racha`, y **justo debajo dentro de la misma planilla**, la **tira horizontal de 25 (o 10) puntos del rival en vivo** (gris arena = sin jugar, verde = bien, rojo = mal, ocre = pendiente) con pequeña etiqueta del nombre del rival cuando hace falta.
   - **En Solo / Desafío del Día:** planilla de una columna centrada con badge del modo (`DESAFÍO DEL DÍA` o `SOLO · RELÁMPAGO`), `✓ aciertos · ✕ errores · pendientes`, racha y reloj tabular grande.
   - **En Muerte Súbita:** tira de penales estilo planilla integrada debajo del marcador.
3. **Escenario central — Rosco de fichas troqueladas:**
   - 25 fichas circulares (o 10 en Relámpago, con fichas más grandes y cómodas porque sobra perímetro).
   - Al centro: el Mini-Yo de Facu (`static/faca-sprite.webp`) sobre sombra suave de papel + globo blanco nítido con la letra actual (y badge `CONTIENE` arriba si corresponde) + ícono `🔊` tocable para repetir definición en vivo sin frenar el reloj.
4. **Tarjeta de definición + Pista activa:**
   - Tarjeta blanca delineada con la definición centrada.
   - Si el jugador activó el comodín **Pista**, aparece dentro de la misma tarjeta una fila limpia de guiones tipográficos con la longitud y primera/última letra (ej. `M _ _ _ _ _ _ _ O · 9 letras`).
5. **Fila de comodines (solo si están activos en la partida):**
   - Dos pastillas kraft compactas lado a lado: `💡 PISTA (1)` y `↻ CAMBIAR (1)`. Se deshabilitan si ya se gastaron, si no es el turno `ANSWERING`, o durante Muerte Súbita.
6. **Input de texto + Dock de acción:**
   - Input limpio sobre papel (`O escribí la respuesta…` + botón `ENVIAR`).
   - Botones grandes táctiles lado a lado: `🎙 RESPONDER` (bermellón con pulso esmeralda al escuchar) y `PASAPALABRA` (crema delineado en tinta).
7. **Modo compacto automático con teclado virtual (iPhone/móvil):**
   - Reestilizado en la paleta *Mesa de Juego Porteña* (ficha letra grande en papel hueso con borde bermellón + definición + pista si está activa + input de texto visible sin que lo tape el teclado).

#### C. Pantalla Final ("Planilla de Resultados")
- Sello superior según modo (`RESULTADO FINAL`, `DESAFÍO DEL DÍA · 1 DIC`, `MODO SOLO`).
- Título del ganador (o puntaje principal en Solo, ej. `21 / 25`) + subtítulo con tiempo sobrante o desempate.
- **Banda de Medallas ganadas** (chips troquelados con ícono y texto corto).
- **Planilla de tarjetas:** 2 cajas lado a lado en 1v1 (o 1 caja detallada en Solo) con puntaje, `✓ / ✗ / ⏭` y mini-tira de las 25 (o 10) letras coloreadas.
- **Botón `COMPARTIR RESULTADO`** (usa `navigator.share` en móvil con fallback a copiar al portapapeles + toast `"Resultado copiado para WhatsApp"`).
- Historial local por pareja (en 1v1) o récord personal + racha diaria (en Solo/Diario).
- Acordeón `Ver las que no salieron` (respuestas + definiciones en estilo planilla legible).
- Botones finales: `REVANCHA` / `JUGAR DE NUEVO` (primario) + `VOLVER AL LOBBY` (secundario, para cambiar de modo sin recargar la página).

---

## 6. Especificación de las 4 Nuevas Mecánicas

### 6.1. Modo Solo y Desafío del Día
- **Rosco Libre (Solo):**
  - Crea una partida con `mode: "solo"` y 1 solo jugador activo (`players.length === 1`).
  - Soporta formato **Clásico (25 letras, tiempo elegible 120–200 s)** y **Relámpago (10 letras, 60 s)**, y comodines ON/OFF.
  - Al fallar o pasar palabra, NO cambia de jugador: sigue directo con la siguiente letra del mismo jugador (respetando la pausa visual breve y el audio de feedback).
  - Guarda récord personal en `localStorage` (`mamba:soloRecords:v1`), separado por formato (`classic` y `blitz`): mayor cantidad de aciertos y, a igualdad de aciertos, menor `timeUsedMs` (guardando también `totalSeconds` y `lifelinesUsed` como metadata visible en el detalle del récord para no fragmentar el lobby en múltiples tablas — *decisión propuesta*).
- **Desafío del Día (`mode: "daily"`):**
  - Usa la fecha local del dispositivo (`YYYY-MM-DD`, calculada con `Date` local, no UTC, para que cambie a medianoche en Argentina).
  - Generador pseudoaleatorio determinístico con semilla (`mulberry32` a partir del hash de `"mamba-daily:" + dateKey`) sobre `ACTIVE_QUESTION_POOL` filtrado por `LETTERS` (25 letras), garantizando que dos personas en distintos teléfonos reciban exactamente el mismo rosco de 25 definiciones ese día (y sin consumir ni contaminar `mamba:questionRotation:v2`).
  - Tiempo fijo: **150 s**. Comodines: **desactivados** (competencia justa).
  - Persistencia en `localStorage` (`mamba:daily:v1`): se graba al finalizar la partida (`finishGame()`), guardando el resultado del día por `dateKey` (`correct`, `wrong`, `pending`, `timeUsedMs`, `states[]`, `medals[]`), más `currentStreak` y `bestStreak` de días consecutivos jugados.
  - **Reglas durante el Desafío del Día *(decisión propuesta)*:** el botón `↻ Reiniciar` se oculta en Desafío del Día; salir al lobby a mitad de partida pide confirmación y descarta el intento sin grabar resultado; además, en **todos los modos locales** al activar `Ⅱ Pausa` se oculta temporalmente `#questionText` (mostrando *"Partida en pausa"*) para que nadie gane tiempo gratis leyendo la definición con el reloj frenado.
  - Si ya se completó el Desafío del Día hoy, el Lobby muestra el puntaje del día y permite **Compartir resultado** o **Ver repaso** (no permite re-jugar el mismo día, aunque sí puede jugar Solo Libre cuando quiera).
- **Texto compartible (WhatsApp / portapapeles):**
  - En Desafío del Día:
    ```
    MAMBAPALABRA · Desafío del Día (01/12)
    21/25 en 01:48 · 🔥 Racha 3 días
    🟩🟩🟨🟩🟥🟩🟩🟩🟩🟩
    🟩🟩🟨🟩🟩🟥🟩🟩🟩🟩
    🟩🟩🟥🟩🟩
    https://facundocapello-blip.github.io/Mambapalabra/
    ```
  - En 1 vs 1 y Solo Libre: versión adaptada con nombres, formato (Clásico / Relámpago), puntajes, medallas y las tiras de cuadraditos (`🟩` bien, `🟥` mal, `🟨` pasada/sin responder).

### 6.2. Mini-Rosco Relámpago (10 letras · 60 s)
- **Selección de letras:** sortea **10 letras distintas** de las 25 de `LETTERS` y las ordena alfabéticamente para que el rosco se lea en sentido horario natural (ej. `A, C, E, G, I, L, N, P, S, V`).
- **En 1 vs 1 (Local y Online):** ambos jugadores reciben **las mismas 10 letras** en su rosco (con definiciones distintas del banco para cada uno, igual que en Clásico) para que la comparación sea justa.
- **Tiempo:** fijo en **60 s** por jugador (`totalSeconds = 60`). El anillo de tiempo del rosco calcula su proporción sobre `game.totalSeconds * 1000` (ya no leyendo directamente `#timerSelect` como hacía `renderTimers`).
- **Render del rosco:** `renderRoscos()` construye las fichas a partir de `game.players[idx].items` en vez de iterar siempre sobre los 25 elementos fijos de `LETTERS`. Para 10 letras, `fitMobileRing()` ajusta `--chip-size` ligeramente más grande para aprovechar el espacio y lucir espectacular.
- **Desempate:** en 1 vs 1 Relámpago, un empate al terminar ambos jugadores dispara la misma **Muerte Súbita de 15 s** ya existente.

### 6.3. Comodines Tácticos Opcionales
- **Disponibilidad:** activables en el lobby (ON por defecto en 1v1 Local, 1v1 Online y Solo Libre; siempre OFF en Desafío del Día y deshabilitados durante Muerte Súbita).
- **Dotación por jugador por partida:** `{ hint: 1, swap: 1 }`.
- **Comodín 1 — `💡 Pista`:**
  - Solo usable durante `TURN_STATE.ANSWERING` en el turno propio, una vez por palabra (`!item.hintShown`).
  - No frena el reloj ni corta la partida.
  - Genera una pista visual sobre `item.answer` (normalizando solo para respetar espacios/guiones si hubiera, preservando letras reales): muestra **primera letra + guiones por cada letra intermedia + última letra** y la cantidad total de letras. Ejemplo: `Meridiano` → `M _ _ _ _ _ _ _ O (9 letras)`. Si la palabra tiene 3 letras o menos, muestra solo la longitud y la primera letra (`R _ _ (3 letras)`).
  - Descuenta `hint` a 0, reproduce un FX breve sutil y sincroniza en Online.
- **Comodín 2 — `↻ Cambiar`:**
  - Solo usable durante `TURN_STATE.ANSWERING` en el turno propio.
  - Busca en `ACTIVE_QUESTION_POOL` otra definición de la **misma letra** (`item.letter`) que no haya sido asignada ni jugada en esta partida (por ninguno de los dos jugadores) y que tenga audio válido. Si no hubiera ninguna alternativa disponible (caso extremo), avisa con toast y no consume el comodín.
  - Reemplaza `item` en ese índice del rosco (`state: "todo"`, `hintShown: false`), descuenta `swap` a 0, pausa brevemente el reloj, limpia el texto de respuesta, precarga y dispara la lectura de la nueva definición vía `turnPrompt()` (sin cambiar de turno ni contar como pasapalabra ni error).
  - En Online, el cambio actualiza el ítem en `game.players[slot].items[idx]` y sincroniza antes/durante la nueva lectura.

### 6.4. Carrera 1 vs 1 Visible y Medallas Post-Partida
- **Tira del rival en vivo (solo en 1 vs 1):**
  - Ubicada dentro de la planilla superior de marcador, mostrando en tiempo real los 25 (o 10) puntos del **jugador que NO está en pantalla** (es decir, tu rival mientras jugás vos), o una doble micro-tira si ambos quieren verse. **Decisión de diseño:** mostrar la tira de puntos del **rival** con su nombre corto a la izquierda (ej. `FACU ●●●●●...`) porque tu propio rosco ya ocupa todo el centro de la pantalla.
  - Colores sincronizados al instante con el estado real (`correct`, `wrong`, `pending`, `todo`).
  - En Muerte Súbita se oculta para dar lugar a la tira de penales.
- **Medallas post-partida (calculadas con datos reales de la partida, sin datos inventados):**
  Se rastrean métricas ligeras por jugador durante el juego (`maxStreak`, `passCount`, `turnsTaken`, `everTrailedBy3`, `lifelinesUsed`, `timeUsedMs`, serializadas también en `game_state` de Online para paridad entre dispositivos).
  - **Atribución *(decisión propuesta)*:** en Solo / Diario las medallas son del jugador; en 1 vs 1 la banda superior muestra hasta **3 medallas del ganador** (y si hubiera un empate excepcional por agotamiento de reserva, se muestran las logradas por cualquiera indicando el nombre).
  - Catálogo de medallas (máx. 3 priorizadas en este orden):
    - 🏆 **Rosco Perfecto:** 100% de aciertos (25/25 o 10/10).
    - 🥊 **Sangre Fría (1v1):** ganar por Muerte Súbita.
    - 🔄 **Remontada Épica (1v1):** ganar después de haber estado abajo por ≥ 3 aciertos al cierre de un turno **una vez que ambos jugadores ya completaron al menos 1 turno** (`turnsTaken[0] >= 1 && turnsTaken[1] >= 1`, evitando el falso positivo de la apertura del Jugador 1).
    - 🔥 **Racha Letal:** racha máxima de ≥ 5 aciertos seguidos (o ≥ 4 en Relámpago).
    - ⚡ **Relámpago:** ganar o completar el rosco con ≥ 40% del tiempo sobrante.
    - 🎯 **Sin Miedo al Éxito:** terminar la partida con 0 pasapalabras (y ≥ 60% de aciertos).
    - 🧠 **Puro Pulmón:** ganar (o superar 70% en Solo) sin haber usado comodines cuando estaban activos.

---

## 7. Arquitectura Técnica y Seguridad de Cambios

- **Estructura de archivos:** mantener el cero-build de GitHub Pages. Se puede mantener todo en `index.html` o extraer la hoja de estilos nueva a un archivo limpio `styles.css` (referenciado por `index.html` con cache-busting) si ayuda a la claridad y mantenimiento sin agregar pasos de build. *(Dejado a criterio del plan de implementación, asegurando que `qa/smoke.ps1` siga pasando 100%).*
- **Estado de juego unificado (`game`):**
  - `mode`: `"local" | "online" | "solo" | "daily"`
  - `format`: `"classic" | "blitz"`
  - `totalSeconds`: número real de segundos iniciales (60, 120, 150, 180, 200)
  - `lifelinesEnabled`: booleano
  - `dailyKey`: `YYYY-MM-DD | null`
  - Cada jugador lleva `lifelines: { hint, swap }`, `maxStreak`, `passCount`, `lifelinesUsed`, `items[]` (donde cada ítem tiene `hintShown: boolean`).
- **Cuidados de audio e iOS Safari:**
  - Todos los botones de inicio (`#dailyStartBtn`, `#startBtn`, `#soloStartBtn`, `#createOnlineBtn`, `#joinOnlineBtn`) invocan `primeAV()` / `unlockAudio()` de forma directa dentro del evento `click` del usuario, conservando exactamente la cadena validada en iPhone.
  - No tocar `audio-map.json`, `fish-bank/`, `fish-audio/` ni `new-audio/`.
- **Online (Supabase):**
  - `createOnlineRoom()` envía `settings: { seconds, format, lifelines }` dentro de `game_state`.
  - `onlineState()` y `onlineHydrate()` serializan/restauran los campos nuevos con valores por defecto seguros (`format: "classic"`, `totalSeconds: 150`, `lifelinesEnabled: false`, `lifelines: { hint: 0, swap: 0 }`) para retrocompatibilidad con cualquier sala abierta.
- **Botón "Volver al lobby":**
  - Agregado en la pantalla final y accesible desde el menú `≡` (con confirmación si hay partida en curso), limpiando timers, audio, micrófono y canales de Supabase de forma ordenada.

---

## 8. Qué queda a criterio del implementador (Builder)

- Decidir si el CSS nuevo vive inline en `index.html` o en `styles.css` (mientras no requiera build y pase `qa/smoke.ps1`).
- Ajustes finos de espaciado responsivo en `fitMobileRing()` para que el rosco de 25 letras y el de 10 letras entren sin scroll vertical en iPhone SE / 13 / 15 Pro (375–430 px × 667–932 px) junto a la planilla, la tira del rival y los comodines.
- Micro-animaciones CSS de las fichas troqueladas (rebote táctil, pulso al acertar, flip sutil al cambiar pregunta con comodín), respetando `prefers-reduced-motion`.
- El detalle exacto del texto de los toasts y la disposición del acordeón de repaso en la pantalla final.

---

## 9. Verificación y Cierre

Antes de dar la rama por lista para mergear a `production`:
1. Ejecutar `powershell -NoProfile -File qa/smoke.ps1` (y verificar que no se alteraron los hashes de audio).
2. Probar en navegador local (viewport móvil 390×844 y escritorio) sin errores de consola:
   - Lobby: Desafío del Día, tabs Local / Online / Solo Libre.
   - 1 vs 1 Clásico y Relámpago (10 letras · 60 s): audio, voz/texto, tira rival en vivo, comodines Pista y Cambiar, Muerte Súbita 15 s, medallas y botón Compartir.
   - Modo Solo Libre y Desafío del Día: determinismo por fecha, persistencia de récord y racha diaria, bloqueo de re-intento el mismo día, formato de texto compartible.
   - Modo Online: creación y unión a sala (en dos pestañas), sincronización de Relámpago y Comodines.
   - Modo compacto con teclado virtual y `prefers-reduced-motion`.
3. Revisión visual con Impeccable contra `.impeccable/mocks/decision/model-pick.png` + generación de `DESIGN.md` a partir del sistema construido.
4. Prueba final en iPhone real tras el deploy en `production` (audio al primer toque, Safari HTTPS y teclado virtual).
