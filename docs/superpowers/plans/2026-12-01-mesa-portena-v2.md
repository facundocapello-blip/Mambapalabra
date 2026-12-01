# Mambapalabra v2 — "Mesa de Juego Porteña" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign Mambapalabra's complete UI into the warm sunlit tabletop identity (*Mesa de Juego Porteña*, anchored to `.impeccable/mocks/decision/model-pick.png`) and ship 4 new gameplay mechanics (Solo + Daily Challenge, 10-letter Relámpago Blitz, optional Pista/Cambiar lifelines, and live 1v1 rival progress strip + post-match medals & WhatsApp sharing) without breaking iOS Safari audio, voice recognition, or Supabase Online multiplayer.

**Architecture:** Preserve the zero-build static GitHub Pages architecture. Extract pure, deterministic gameplay rules (Daily PRNG draw, Blitz letter selection, Hint mask, Swap question selector, Medal evaluator, WhatsApp share builder, and Daily/Solo `localStorage` stores) into a UMD browser+Node module `game-modes.js` tested with `node --test`. Move the complete *Mesa de Juego Porteña* stylesheet into `styles.css`, and update `index.html` to mount the new Lobby, Game, and End Screen DOM and wire all modes, lifelines, rival strip, pause clue-masking, and Online state serialization.

**Tech Stack:** Vanilla HTML5, CSS3, ES2022 JS (no bundler/framework), Node.js v24 built-in `node:test` for unit tests, Supabase JS v2 (existing Online room edge function), GitHub Pages static hosting, PowerShell `qa/smoke.ps1`.

**Spec:** `docs/superpowers/specs/2026-12-01-mesa-portena-v2-design.md` (companion docs: `PRODUCT.md`, `.impeccable/surfaces/index-html.md`, `.impeccable/mocks/decision/model-pick.png`).

---

## Global Constraints

- Develop strictly on a new branch `feature/mesa-portena-v2` branched from `production`; do NOT modify `production`, `main`, or `qa/b112-guest-voice-handoff`.
- Never move, rename, or recompress anything inside `fish-bank/`, `fish-audio/`, or `new-audio/`; keep `ASSETS_SHA256.json` intact unless a tracked asset changes.
- Preserve the 25-letter alphabet (`LETTERS` without `K` or `W`) and all 522 definitions.
- Preserve the Mini-Yo sprite (`static/faca-sprite.webp`, 8×11 sheet) and M monogram (`_cdn/static/31362222-7018-42b4-aa8d-7554039935b4-mambapalabra-monograma-final.png`).
- Keep `mambapalabra-version` meta containing `B1.13` (e.g. `B1.13.2-MESA-V2`) so `qa/smoke.ps1` passes without breaking existing release checks.
- Every start button (`#dailyStartBtn`, `#startBtn`, `#soloStartBtn`, `#createOnlineBtn`, `#joinOnlineBtn`) must call `primeAV()` / `unlockAudio()` directly inside the user click gesture for iOS Safari audio unlock.
- All rosco letter chips keep `role="listitem"`, descriptive `aria-label`, WCAG AA contrast (≥ 4.5:1 text, ≥ 3:1 UI/chips), and `prefers-reduced-motion` support.
- Zero build step: every file (`index.html`, `styles.css`, `game-modes.js`) must load cleanly over plain static HTTP.

## Review Focus

1. **Invite link `?sala=ABCDEF` with tabbed Lobby:** A guest opening `?sala=ABCDEF` must automatically activate the Online tab, reveal the Join input, pre-fill the 6-char code, and never leave the invite form hidden behind the default Local tab. *(Verified in Task 4.)*
2. **Daily Challenge local date boundary & replay lock:** Finishing the Daily Challenge at 23:55 local time (UTC-3) must key `mamba:daily:v1` by local `YYYY-MM-DD` (not UTC tomorrow), lock replays for that local day, and draw deterministically without touching `mamba:questionRotation:v2`. *(Pinned by unit tests in Tasks 1 & 2, UI verified in Task 4.)*
3. **Swap (`↻ Cambiar`) when no unused audio-backed alternative exists:** If all pool entries for a letter are already used in the match or lack valid audio in `NEW_VOICE_AUDIO`, Swap must return `null`, show a toast, and leave `lifelines.swap` untouched without corrupting `turnState`. *(Pinned by unit test in Task 1, UI verified in Task 5.)*
4. **Online backward compatibility & Relámpago 1v1 Sudden Death:** Hydrating a legacy `game_state` missing `format`, `totalSeconds`, `lifelines`, or medal counters must default safely (`classic`, `150`, `lifelinesEnabled: false`, zeroed stats) with no `NaN` timers; and a 1v1 Relámpago tie must enter 15 s Sudden Death with lifelines disabled and rival strip hidden. *(Pinned by unit test in Task 2 and integration check in Task 5.)*
5. **Hint (`💡 Pista`) on short words (≤ 3 chars), accents, and multi-word answers:** `formatHintMask("Ñu")` or `formatHintMask("Río")` must never reveal the full answer (show first letter + underscores + length only), while normal words like `"Meridiano"` or `"Buen día"` reveal first + last letters and preserve spaces (`M _ _ _ _ _ _ _ O · 9 letras`). *(Pinned by unit tests in Task 1.)*

