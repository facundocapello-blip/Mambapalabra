---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface Brief — Mambapalabra (`index.html`)

- **Scope:** Full single-page web game (`index.html`: Lobby, Partida 1v1 / Solo / Diario / Relámpago, Muerte Súbita y Pantalla Final).
- **Visitor Mode:** `experience`
- **Build Path:** `code-led` anchored to approved decision comp `.impeccable/mocks/decision/model-pick.png` (image quota unavailable for additional comp variations; decision comp serves as north-star critique reference).
- **Audience & Job:** Parejas y amigos jugando 1 vs 1 en el celular (local u online) + jugadores individuales en partidas rápidas (Desafío del Día o Rosco Libre).

## Direction contract

**THESIS:** Mambapalabra abandona la estética oscura de app utilitaria y el estudio TV 3D genérico para convertirse en una *Mesa de Juego Porteña*: un tablero físico cálido y luminoso de fichas troqueladas sobre papel lino, donde el duelo mano a mano y el humor del Mini-Yo son protagonistas.

**OWN-WORLD:** Fondo de papel lino cálido soleado (`#F3E9D8` / `#EFE3CF`) con tinta editorial negra (`#17171A`), tarjetas en blanco hueso (`#FAF7F1`) con bordes nítidos de 1.5–2 px sin sombras borrosas, fichas circulares troqueladas en cartón crema (`#E8DBC4`), esmeralda (`#179660`), bermellón (`#DE4231`) y ocre (`#E5A016`), tipografía display condensada expresiva (*Bricolage Grotesque* o display editorial geométrica de alto carácter) + numerales tabulares nítidos para los relojes.

**STORY:** Al abrir el enlace el jugador siente de inmediato que está frente a un juego de mesa vivo y listo para jugar en 3 segundos: puede lanzar el Desafío del Día compartible, armar un duelo 1v1 Clásico o Relámpago con comodines, ver al rival avanzar en vivo en la planilla y cerrar cada partida con medallas y revancha inmediata.

**FIRST VIEWPORT:** En móvil vertical (390×844), el Lobby abre en formato **Tapa de 4 Fichas** sin formularios: logo SVG kraft `M` con micro-arco de 3 fichitas (`74px`) + título `MAMBAPALABRA`, ficha protagonista bermellón del **Desafío del Día** con sello de fecha y CTA hueso, grilla 2×1 de fichas papel hueso (**1 vs 1 Local** y **1 vs 1 Online**), y tira kraft **Solo Libre** con récord personal. Al tocar Local, Online o Solo se abre el paso 2 (`#lobbySetup`) con botón `← Modos` y los controles de nombres, Clásico 25 / Relámpago 10, tiempo y switch de Comodines. En partida, coincide con `.impeccable/mocks/decision/model-pick.png`: barra superior con monograma SVG `M` Micro-Rosco + pausa/menú; planilla de duelo 1v1 con ambos marcadores y tira horizontal de 25 (o 10) puntos mostrando el avance en vivo del rival; rosco central de fichas troqueladas con el Mini-Yo animado y su globo de letra repetible; tarjeta blanca con la definición; 2 pastillas kraft de comodines (`PISTA`, `CAMBIAR`); input de texto limpio y dock táctil inferior (`RESPONDER` bermellón + `PASAPALABRA` crema delineado).

**FORM:** Mesa de Juego Porteña (`seed:cc6c71357cfe11ce`) + portada *Tapa de 4 Fichas* + Logo Micro-Rosco (`seed:d32dfdc3fde4c260`, opción 2 elegida por el usuario).

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
