# Mambapalabra

Juego del rosco para jugar solo (Desafío del Día o Solo Libre), 1 vs 1 local o 1 vs 1 Online, en formato Clásico (25 letras) o Relámpago (10 letras · 60 s). 522 definiciones con voz generada (Fish Audio). Sin build step: todo corre estático en el navegador.

**En vivo:** https://facundocapello-blip.github.io/Mambapalabra/

## Cómo se publica

GitHub Pages sirve la rama **`production`**. No hay build: se publica lo que está en la rama.

```powershell
git checkout production
git add -A
git commit -m "Produccion: ..."
git push origin production
```

El deploy tarda entre 30 y 60 segundos. Verificar siempre en vivo:

```powershell
(Invoke-WebRequest "https://facundocapello-blip.github.io/Mambapalabra/?v=2" -UseBasicParsing).StatusCode
```

## Estructura

| Archivo | Qué es |
|---|---|
| `index.html` | HTML, motor de juego, audio, voz y sincronización Online (`B1.13.2-MESA-V2`). |
| `styles.css` | Hoja de estilos del sistema visual *Mesa de Juego Porteña*. |
| `game-modes.js` | Módulo UMD puro (navegador + Node) con Desafío del Día, Relámpago, Pista/Cambiar, medallas, texto WhatsApp y persistencia. |
| `tests/game-modes.test.mjs` | Suite unitaria (`node --test tests/game-modes.test.mjs`). |
| `DESIGN.md` | Documentación del sistema de diseño, paleta, tipografía y proveniencia de assets. |
| `fish-bank/` | 522 clips de pregunta (`q0001.mp3`…) y 522 de respuesta (`w0001.mp3`…). |
| `fish-audio/` | Clips fijos: intros, correcto, incorrecto, muerte súbita. |
| `new-audio/` | Voz anterior y clips de desbloqueo de audio. |
| `_cdn/static/` | Logo. |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Íconos de app. |
| `manifest.webmanifest` | Manifest PWA. |
| `*_RELEASE.json` | Metadata de cada banco de audio (versión y alcance). |
| `ASSETS_SHA256.json` | Hashes de los assets. |

## Lo que no hay que romper

- Las carpetas de audio **no se renombran ni se mueven**: el mapa de clips está escrito
  adentro de `index.html`.
- `main` **no tiene el juego**. La copia archivada del build RC6 vive en el repo
  `mambapalabra-staging`, rama `release/rc6-build`, tag `rc6-2026-10-21`.
- El modo Online está activo contra el Supabase MAMBAPALABRA-STAGING (qbzrqinnhrgeqvgtifrt). Si da 503/521, el proyecto está pausado: restaurarlo en Supabase.

## Cómo se verifica

1. Tests unitarios: `node --test tests/game-modes.test.mjs`.
2. Smoke check: `powershell -NoProfile -File qa/smoke.ps1` (HTTP 200, build `B1.13` y assets contra `ASSETS_SHA256.json`).
3. En vivo (`?v=2`): carga el lobby *Mesa de Juego Porteña*, "Jugar local" / "Desafío del Día" arrancan y suenan, consola sin errores.