---

## File Structure

| Path | Action | Responsibility |
|---|---|---|
| `game-modes.js` | Create | Zero-dependency UMD module (`window.MambaModes` / `module.exports`): deterministic daily date key & PRNG draw, Relámpago 10-letter sorted draw, Hint mask generator, Swap candidate selector, Medal evaluator, WhatsApp share text formatter, Solo & Daily `localStorage` stores, legacy Online state normalizer. |
| `tests/game-modes.test.mjs` | Create | Automated unit test suite (`node --test`) verifying every pure function and all Review Focus edge cases. |
| `styles.css` | Create | Complete *Mesa de Juego Porteña* stylesheet (sunlit linen tabletop, kraft tokens, editorial ink borders, Lobby tabs + Daily card, Scorepad + Live Rival Strip, Die-cut Rosco for 25 & 10 letters, Definition + Hint, Lifelines, iOS Keyboard Compact, Sudden Death, End Screen Medals). |
| `index.html` | Modify | Link `styles.css` and `game-modes.js`, remove old inline dark `<style>`, update Lobby/Game/End HTML structure, wire all 4 new gameplay mechanics, pause clue masking, return-to-lobby, and Online settings/state parity. |
| `DESIGN.md` | Create (Task 6) | Durable design-system record generated after Impeccable finish review against `.impeccable/mocks/decision/model-pick.png`. |

---

### Task 1: Branch Setup & Core Pure Mechanics (`game-modes.js` Part 1)

**Files:**
- Create: `game-modes.js`
- Test: `tests/game-modes.test.mjs`

**Interfaces:**
- Produces (exported on `window.MambaModes` and `module.exports`):
  - `localDateKey(date?: Date) -> string` (`"YYYY-MM-DD"` in local timezone)
  - `hashSeed(str: string) -> number` (32-bit unsigned FNV-1a)
  - `mulberry32(seed: number) -> () => number`
  - `buildDailyRosco(dateKey: string, letters: string[], pool: Array, hasAudio?: (q) => boolean) -> Array<RoscoItem>` (25 deterministic items, never touches rotation storage)
  - `pickBlitzLetters(letters: string[], count?: number, rng?: () => number) -> string[]` (10 unique letters sorted in `letters` order)
  - `formatHintMask(answer: string) -> { masked: string, letterCount: number }`
  - `pickSwapCandidate(letter: string, pool: Array, usedAnswers: Set<string>, normalize: (s: string) => string, hasAudio?: (q) => boolean, rng?: () => number) -> Array | null`

- [ ] **Step 1: Create and switch to `feature/mesa-portena-v2` from `production` and update `ESTADO.md` "En curso"**

Run:
```powershell
git checkout -b feature/mesa-portena-v2
```
Update `En curso` line in `ESTADO.md` to note branch `feature/mesa-portena-v2` and task `"Rediseño Mesa de Juego Porteña + 4 mecánicas nuevas"`. Commit the approved design docs (`PRODUCT.md`, `.impeccable/surfaces/index-html.md`, `docs/superpowers/specs/2026-12-01-mesa-portena-v2-design.md`, `docs/superpowers/plans/2026-12-01-mesa-portena-v2.md`, `ESTADO.md`).

- [ ] **Step 2: Write failing unit tests for Daily draw, Blitz draw, Hint mask, and Swap selector in `tests/game-modes.test.mjs`**

