# DESIGN.md — Mambapalabra ("Cabina de Estudio")

> Sistema visual de Mambapalabra (`index.html`, `styles.css`, `game-modes.js`), derivado de `Awesome Design MD` (`references/design-md/spotify/DESIGN.md`) y auditado con `unslop-anything`.

## 1. Identidad y Materialidad

Mambapalabra adopta una estética de **cabina de audio nocturna** (*content-first darkness*): superficies mate en capas de grafito (`#121212` → `#181818` → `#242424`) sin bordes duros ni encandilamiento nocturno, geometría de píldoras completas (`999px`) y círculos táctiles (`50%`), con **verde estudio `#1ED760`** reservado estrictamente para acciones principales, aciertos y foco activo.

- **Superficie base:** `#121212` (escenario profundo mate, `color-scheme: dark`).
- **Tarjetas y paneles:** `#181818` con sombras negras pesadas (`0 10px 28px rgba(0, 0, 0, 0.48)`), sin bordes grises de 1px ni `hover-scale`.
- **Controles interactivos e inputs:** `#242424` (hover `#2E2E2E`), radio píldora (`999px`) o `12px` en inputs de preparación (`font-size: 16px`, `min-height: 46px` para evitar auto-zoom en iOS).

## 2. Tokens de Color (`styles.css`)

| Token | Hex | Uso | Contraste / Nota |
|---|---|---|---|
| `--bg` | `#121212` | Escenario principal | Base nocturna mate |
| `--surface` | `#181818` | Tarjetas, panel diario, definición, filas | Elevación sin bordes |
| `--surface-2` | `#242424` | Inputs, botones secundarios, fichas sin jugar | Superficie táctil |
| `--ink` / `--ink-soft` | `#FFFFFF` / `#E5E5E5` | Títulos, definiciones, letra activa | > 15:1 sobre `--surface` |
| `--mut` | `#B3B3B3` | Subtítulos, estados auxiliares, placeholders | ≥ 7.7:1 sobre `--surface` (WCAG AAA) |
| `--green` / `--on-accent` | `#1ED760` / `#0A0A0A` | CTA principal, aciertos, círculo `BIEN`, foco | 11.5:1 (WCAG AAA) |
| `--bad` | `#F35B68` | Error, alerta de tiempo ≤ 30 s / ≤ 5 s | 6.5:1 con `#0A0A0A` |
| `--pass` | `#FFA42B` | Pasapalabra (pendiente), racha, Muerte Súbita | 10.1:1 con `#0A0A0A` |

## 3. Tipografía

- **Display (títulos, marca, rosco, contadores, botones):** `Bricolage Grotesque` (`600`, `700`, `800`), `font-variant-numeric: tabular-nums` en relojes y contadores.
- **Cuerpo y definiciones:** `DM Sans` (`400`, `500`, `600`, `700`), *sentence case* en etiquetas de formulario sin `text-transform: uppercase` decorativo.

## 4. Componentes y Estados

- **Barra superior:** medallón circular verde `#1ED760` con monograma `M` en `#0A0A0A` (`static/logo-mambapalabra.svg` + SVG inline) + `Mambapalabra` + botones circulares `44×44px` `Ⅱ` (Pausa, oculto en Online y lobby) y `≡` (Menú sin emojis).
- **Lobby (Cabina de Estudio + Paso 2):** tarjeta protagonista **Desafío del Día** en `#181818` con **Mini-Yo saludando dentro de un aro verde de rosco** (`.daily-host-stage`, saludo único respetando `prefers-reduced-motion`) y píldora verde `JUGAR HOY`, seguida de 3 filas uniformes (`72px`, chevron `›`) para `1 vs 1 Local`, `1 vs 1 Online` (con badge `Activa` si hay sala recuperable) y `Solo Libre` (badge de récord solo cuando existe). Paso 2 (`#lobbySetup`) con encabezado `1fr auto 1fr` (título centrado al píxel), cierre con `Escape`, flujo Online separado Host vs Guest, Clásico 25 / Relámpago 10, tiempo y switch de comodines.
- **Rosco + Centro simétrico (`.rosco-center.has-host`):**
  - **En el medio:** **Mini-Yo animado** (`static/faca-sprite.webp`) centrado en `left: 50%`.
  - **Arriba de Mini-Yo, centrado en `left: 50%`:** círculo de letra activa (`48×48px`, `38×38px` en pantallas `≤ 700px` de alto) con la letra centrada óptica y geométricamente + micro-badge circular de repetir audio en la esquina inferior derecha (en regla `CONTIENE`, pasa a pastilla centrada `CONTIENE` + letra).
- **Abajo del rosco (`.stage-metrics`):**
  - **Izquierda (`#hudTimeOrb`):** círculo de `60×60px` (`52px` en pantallas cortas) con borde `#1ED760` (pasa a `#F35B68` en peligro) mostrando segundos restantes en vivo (`SEG`).
  - **Centro (`#hudTurnPill`):** nombre del jugador en turno + pastilla de racha cuando ≥ 2.
  - **Derecha (`#hudCorrectOrb`):** círculo verde `#1ED760` con tinta `#0A0A0A` mostrando palabras correctas (`BIEN`).
- **Planilla superior 1v1 (`.status`):** compacta con ambos jugadores + tira horizontal del rival en vivo; en Solo/Diario la planilla duplicada se oculta para maximizar el rosco.
- **Modo compacto teclado iOS (`body.kb-open`):** oculta barra superior, `.stage-metrics`, comodines y dock inferior; reduce el rosco a ficha circular `68×68px` centrada.

## 5. Accesibilidad y Movimiento

- Todos los inputs tienen `<label>` o `aria-label` explícito (`#textAnswer`, `#roomCodeInput`) y `font-size: 16px`.
- Controles táctiles primarios y de barra ≥ `44×44px`; `:focus-visible` de `2.5px solid #1ED760`.
- `@media (prefers-reduced-motion: reduce)` desactiva pulsos, rebotes de fichas, transiciones y confeti.

## 6. Proveniencia de Assets

| Archivo | Origen / Proveniencia |
|---|---|
| `static/logo-mambapalabra.svg` | Medallón circular `#1ED760` + `M` en `#0A0A0A` de *Cabina de Estudio*. |
| `static/faca-sprite.webp` | Asset original del repositorio (spritesheet 8×11 del Mini-Yo conductor, conservado sin modificaciones). |
| `_cdn/static/31362222-7018-42b4-aa8d-7554039935b4-mambapalabra-monograma-final.png` | Asset heredado conservado en disco para compatibilidad con `ASSETS_SHA256.json`. |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Íconos PWA generados para *Cabina de Estudio* (medallón verde `M` rodeado por 25 puntos del rosco sobre `#121212`, hashes actualizados en `ASSETS_SHA256.json`). |
