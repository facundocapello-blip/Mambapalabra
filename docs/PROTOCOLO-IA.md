# Protocolo de continuidad entre IA

Vale para cualquier herramienta (Claude Code, Codex, Antigravity, OpenCode, Gemini, DSH, ChatGPT)
y para cualquier proyecto de `~/work/proyectos/`. Copia en cada repo: `docs/PROTOCOLO-IA.md`
(para las IA remotas, que no ven `~/work`). Si las dos copias difieren, manda la de `~/work`.

## Reglas fijas
- **Una carpeta por proyecto:** `C:\Users\fcapello\work\proyectos\<proyecto>`. Las copias en Drive,
  Descargas, `Documents\Codex` o `~/.local/share/opencode/worktree` no son fuente.
- **GitHub es la fuente de verdad.** La rama de trabajo es la que figura en `ESTADO.md`
  (Mambapalabra: `production`; el resto: `main`).
- **Instrucciones:** `AGENTS.md` es la única fuente de reglas. `CLAUDE.md` / `GEMINI.md` solo la
  importan. No dupliques reglas en otros archivos.
- **Estado:** `ESTADO.md` es el único estado de traspaso. El bloque "Continuidad" de arriba se
  reescribe en cada sesión; el resto del archivo es historial.

## 1. Antes de tocar nada
1. Confirmar que estás en `~/work/proyectos/<proyecto>` (o en el clon remoto del repo correcto).
   Si hay un `.git` dentro de otro, o la ruta no coincide: **detenerse y preguntar**.
2. `git status -sb` · `git branch --show-current` · `git fetch --all --tags --prune`.
3. Leer `AGENTS.md` y el bloque "Continuidad" de `ESTADO.md`.
4. Si hay cambios sin commitear o "En curso" no está vacío: **no tocarlos**. Listarlos y preguntar
   si se continúan, se guardan en una rama `rescate/AAAAMMDD` o se descartan.
5. Si la rama está atrás: `git merge --ff-only origin/<rama>`. Si no es fast-forward: detenerse.
6. `git branch -r --no-merged` → mencionar ramas abiertas que no figuren en `ESTADO.md`.
7. Si un pedido contradice "Decisiones cerradas" o lo publicado: detenerse y preguntar.

## 2. Mientras trabajás
- Primer commit de la sesión: completar "En curso" en `ESTADO.md` (herramienta, tarea, rama).
- Un cambio chico por commit. Commitear seguido: si se cortan los créditos, lo commiteado sobrevive.
- Conservar lo que funciona; no reconstruir; no revertir decisiones cerradas; no reimplementar
  lo que figure como eliminado; no tocar otros proyectos.
- Recursos gratis cuando se pueda. Pruebas proporcionales al cambio, con comando y resultado real.
- IA remotas (Claude/Codex en la nube): trabajar en rama propia y avisar en `ESTADO.md`; nada de
  push directo a la rama publicada sin OK de Facundo.

## 3. Al terminar (o si se agotan los créditos)
1. Si quedó a medias: commit `WIP: <qué falta>` — nunca dejar cambios sin commitear.
2. Actualizar el bloque "Continuidad" de `ESTADO.md`: fecha, herramienta, rama, commit,
   "Sin commitear: nada", qué se hizo, pruebas reales, errores pendientes, próxima tarea; vaciar
   "En curso".
3. Push solo con autorización. Si se publica: tag `estable-AAAAMMDD` del commit anterior, esperar
   el deploy, verificar la URL HTTPS (HTTP 200, consola sin errores) y anotar el commit desplegado.

## Rollback
- Código: `git revert <sha>` o volver al tag `estable-*` más reciente.
- Ramas borradas: quedan como tags `archivo/<rama>`; restaurar con
  `git push origin archivo/<rama>^{commit}:refs/heads/<rama>`.