Include tests asserting:
1. `localDateKey(new Date(2026, 11, 1, 23, 55, 0))` returns `"2026-12-01"` regardless of UTC offset.
2. `buildDailyRosco("2026-12-01", LETTERS_25, samplePool)` returns identical 25 items across repeated calls, produces different picks for `"2026-12-02"`, excludes `K` and `W`, and skips items where `hasAudio(q)` is `false`.
3. `pickBlitzLetters(LETTERS_25, 10, deterministicRng)` returns 10 unique letters in canonical `LETTERS_25` alphabetical order (with `Ñ` after `N`).
4. `formatHintMask("Meridiano")` returns `{ masked: "M _ _ _ _ _ _ _ O", letterCount: 9 }`; `formatHintMask("Río")` returns `{ masked: "R _ _", letterCount: 3 }` (never reveals last letter on length ≤ 3); `formatHintMask("Ñu")` returns `{ masked: "Ñ _", letterCount: 2 }`; `formatHintMask("Buen día")` preserves the space (`"B _ _ _  _ _ A"`, `letterCount: 7`).
5. `pickSwapCandidate("A", pool, usedSet, norm, hasAudio, rng)` excludes already-used answers and audio-less items, returning a valid unused entry or `null` when exhausted.

- [ ] **Step 3: Run tests to verify they fail**

Run: `node --test tests/game-modes.test.mjs`
Expected: FAIL (`Cannot find module '../game-modes.js'`).

- [ ] **Step 4: Implement UMD module `game-modes.js` Part 1**

