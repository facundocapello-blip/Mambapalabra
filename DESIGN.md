# DESIGN.md — Mambapalabra ("Mesa de Juego Porteña")

> Sistema visual construido para Mambapalabra v2 (`index.html`, `styles.css`, `game-modes.js`). Referencia de aprobación: `.impeccable/mocks/decision/model-pick.png`.

## 1. Identidad y Materialidad

Mambapalabra adopta una estética de juego de mesa físico sobre escritorio soleado: papel lino cálido, cartón kraft troquelado, tarjetas de papel hueso con borde nítido de tinta negra y acentos semánticos de alta legibilidad bajo luz diurna o nocturna.

- **Superficie principal (mesa):** gradiente suave de luz cálida sobre lino `#F7F0E3` → `#F3E9D8` → `#EFE3CF`, sin texturas pesadas ni sombras difusas oscuras.
- **Tarjetas y planillas:** papel hueso `#FAF7F1` con borde nítido de tinta `#17171A` (`1.5px`–`1.75px`) y sombra corta de apoyo de cartón (`0 3px 10px rgba(23, 23, 26, 0.11)`).
- **Fichas troqueladas y controles táctiles:** cartón kraft `#E8DBC4` con borde `#BCA686` / `rgba(23, 23, 26, 0.28)` y leve relieve superior interno (`inset 0 1px 0 rgba(255, 255, 255, 0.48)`).

## 2. Tokens de Color (`styles.css`)

| Token | Hex | Uso | Contraste / Nota |
|---|---|---|---|
| `--paper` | `#F3E9D8` | Fondo principal de mesa | Base soleada |
| `--paper-warm` | `#EFE3CF` | Riel de tabs y fondo secundario | Separación sutil |
| `--paper-light` | `#F7F0E3` | Inputs y opciones en reposo | Legible bajo tinta |
| `--card` | `#FAF7F1` | Tarjetas, planilla, globo de letra, definición | Alto contraste con `#17171A` |
| `--kraft` | `#E8DBC4` | Fichas sin jugar, comodines, botones secundarios | Táctil de cartón |
| `--ink` | `#17171A` | Texto principal, bordes de tinta, letras sin jugar | > 14:1 sobre `--card` |
| `--mut` | `#5A5349` | Subtítulos, estados auxiliares, placeholders | ≥ 6.2:1 sobre `--card` (WCAG AA+) |
| `--emerald` / `--emerald-dark` | `#179660` / `#106E46` | Acierto, estado escuchando, switch ON, pista | Blanco `#FAF7F1` sobre esmeralda |
| `--vermilion` / `--vermilion-dark` | `#DE4231` / `#B52F21` | CTA principal, letra activa, error, alerta de tiempo | Blanco `#FAF7F1` sobre bermellón |
| `--ochre` / `--ochre-soft` | `#E5A016` / `#FBF1D7` | Pendiente (Pasapalabra), racha, récord, Muerte Súbita | Tinta `#17171A` / `#5C3D00` sobre ocre |

## 3. Tipografía

- **Display, letras del rosco, botones y contadores:** `Bricolage Grotesque` (`600`, `700`, `800`), tracking ajustado (`-0.02em` a `-0.025em` en títulos), `font-variant-numeric: tabular-nums` en todos los relojes, puntajes y marcas personales.
- **Definiciones y cuerpo:** `Inter` (`400`–`800`), `16px` / `line-height: 1.35` centrado sobre tarjeta blanca enmarcada, ancho máximo `44ch`.

## 4. Componentes y Estados