Implement `localDateKey`, `hashSeed`, `mulberry32`, `buildDailyRosco`, `pickBlitzLetters`, `formatHintMask`, and `pickSwapCandidate` inside an IIFE that attaches `MambaModes` to `globalThis` in browsers and exports via `module.exports` in Node. Ensure `buildDailyRosco` constructs `{ letter, answer, clue, aliases, rule, state, index, hintShown: false }` matching `index.html`'s `makePlayer` item shape.

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/game-modes.test.mjs`
Expected: PASS (all 5 test suites green).

- [ ] **Step 6: Commit Task 1**

```powershell
git add game-modes.js tests/game-modes.test.mjs
git commit -m "feat: add pure game-modes core (daily draw, blitz, hint mask, swap)"
```

---

### Task 2: Medals Evaluator, WhatsApp Share Builder, Storage Stores & Online Normalizer (`game-modes.js` Part 2)

**Files:**
- Modify: `game-modes.js`
- Test: `tests/game-modes.test.mjs`

**Interfaces:**
- Consumes: `localDateKey` from Task 1.
- Produces (added to `MambaModes`):
  - `shouldFlagTrailedBy3(p0: PlayerState, p1: PlayerState) -> { p0Trailed: boolean, p1Trailed: boolean }` (only evaluates after `p0.turnsTaken >= 1 && p1.turnsTaken >= 1`)
  - `evaluateMedals(gameSnapshot: object, winnerIndex: number | null) -> Array<{ id: string, icon: string, label: string, owner?: string }>` (max 3 prioritized medals: `perfect`, `sudden`, `comeback`, `streak`, `fast`, `nopass`, `pure`)
  - `buildShareText(params: { mode, format, dailyKey, players, winnerIndex, medals, totalSeconds, dailyStreak, url }) -> string` (WhatsApp-ready emoji grid `🟩`/`🟥`/`🟨` with zero answer spoilers)
  - `normalizeOnlineState(st: object) -> object` (fills safe defaults for legacy Online rooms: `mode: "online"`, `format: "classic"`, `totalSeconds: 150`, `lifelinesEnabled: false`, per-player `lifelines`, `maxStreak`, `passCount`, `turnsTaken`, `everTrailedBy3`, `lifelinesUsed`, `hintShown`)
  - `recordSoloBest(storage, format: "classic"|"blitz", entry: { correct, total, timeUsedMs, totalSeconds, lifelinesUsed, dateKey }) -> { record, isNewBest }` (`mamba:soloRecords:v1`)
  - `getSoloBest(storage, format) -> object | null`
  - `recordDailyResult(storage, dateKey: string, entry: { correct, wrong, pending, timeUsedMs, states, medals }) -> { entry, currentStreak, bestStreak }` (`mamba:daily:v1`, increments consecutive local day streak, ignores duplicate write for same `dateKey`)
  - `getDailyState(storage, todayKey: string) -> { todayEntry, currentStreak, bestStreak }`

- [ ] **Step 1: Add failing unit tests to `tests/game-modes.test.mjs`**

Assert:
1. `evaluateMedals` prioritizes up to 3 medals in exact spec order; grants `comeback` only when `everTrailedBy3 === true` (and helper `shouldFlagTrailedBy3(p0, p1)` returns `false` when `turnsTaken[1] === 0` even if `p0.correct === 4`); grants `streak` at ≥ 5 in `classic` and ≥ 4 in `blitz`; grants `pure` only when `lifelinesEnabled && lifelinesUsed === 0` and player won (or ≥ 70% in solo).
2. `buildShareText` for `daily` outputs `MAMBAPALABRA · Desafío del Día (01/12)`, score + time + streak, 25 emoji tiles (`🟩`/`🟥`/`🟨`), URL, and never includes any `item.answer`. For `local`/`online` outputs both player names, format tag, scores, medals, and both emoji strips.
3. `normalizeOnlineState` upgrades a legacy room snapshot lacking `format`, `totalSeconds`, `lifelinesEnabled`, and player counters without throwing or creating `NaN`.
4. `recordSoloBest` ranks higher `correct` first, breaks ties by lower `timeUsedMs`, and keeps `classic` and `blitz` separate.
5. `recordDailyResult` computes consecutive streak across `"2026-11-30"` → `"2026-12-01"`, resets streak to `1` after a gap, and refuses to overwrite an existing entry for the same `dateKey`.

- [ ] **Step 2: Run tests to verify new tests fail**

Run: `node --test tests/game-modes.test.mjs`
Expected: FAIL (new functions undefined).

- [ ] **Step 3: Implement Part 2 helpers in `game-modes.js`**

Add `shouldFlagTrailedBy3`, `evaluateMedals`, `buildShareText`, `normalizeOnlineState`, `getSoloBest`, `recordSoloBest`, `getDailyState`, and `recordDailyResult` to `game-modes.js` and expose them on `MambaModes`.

- [ ] **Step 4: Run tests to verify all pass**

Run: `node --test tests/game-modes.test.mjs`
Expected: PASS (all Task 1 + Task 2 tests green).

- [ ] **Step 5: Commit Task 2**

```powershell
git add game-modes.js tests/game-modes.test.mjs
git commit -m "feat: add medals, WhatsApp share formatter, solo/daily stores and online normalizer"
```

---

### Task 3: *Mesa de Juego Porteña* Visual System (`styles.css`) & Semantic DOM Shell (`index.html`)

**Files:**
- Create: `styles.css`
- Modify: `index.html:1-510`

**Interfaces:**
- Produces:
  - CSS custom properties and component classes in `styles.css` matching `.impeccable/mocks/decision/model-pick.png` (`--paper: #F3E9D8`, `--card: #FAF7F1`, `--kraft: #E8DBC4`, `--ink: #17171A`, `--mut: #5A5349`, `--emerald: #179660`, `--vermilion: #DE4231`, `--ochre: #E5A016`).
  - Stable DOM IDs preserved for existing JS (`#lobby`, `#game`, `#endScreen`, `#name1`, `#name2`, `#swapNamesBtn`, `#timerSelect`, `#startBtn`, `#createOnlineBtn`, `#showJoinBtn`, `#resumeOnlineBtn`, `#onlinePanel`, `#onlineName`, `#joinRow`, `#roomCodeInput`, `#joinOnlineBtn`, `#roomInfo`, `#roomCode`, `#roomInviteLink`, `#roomStatus`, `#onlineError`, `#activeName`, `#activeMeta`, `#scoreName1`, `#scoreName2`, `#scoreMamba`, `#scoreFacu`, `#wrongMamba`, `#wrongFacu`, `#streak1`, `#streak2`, `#timer1`, `#timer2`, `#suddenStrip`, `#matchPointBanner`, `#cardMamba`, `#cardFacu`, `#roscoMamba`, `#roscoFacu`, `#centerMamba`, `#centerFacu`, `#transcript`, `#micBtn`, `#passBtn`, `#repeatBtn`, `#questionText`, `#textAnswer`, `#sendTextBtn`, `#winnerText`, `#winnerSub`, `#finalName1`, `#finalName2`, `#finalMamba`, `#finalFacu`, `#finalStats1`, `#finalStats2`, `#finalRosco1`, `#finalRosco2`, `#historyLine`, `#reviewBox`, `#reviewList`, `#playAgainBtn`, `#pauseGame`, `#soundBtn`, `#spicyBtn`, `#musicBtn`, `#fxBtn`, `#restartBtn`).
  - New DOM IDs for v2 features:
    - Lobby: `#dailyCard`, `#dailyDateBadge`, `#dailyStatusText`, `#dailyStreakBadge`, `#dailyStartBtn`, `#dailyShareBtn`, `#dailyReviewBtn`, `.mode-tabs` (`[data-mode-tab="local|online|solo"]`), `#tabLocal`, `#tabOnline`, `#tabSolo`, `#localFormatGroup`, `#localLifelinesToggle`, `#onlineFormatGroup`, `#onlineTimerWrap`, `#onlineTimerSelect`, `#onlineLifelinesToggle`, `#soloName`, `#soloFormatGroup`, `#soloTimerWrap`, `#soloTimerSelect`, `#soloLifelinesToggle`, `#soloRecordLine`, `#soloStartBtn`.
    - Game: `#backToLobbyMenuBtn`, `#rivalStripWrap`, `#rivalStripLabel`, `#rivalStripDots`, `#hintLine`, `#lifelineBar`, `#hintBtn`, `#hintCount`, `#swapBtn`, `#swapCount`.
    - End Screen: `#endBadge`, `#medalsRow`, `#shareResultBtn`, `#backToLobbyBtn`.

- [ ] **Step 1: Read Impeccable craft floor (`C:\Users\fcapello\.agents\skills\impeccable\reference\craft-floor.md`) before writing UI code**

Read `craft-floor.md` to ensure full compliance with Impeccable's quality floor before creating `styles.css` and updating `index.html`.

- [ ] **Step 2: Create `styles.css` implementing *Mesa de Juego Porteña***

Author `styles.css` faithfully matching `.impeccable/mocks/decision/model-pick.png`:
- Sunlit linen background (`#F3E9D8` with subtle diagonal light gradient `#EFE3CF` → `#F6EFE2`), crisp ink typography (`#17171A`, `Bricolage Grotesque` + `Inter`), tabular numerals on timers/scores.
- Top bar with kraft M badge + `MAMBAPALABRA` + circular outlined `Ⅱ` Pause and `≡` Menu buttons.
- Lobby: compact header, highlighted **Desafío del Día** card with date stamp & streak badge, tactile 3-tab switcher (`1 vs 1 Local` / `Online` / `Solo Libre`), segmented `Clásico 25 / Relámpago 10` selector, tactile `Comodines ON/OFF` switch, vermilion primary CTA buttons with crisp press feedback.
- Game screen: printed white scorepad card with dual columns (`.game.is-solo` collapses cleanly to 1 centered column), active vermilion border, integrated live rival progress dot strip (`.rival-strip`), circular die-cut cardboard rosco (`.letter-chip` in kraft `#E8DBC4`, `.correct` emerald, `.wrong` vermilion, `.pending` ochre, `.current` raised vermilion; `.rosco.is-blitz` supports larger 10-letter chips), center Mini-Yo + warm white speech bubble (`🔊`), printed clue card with `.hint-line`, kraft pill lifeline buttons (`#lifelineBar`), paper text input row, and bold vermilion `RESPONDER` + ink-outlined cream `PASAPALABRA` dock.
- iOS virtual keyboard compact mode (`body.kb-open`) restyled in warm linen/paper palette keeping clue + hint + input visible.
- End Screen: medal badge strip (`.medals-row`), 1- or 2-column result cards (`.end.is-solo`), share button, review accordion, `REVANCHA` + `VOLVER AL LOBBY`.
- Full `@media (prefers-reduced-motion: reduce)` and high-contrast focus outlines (`:focus-visible`).

- [ ] **Step 3: Update `index.html` head + body markup**

- Update `<meta name="theme-color" content="#F3E9D8">` and `<meta name="mambapalabra-version" content="B1.13.2-MESA-V2">`.
- Replace inline `<style>...</style>` with `<link rel="stylesheet" href="styles.css?v=2" />`.
- Include `<script src="game-modes.js?v=2"></script>` before the main inline `<script>`.
- Update `#lobby`, `.top`, `#game`, and `#endScreen` HTML to add the new semantic containers while keeping all existing IDs intact.

- [ ] **Step 4: Verify page loads cleanly with zero syntax/console errors in local HTTP check**

Serve the workspace locally (e.g. `python -m http.server 8123` or Node one-liner) and verify HTTP 200 on `index.html`, `styles.css`, and `game-modes.js`, plus verify `qa/smoke.ps1 -Base http://127.0.0.1:8123/ -Sample 5` passes.

- [ ] **Step 5: Commit Task 3**

```powershell
git add styles.css index.html
git commit -m "feat(ui): implement Mesa de Juego Portena design system and v2 DOM shell"
```

---

### Task 4: Wire Lobby Modes, Daily Card, Invite Auto-Tab, Pause Clue Masking & Return to Lobby (`index.html`)

**Files:**
- Modify: `index.html` (DOM `els` map, prefs load/save, Lobby tab controller, Daily card renderer, Pause & Return-to-Lobby handlers, `?sala=` boot handler)