- **Barra superior:** ficha kraft SVG con monograma `M` + micro-arco de 3 fichitas de color (`static/logo-mambapalabra.svg`, SVG inline en `index.html`) + título `MAMBAPALABRA` + botones circulares delineados `Ⅱ` (Pausa, oculto en Online) y `≡` (Menú). En el lobby, la barra se compacta para no desperdiciar altura arriba de la portada.
- **Lobby (Tapa de 4 Fichas + Paso 2):** portada sin formularios con logo `M` Micro-Rosco centrado (`74px`) + título `MAMBAPALABRA` + 4 fichas táctiles: (1) **Desafío del Día** protagonista en bermellón `#DE4231` con CTA hueso `#FAF7F1` (pasa a tarjeta hueso con borde esmeralda cuando ya se completó hoy), (2–3) grilla 2×1 **1 vs 1 Local** y **1 vs 1 Online** (con pastilla `Activa` si hay sala recuperable), y (4) tira kraft **Solo Libre** con pastilla de récord personal. Al tocar Local, Online o Solo se despliega el paso 2 (`#lobbySetup`) con botón `← Modos` (y cierre con `Escape`), nombres, formato Clásico 25 / Relámpago 10, tiempo y switch de Comodines.
- **Planilla de marcador (Scorepad):** 2 columnas en 1v1 (borde bermellón `#DE4231` en el jugador activo) + **tira horizontal del rival en vivo** (`25` o `10` puntos) integrada debajo; colapsa a 1 columna centrada en Solo/Diario (`.game.is-solo`); reemplaza la tira rival por la tira de penales en Muerte Súbita (`.game.sudden`).
- **Rosco de fichas troqueladas:** `25` letras (`LETTERS`, sin K ni W) o `10` letras sorteadas en orden alfabético en Relámpago (`.rosco.is-blitz` con fichas ampliadas). Anillo perimetral de tiempo en bermellón (pasa a ocre en Muerte Súbita y pulsa en peligro). Al centro: Mini-Yo animado (`static/faca-sprite.webp`, spritesheet 8×11 original del repo) sobre sombra suave de papel + globo blanco repetible (`🔊`).
- **Tarjeta de definición + Pista + Comodines:** caja blanca con marco interno de tinta; `#hintLine` muestra máscara tipográfica con guiones y conteo de letras; `#lifelineBar` ofrece pastillas kraft `PISTA (1)` y `CAMBIAR (1)` con estado deshabilitado punteado. En Pausa (`.game.is-paused`) se oculta la definición y cualquier pista activa.
- **Modo compacto teclado iOS (`body.kb-open`):** oculta barra superior, comodines y dock inferior; reduce el rosco a una ficha circular grande de `72px` con borde bermellón para dejar definición, pista e input siempre visibles sobre el teclado.
- **Pantalla Final:** título + sello de modo + banda de hasta 3 medallas troqueladas (`#medalsRow`) + planilla de 1 o 2 columnas con mini-tira de letras + acordeón de repaso + `REVANCHA` / `COMPARTIR` (WhatsApp sin spoilers) / `VOLVER AL LOBBY`.

## 5. Accesibilidad, Superficies de Navegador y Movimiento

- Cada ficha del rosco lleva `role="listitem"` y `aria-label` con estado en español (`en juego`, `correcta`, `incorrecta`, `pendiente`, `sin responder`).
- Superficies de navegador tematizadas: `::selection`, `caret-color: var(--vermilion)`, scrollbars en tonos lino/kraft y `:focus-visible` de `2.5px solid var(--vermilion)`.
- `@media (prefers-reduced-motion: reduce)` desactiva animaciones de pulso, rebote de fichas, entrada de tarjeta y confeti.

## 6. Proveniencia de Assets Raster

| Archivo | Origen / Proveniencia |
|---|---|
| `static/logo-mambapalabra.svg` | Logo vectorial propio de *Mesa de Juego Porteña* (ficha kraft troquelada con `M` y micro-arco de 3 fichitas esmeralda/bermellón/ocre; replicado inline en portada y barra de partida). |
| `static/faca-sprite.webp` | Asset original del repositorio (spritesheet 8×11 del Mini-Yo conductor, conservado sin modificaciones). |
| `_cdn/static/31362222-7018-42b4-aa8d-7554039935b4-mambapalabra-monograma-final.png` | Asset heredado conservado en disco para compatibilidad con `ASSETS_SHA256.json`. |
| `icon-192.png`, `apple-touch-icon.png` | Íconos PWA originales del repositorio, conservados sin modificaciones. |