**Interfaces:**
- Consumes: `MambaModes.localDateKey`, `MambaModes.getDailyState`, `MambaModes.getSoloBest`, `MambaModes.buildShareText`.
- Produces:
  - `selectLobbyTab(tab: "local"|"online"|"solo")`
  - `refreshLobbyCards()` (updates Daily Challenge card status/streak and Solo Libre personal best line)
  - `returnToLobby(confirmIfActive?: boolean)` (cleanly stops timers, recognition, host speech, and Supabase channel; returns to `#lobby` and calls `refreshLobbyCards()`)
  - `getLobbySettings(tab)` -> `{ format: "classic"|"blitz", seconds: number, lifelines: boolean }`

- [ ] **Step 1: Register all new DOM references in `els` and persist preferences in `PREFS_KEY`**

Extend `loadPrefs()` / `savePrefs()` to persist `soloName`, `localFormat`, `localLifelines`, `onlineFormat`, `onlineSeconds`, `onlineLifelines`, `soloFormat`, `soloSeconds`, and `soloLifelines` safely without breaking existing saved `mamba:prefs:v1`.

- [ ] **Step 2: Implement `selectLobbyTab()`, format/timer visibility sync, and `?sala=` invite auto-tab**

- Clicking any `.mode-tab` updates `aria-selected` and toggles `#tabLocal`, `#tabOnline`, `#tabSolo`.
- Selecting `Relámpago (10 · 60 s)` hides the `120–200 s` timer `<select>` in that tab; selecting `Clásico (25)` reveals it.
- On boot, when `?sala=ABCDEF` is present, call `selectLobbyTab("online")` BEFORE `els.showJoin.click()` so the guest lands directly on the pre-filled Join form.

- [ ] **Step 3: Implement `refreshLobbyCards()` for Desafío del Día and Solo Libre**

- Render today's formatted date badge (`1 DIC`) and `🔥 N días` streak when `currentStreak > 0`.
- If `todayEntry` exists in `mamba:daily:v1`, hide `#dailyStartBtn`, show `#dailyShareBtn` + `#dailyReviewBtn` + today's score summary (`21/25 · 01:48`). Otherwise show `#dailyStartBtn` (`JUGAR HOY`).
- Update `#soloRecordLine` with `getSoloBest(localStorage, currentSoloFormat)` (`Mejor marca: 22/25 · 01:18` or `Todavía sin récord en este formato`).

- [ ] **Step 4: Implement `returnToLobby()` and Pause clue masking**

- In `toggleGamePause()`, when `game.paused === true`, add class `.is-paused` to `#game` (or set `#questionText` to `"Partida en pausa."` and hide `#hintLine`) and restore `currentItem().clue` (and hint if `item.hintShown`) on resume.
- Hide `#restartBtn` when `game.mode === "daily"`.
- Wire `#backToLobbyMenuBtn` and `#backToLobbyBtn` to `returnToLobby()`. If a Daily Challenge is in progress and uncompleted, prompt `"¿Salir del Desafío del Día? Este intento no se guardará."` before leaving.

- [ ] **Step 5: Run unit tests + verify JS syntax cleanly**

Run: `node --test tests/game-modes.test.mjs` and extract/syntax-check the inline `<script>` of `index.html` with `node --check`.
Expected: PASS, 0 syntax errors.

- [ ] **Step 6: Commit Task 4**

```powershell
git add index.html
git commit -m "feat: wire v2 lobby tabs, daily card, invite auto-tab, pause mask and lobby return"
```

---

### Task 5: Wire Solo/Daily/Relámpago Gameplay, Comodines (Pista & Cambiar), Live Rival Strip & Online Parity (`index.html`)

**Files:**
- Modify: `index.html` (`makePlayer`, `newGame`, `renderRoscos`, `renderTimers`, `syncUI`, `submitAnswer`, `doPass`, `handleTimeUp`, `finishOrSudden`, `onlineState`, `onlineHydrate`, `handleRoom`, `createOnlineRoom`, `onlineRematch`, `fitMobileRing`, button listeners)

**Interfaces:**
- Consumes: `MambaModes.buildDailyRosco`, `MambaModes.pickBlitzLetters`, `MambaModes.formatHintMask`, `MambaModes.pickSwapCandidate`, `MambaModes.shouldFlagTrailedBy3`, `MambaModes.normalizeOnlineState`.
- Produces:
  - `startSoloGame(kind: "solo"|"daily")` (calls `primeAV()` directly from click handler, builds 1-player `game` with `mode: kind`, starts countdown/intro/turn)
  - `useHintLifeline()` (validates `ANSWERING` + `lifelines.hint > 0` + `!item.hintShown`, computes mask, reveals `#hintLine`, syncs Online)
  - `useSwapLifeline()` (validates `ANSWERING` + `lifelines.swap > 0`, calls `pickSwapCandidate`, replaces item, decrements swap, prefetches audio, restarts `turnPrompt()` without switching player, syncs Online)
  - `renderRivalStrip()` (updates `#rivalStripDots` in 1v1 showing the non-active player's live item states; hides in Solo, Daily, and Sudden Death)

- [ ] **Step 1: Upgrade `makePlayer()`, `newGame()`, `renderRoscos()`, and `fitMobileRing()` for variable letter counts (25 or 10) and 1-player mode**

- `newGame({ mode, format, names, seconds, lifelinesEnabled, dailyKey })`:
  - For `format === "blitz"`, draw shared 10 letters via `pickBlitzLetters(LETTERS, 10)` once so both 1v1 players get the exact same 10 letters with distinct definitions.
  - For `mode === "daily"`, build 1 player using `buildDailyRosco(dailyKey, LETTERS, ACTIVE_QUESTION_POOL, hasFishAudio)` with `seconds = 150`, `lifelinesEnabled = false`.
  - Initialize per-player `lifelines: { hint: lifelinesEnabled ? 1 : 0, swap: lifelinesEnabled ? 1 : 0 }`, `maxStreak: 0`, `passCount: 0`, `turnsTaken: 0`, `everTrailedBy3: false`, `lifelinesUsed: 0`, `initialTimeMs: seconds * 1000`.
- `renderRoscos()` iterates `game.players[idx].items` (not global `LETTERS`), sets `.is-blitz` when `items.length <= 12`, and `fitMobileRing()` scales `--chip-size` cleanly for 10 vs 25 letters.
- `renderTimers()` uses `game.totalSeconds * 1000` (not `#timerSelect.value`) and guards `game.players[1]` when `game.players.length === 1`.

- [ ] **Step 2: Adapt turn transitions (`submitAnswer`, `doPass`, `handleTimeUp`, `finishOrSudden`) for Solo/Daily & medal counters**

- Track `pl.maxStreak = Math.max(pl.maxStreak, pl.okStreak)` on correct answers and `pl.passCount++` on pass.
- Increment `pl.turnsTaken++` when a turn ends (wrong, pass, time up, or finished).
- In 1v1, after a turn ends, evaluate `shouldFlagTrailedBy3(p0, p1)` and flag `everTrailedBy3` on any trailing player.
- When `game.players.length === 1` (`solo` / `daily`), on wrong/pass stay on player `0` if `currentItem()` exists, otherwise call `finishGame()` directly (never enter Sudden Death in 1-player mode).
- Update `computeMatchPointText()` to check `activeP.items.length - 1` instead of hardcoded `24` (and return `""` in 1-player mode).

- [ ] **Step 3: Implement `useHintLifeline()`, `useSwapLifeline()`, and `renderRivalStrip()`**

- Bind `#hintBtn` and `#swapBtn` clicks; disable both whenever `!game || game.over || game.suddenDeath || !game.lifelinesEnabled || !isMyOnlineTurn() || isLocalPaused() || game.turnState !== TURN_STATE.ANSWERING` (plus per-button remaining count `<= 0`, and `#hintBtn` when `currentItem()?.hintShown`).
- In `syncUI()`, render `#hintLine` from `formatHintMask(item.answer)` whenever `item.hintShown` is `true`, hide otherwise.
- In `syncUI()`, toggle `.is-solo` on `#game`, call `renderRivalStrip()` in 1v1 (showing the rival's name + live colored dots for every item in the rival's rosco), and hide `#rivalStripWrap` in Solo/Daily/Sudden Death.

- [ ] **Step 4: Wire Online `settings` (`seconds`, `format`, `lifelines`) and `normalizeOnlineState()`**

- In `createOnlineRoom()`, send `settings: { seconds, format, lifelines }` from the Online tab controls.
- In `handleRoom()` and `onlineRematch()`, read `row.game_state?.settings` to initialize `newGame(...)` with the chosen format, timer, and lifelines.
- In `onlineState()`, serialize `mode`, `format`, `totalSeconds`, `lifelinesEnabled`, and full `players` (including `lifelines`, `hintShown`, and medal counters).
- In `onlineHydrate()`, pass incoming state through `MambaModes.normalizeOnlineState(st)` before assigning `game`.

- [ ] **Step 5: Wire Lobby start buttons (`#dailyStartBtn`, `#soloStartBtn`, `#startBtn`) with iOS `primeAV()` unlock**

Ensure `#dailyStartBtn` and `#soloStartBtn` invoke `await primeAV()` directly inside their click listeners before calling `startSoloGame("daily")` / `startSoloGame("solo")`, matching `#startBtn`.

- [ ] **Step 6: Verify unit tests + script syntax check**

Run: `node --test tests/game-modes.test.mjs` and JS syntax check on `index.html`.
Expected: PASS, 0 errors.

- [ ] **Step 7: Commit Task 5**

```powershell
git add index.html
git commit -m "feat: wire solo/daily, blitz 10-letter rosco, lifelines, rival strip and online parity"
```

---

### Task 6: End Screen Medals, WhatsApp Share, Full Browser/Mobile QA & Impeccable Finish Review + `DESIGN.md`

**Files:**
- Modify: `index.html` (`renderResults`, `renderEndDetails`, `finishGame`, `#shareResultBtn`, `#dailyShareBtn`, `#dailyReviewBtn`)
- Create: `DESIGN.md` (via Impeccable finish/document pass)
- Modify: `ESTADO.md` (update Continuidad block)

**Interfaces:**
- Consumes: `MambaModes.evaluateMedals`, `MambaModes.buildShareText`, `MambaModes.recordSoloBest`, `MambaModes.recordDailyResult`, `MambaModes.getDailyState`.

- [ ] **Step 1: Wire End Screen for 1v1, Solo Libre, and Desafío del Día**

- Compute `medals = MambaModes.evaluateMedals(game, winSlot)` and render up to 3 stamped medal pills into `#medalsRow`.
- Toggle `.is-solo` on `#endScreen` when `game.players.length === 1` so the result grid shows a single detailed scorepad card (`21 / 25`, `✓ / ✗ / ⏭`, time used, mini-rosco strip).
- Persist results:
  - `mode === "daily"` -> `recordDailyResult(localStorage, game.dailyKey, ...)` and show daily streak pill.
  - `mode === "solo"` -> `recordSoloBest(localStorage, game.format, ...)` and show `"🏆 ¡Nuevo récord personal!"` when `isNewBest`.
  - `mode === "local" | "online"` -> keep existing `recordHistory()` pair history.
- Wire `#shareResultBtn` (and `#dailyShareBtn` in Lobby) to `buildShareText(...)` using `navigator.share` with clipboard fallback + toast `"Resultado copiado para WhatsApp"`.
- Wire `#dailyReviewBtn` in Lobby to open the stored Daily summary/review without allowing replay.
- Ensure `#playAgainBtn` launches a fresh rematch (swapping starter in Local 1v1, starting new Solo Libre in Solo, or hiding/switching to `"JUGAR SOLO LIBRE"` after Daily so Daily cannot be replayed).

- [ ] **Step 2: Run automated unit tests + local `qa/smoke.ps1` check**

Run:
1. `node --test tests/game-modes.test.mjs`
2. Start local static server on `http://127.0.0.1:8123/` and run:
   `powershell -NoProfile -File qa/smoke.ps1 -Base http://127.0.0.1:8123/ -Sample 10`
Expected: All unit tests PASS, `SMOKE OK`.

- [ ] **Step 3: Live browser verification (mobile `390×844` + desktop) via Chrome DevTools / browser testing**

Verify with zero console errors across real rendered viewports:
1. Lobby (`390×844`): Desafío del Día card, Local / Online / Solo tabs, Relámpago hides timer select, `?sala=ABC123` opens Online Join tab automatically.
2. 1v1 Relámpago (10 letras · 60 s): 10 die-cut chips fit cleanly without vertical overflow, live rival strip updates when player answers/passes, `💡 Pista` shows masked hint without stopping timer, `↻ Cambiar` swaps definition cleanly, Pause hides clue text, Muerte Súbita triggers on tie with lifelines hidden.
3. Solo & Desafío del Día: deterministic draw matches on reload, completion locks Daily in Lobby, WhatsApp share text copies without answer spoilers, Solo personal best saves.
4. Visual comparison of live `390×844` Game Screen screenshot against `.impeccable/mocks/decision/model-pick.png` — fix any spacing, contrast, or overflow defects in one crisp batch.

- [ ] **Step 4: Run Impeccable finish review & generate `DESIGN.md`**

- Document the built *Mesa de Juego Porteña* tokens, typography, surfaces, and states in `DESIGN.md` at repo root.
- Verify no direction contract prose leaked into `index.html`, `styles.css`, or `game-modes.js`.

- [ ] **Step 5: Update `ESTADO.md` Continuidad block and commit Task 6**

```powershell
git add index.html DESIGN.md ESTADO.md
git commit -m "feat: wire medals, WhatsApp sharing, solo/daily persistence and finalize Mesa de Juego Portena"
```
