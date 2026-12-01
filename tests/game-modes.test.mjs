import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const MambaModes = require("../game-modes.js");

const LETTERS_25 = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
  "L", "M", "N", "Ñ", "O", "P", "Q", "R", "S", "T",
  "U", "V", "X", "Y", "Z",
];

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ ]/g, "")
    .trim();
}

function makeSamplePool() {
  const pool = [];
  for (const letter of [...LETTERS_25, "K", "W"]) {
    for (let k = 1; k <= 4; k++) {
      pool.push([
        letter,
        `${letter}Palabra${k}`,
        `Definicion ${k} para ${letter}`,
        [`${letter}Alias${k}`],
        letter === "Ñ" ? "CONTIENE" : "EMPIEZA",
      ]);
    }
  }
  return pool;
}

describe("Task 1 — Core Pure Mechanics", () => {
  it("localDateKey formats local date regardless of late-night UTC rollover", () => {
    const lateNight = new Date(2026, 11, 1, 23, 55, 0);
    assert.equal(MambaModes.localDateKey(lateNight), "2026-12-01");

    const earlyJan = new Date(2026, 0, 5, 0, 5, 0);
    assert.equal(MambaModes.localDateKey(earlyJan), "2026-01-05");
  });

  it("hashSeed and mulberry32 are deterministic", () => {
    const s1 = MambaModes.hashSeed("mamba-daily:2026-12-01");
    const s2 = MambaModes.hashSeed("mamba-daily:2026-12-01");
    const s3 = MambaModes.hashSeed("mamba-daily:2026-12-02");
    assert.equal(s1, s2);
    assert.notEqual(s1, s3);

    const rngA = MambaModes.mulberry32(s1);
    const rngB = MambaModes.mulberry32(s2);
    for (let i = 0; i < 10; i++) {
      const a = rngA();
      const b = rngB();
      assert.equal(a, b);
      assert.ok(a >= 0 && a < 1);
    }
  });

  it("buildDailyRosco is deterministic per date, excludes K/W, and skips audio-less items", () => {
    const pool = makeSamplePool();
    const hasAudio = (q) => !q[1].endsWith("4");

    const run1 = MambaModes.buildDailyRosco("2026-12-01", LETTERS_25, pool, hasAudio);
    const run2 = MambaModes.buildDailyRosco("2026-12-01", LETTERS_25, pool, hasAudio);
    const nextDay = MambaModes.buildDailyRosco("2026-12-02", LETTERS_25, pool, hasAudio);

    assert.equal(run1.length, 25);
    assert.deepEqual(run1, run2);
    assert.ok(!run1.some((it) => it.letter === "K" || it.letter === "W"));
    assert.ok(run1.every((it) => !it.answer.endsWith("4")));
    assert.ok(run1.every((it, idx) => it.index === idx && it.state === "todo" && it.hintShown === false));
    assert.equal(run1.find((it) => it.letter === "Ñ").rule, "CONTIENE");

    const sameCount = run1.filter((it, idx) => it.answer === nextDay[idx].answer).length;
    assert.ok(sameCount < 25, "Different days must draw different daily roscos");
  });

  it("pickBlitzLetters returns 10 unique letters sorted in canonical LETTERS order (Ñ after N)", () => {
    const rng = MambaModes.mulberry32(MambaModes.hashSeed("blitz-test-ñ"));
    const picked = MambaModes.pickBlitzLetters(LETTERS_25, 10, rng);

    assert.equal(picked.length, 10);
    assert.equal(new Set(picked).size, 10);
    for (let i = 1; i < picked.length; i++) {
      assert.ok(
        LETTERS_25.indexOf(picked[i - 1]) < LETTERS_25.indexOf(picked[i]),
        `Expected ${picked[i - 1]} before ${picked[i]}`
      );
    }

    // Explicitly verify Ñ ordering relative to N and O when both appear
    let foundNAndEnye = false;
    for (let seed = 1; seed < 200; seed++) {
      const sample = MambaModes.pickBlitzLetters(LETTERS_25, 10, MambaModes.mulberry32(seed));
      if (sample.includes("N") && sample.includes("Ñ") && sample.includes("O")) {
        assert.ok(sample.indexOf("N") < sample.indexOf("Ñ"));
        assert.ok(sample.indexOf("Ñ") < sample.indexOf("O"));
        foundNAndEnye = true;
        break;
      }
    }
    assert.ok(foundNAndEnye, "Should encounter N, Ñ, O ordering in deterministic samples");
  });

  it("formatHintMask reveals first+last for normal words, hides last for <=3 chars, preserves spaces", () => {
    assert.deepEqual(MambaModes.formatHintMask("Meridiano"), {
      masked: "M _ _ _ _ _ _ _ O",
      letterCount: 9,
    });
    assert.deepEqual(MambaModes.formatHintMask("Río"), {
      masked: "R _ _",
      letterCount: 3,
    });
    assert.deepEqual(MambaModes.formatHintMask("Ñu"), {
      masked: "Ñ _",
      letterCount: 2,
    });
    assert.deepEqual(MambaModes.formatHintMask("Buen día"), {
      masked: "B _ _ _  _ _ A",
      letterCount: 7,
    });
    assert.deepEqual(MambaModes.formatHintMask("Café"), {
      masked: "C _ _ É",
      letterCount: 4,
    });
  });

  it("pickSwapCandidate excludes used answers and audio-less items, returning null when exhausted", () => {
    const pool = [
      ["A", "Árbol", "Planta leñosa", [], "EMPIEZA"],
      ["A", "Avión", "Aeronave", [], "EMPIEZA"],
      ["A", "Ancla", "Objeto de metal", [], "EMPIEZA"],
      ["B", "Barco", "Nave", [], "EMPIEZA"],
    ];
    const hasAudio = (q) => q[1] !== "Ancla";
    const used = new Set([norm("Árbol")]);
    const rng = () => 0;

    const chosen = MambaModes.pickSwapCandidate("A", pool, used, norm, hasAudio, rng);
    assert.ok(chosen);
    assert.equal(chosen[1], "Avión");

    used.add(norm("Avión"));
    const exhausted = MambaModes.pickSwapCandidate("A", pool, used, norm, hasAudio, rng);
    assert.equal(exhausted, null);
  });
});

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

function makeItems(states) {
  return states.map((state, idx) => ({
    letter: LETTERS_25[idx % LETTERS_25.length],
    answer: `RespuestaSecreta${idx}`,
    clue: `Pista ${idx}`,
    aliases: [],
    rule: "EMPIEZA",
    state,
    index: idx,
    hintShown: false,
  }));
}

describe("Task 2 — Medals, Share, Storage & Online Normalizer", () => {
  it("shouldFlagTrailedBy3 ignores deficit until both players completed at least 1 turn", () => {
    const p0Early = { correct: 4, turnsTaken: 1 };
    const p1Early = { correct: 0, turnsTaken: 0 };
    assert.deepEqual(MambaModes.shouldFlagTrailedBy3(p0Early, p1Early), {
      p0Trailed: false,
      p1Trailed: false,
    });

    const p0After = { correct: 5, turnsTaken: 2 };
    const p1After = { correct: 2, turnsTaken: 1 };
    assert.deepEqual(MambaModes.shouldFlagTrailedBy3(p0After, p1After), {
      p0Trailed: false,
      p1Trailed: true,
    });
  });

  it("evaluateMedals prioritizes up to 3 medals in exact spec order and applies blitz/pure rules", () => {
    const perfectItems = makeItems(Array(25).fill("correct"));
    const snapshotAll = {
      mode: "local",
      format: "classic",
      totalSeconds: 150,
      lifelinesEnabled: true,
      suddenDeath: true,
      players: [
        {
          name: "Mamba",
          correct: 25,
          wrong: 0,
          items: perfectItems,
          timeMs: 80000,
          initialTimeMs: 150000,
          maxStreak: 12,
          passCount: 0,
          turnsTaken: 3,
          everTrailedBy3: true,
          lifelinesUsed: 0,
          done: true,
          timedOut: false,
        },
        {
          name: "Facu",
          correct: 20,
          wrong: 5,
          items: makeItems(Array(25).fill("wrong")),
          timeMs: 10000,
          initialTimeMs: 150000,
          maxStreak: 4,
          passCount: 2,
          turnsTaken: 3,
          everTrailedBy3: false,
          lifelinesUsed: 1,
          done: true,
          timedOut: false,
        },
      ],
    };

    const top3 = MambaModes.evaluateMedals(snapshotAll, 0);
    assert.equal(top3.length, 3);
    assert.deepEqual(
      top3.map((m) => m.id),
      ["perfect", "sudden", "comeback"]
    );

    // Blitz streak threshold is >= 4, pure requires lifelinesEnabled && lifelinesUsed === 0 && >=70% in solo
    const blitzSolo = {
      mode: "solo",
      format: "blitz",
      totalSeconds: 60,
      lifelinesEnabled: true,
      suddenDeath: false,
      players: [
        {
          name: "Facu",
          correct: 8,
          wrong: 2,
          items: makeItems(["correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong"]),
          timeMs: 12000,
          initialTimeMs: 60000,
          maxStreak: 4,
          passCount: 1,
          turnsTaken: 3,
          everTrailedBy3: false,
          lifelinesUsed: 0,
          done: true,
          timedOut: false,
        },
      ],
    };
    const blitzMedals = MambaModes.evaluateMedals(blitzSolo, 0);
    assert.deepEqual(
      blitzMedals.map((m) => m.id),
      ["streak", "pure"]
    );

    // Pure must NOT trigger if lifelines were disabled (e.g., Daily Challenge)
    const dailyNoPure = {
      ...blitzSolo,
      mode: "daily",
      lifelinesEnabled: false,
    };
    const dailyMedals = MambaModes.evaluateMedals(dailyNoPure, 0);
    assert.ok(!dailyMedals.some((m) => m.id === "pure"));
  });

  it("buildShareText formats Daily and 1v1 WhatsApp text cleanly with zero answer spoilers", () => {
    const dailyStates = [
      ...Array(20).fill("correct"),
      ...Array(3).fill("wrong"),
      ...Array(2).fill("pending"),
    ];
    const dailyItems = makeItems(dailyStates);
    const dailyText = MambaModes.buildShareText({
      mode: "daily",
      format: "classic",
      dailyKey: "2026-12-01",
      totalSeconds: 150,
      dailyStreak: 3,
      medals: [{ id: "streak", icon: "🔥", label: "Racha Letal" }],
      players: [
        {
          name: "Facu",
          correct: 20,
          wrong: 3,
          timeMs: 42000,
          initialTimeMs: 150000,
          items: dailyItems,
        },
      ],
      winnerIndex: 0,
      url: "https://facundocapello-blip.github.io/Mambapalabra/",
    });

    assert.ok(dailyText.includes("MAMBAPALABRA · Desafío del Día (01/12)"));
    assert.ok(dailyText.includes("20/25"));
    assert.ok(dailyText.includes("01:48"));
    assert.ok(dailyText.includes("Racha 3 días"));
    assert.ok(dailyText.includes("https://facundocapello-blip.github.io/Mambapalabra/"));
    assert.ok(!dailyText.includes("RespuestaSecreta"));
    const emojiCount = Array.from(dailyText).filter((ch) => ch === "🟩" || ch === "🟥" || ch === "🟨").length;
    assert.equal(emojiCount, 25);

    const vsText = MambaModes.buildShareText({
      mode: "local",
      format: "blitz",
      totalSeconds: 60,
      medals: [{ id: "fast", icon: "⚡", label: "Relámpago" }],
      players: [
        { name: "Mamba", correct: 8, wrong: 2, timeMs: 30000, initialTimeMs: 60000, items: makeItems(Array(10).fill("correct")) },
        { name: "Facu", correct: 6, wrong: 4, timeMs: 10000, initialTimeMs: 60000, items: makeItems(Array(10).fill("wrong")) },
      ],
      winnerIndex: 0,
      url: "https://facundocapello-blip.github.io/Mambapalabra/",
    });
    assert.ok(vsText.includes("Relámpago"));
    assert.ok(vsText.includes("Mamba"));
    assert.ok(vsText.includes("Facu"));
    assert.ok(vsText.includes("⚡ Relámpago"));
    assert.ok(!vsText.includes("RespuestaSecreta"));
  });

  it("normalizeOnlineState safely upgrades legacy rooms missing v2 fields", () => {
    const legacy = {
      matchId: "m1",
      active: 0,
      over: false,
      players: [
        {
          name: "Mamba",
          correct: 5,
          wrong: 1,
          okStreak: 3,
          timeMs: 120000,
          items: [{ letter: "A", answer: "Árbol", clue: "Planta", state: "correct", index: 0 }],
        },
        {
          name: "Facu",
          correct: 4,
          wrong: 2,
          timeMs: 110000,
          items: [{ letter: "A", answer: "Avión", clue: "Vuela", state: "todo", index: 0 }],
        },
      ],
    };

    const normalized = MambaModes.normalizeOnlineState(legacy);
    assert.equal(normalized.mode, "online");
    assert.equal(normalized.format, "classic");
    assert.equal(normalized.totalSeconds, 150);
    assert.equal(normalized.lifelinesEnabled, false);
    assert.deepEqual(normalized.players[0].lifelines, { hint: 0, swap: 0 });
    assert.equal(normalized.players[0].maxStreak, 3);
    assert.equal(normalized.players[0].passCount, 0);
    assert.equal(normalized.players[0].turnsTaken, 0);
    assert.equal(normalized.players[0].everTrailedBy3, false);
    assert.equal(normalized.players[0].lifelinesUsed, 0);
    assert.equal(normalized.players[0].items[0].hintShown, false);
    assert.ok(Number.isFinite(normalized.players[1].timeMs));
  });

  it("recordSoloBest ranks higher correct first, breaks ties by lower timeUsedMs, keeps classic/blitz separate", () => {
    const storage = createMemoryStorage();
    assert.equal(MambaModes.getSoloBest(storage, "classic"), null);

    const first = MambaModes.recordSoloBest(storage, "classic", {
      correct: 18,
      total: 25,
      timeUsedMs: 120000,
      totalSeconds: 150,
      lifelinesUsed: 1,
      dateKey: "2026-12-01",
    });
    assert.equal(first.isNewBest, true);
    assert.equal(first.record.correct, 18);

    // Same correct, slower time -> NOT new best
    const slower = MambaModes.recordSoloBest(storage, "classic", {
      correct: 18,
      total: 25,
      timeUsedMs: 135000,
      totalSeconds: 150,
      lifelinesUsed: 0,
      dateKey: "2026-12-01",
    });
    assert.equal(slower.isNewBest, false);
    assert.equal(slower.record.timeUsedMs, 120000);

    // Same correct, faster time -> new best
    const faster = MambaModes.recordSoloBest(storage, "classic", {
      correct: 18,
      total: 25,
      timeUsedMs: 95000,
      totalSeconds: 150,
      lifelinesUsed: 0,
      dateKey: "2026-12-01",
    });
    assert.equal(faster.isNewBest, true);
    assert.equal(faster.record.timeUsedMs, 95000);

    // Blitz stays independent
    assert.equal(MambaModes.getSoloBest(storage, "blitz"), null);
    const blitz = MambaModes.recordSoloBest(storage, "blitz", {
      correct: 9,
      total: 10,
      timeUsedMs: 40000,
      totalSeconds: 60,
      lifelinesUsed: 0,
      dateKey: "2026-12-01",
    });
    assert.equal(blitz.isNewBest, true);
    assert.equal(MambaModes.getSoloBest(storage, "classic").correct, 18);
    assert.equal(MambaModes.getSoloBest(storage, "blitz").correct, 9);
  });

  it("recordDailyResult tracks consecutive streaks across month boundaries, resets on gaps, and locks duplicates", () => {
    const storage = createMemoryStorage();
    const day1 = MambaModes.recordDailyResult(storage, "2026-11-30", {
      correct: 19,
      wrong: 4,
      pending: 2,
      timeUsedMs: 110000,
      states: Array(25).fill("correct"),
      medals: [],
    });
    assert.equal(day1.currentStreak, 1);
    assert.equal(day1.bestStreak, 1);

    const day2 = MambaModes.recordDailyResult(storage, "2026-12-01", {
      correct: 22,
      wrong: 2,
      pending: 1,
      timeUsedMs: 98000,
      states: Array(25).fill("correct"),
      medals: [{ id: "streak", icon: "🔥", label: "Racha Letal" }],
    });
    assert.equal(day2.currentStreak, 2);
    assert.equal(day2.bestStreak, 2);

    // Duplicate write for same day must be ignored (no overwrite)
    const dup = MambaModes.recordDailyResult(storage, "2026-12-01", {
      correct: 25,
      wrong: 0,
      pending: 0,
      timeUsedMs: 50000,
      states: Array(25).fill("correct"),
      medals: [],
    });
    assert.equal(dup.entry.correct, 22);
    assert.equal(dup.currentStreak, 2);

    // Gap resets currentStreak to 1 while keeping bestStreak = 2
    const afterGap = MambaModes.recordDailyResult(storage, "2026-12-04", {
      correct: 20,
      wrong: 5,
      pending: 0,
      timeUsedMs: 120000,
      states: Array(25).fill("correct"),
      medals: [],
    });
    assert.equal(afterGap.currentStreak, 1);
    assert.equal(afterGap.bestStreak, 2);

    const state = MambaModes.getDailyState(storage, "2026-12-04");
    assert.equal(state.todayEntry.correct, 20);
    assert.equal(state.currentStreak, 1);
    assert.equal(state.bestStreak, 2);

    const staleState = MambaModes.getDailyState(storage, "2026-12-07");
    assert.equal(staleState.todayEntry, null);
    assert.equal(staleState.currentStreak, 0);
    assert.equal(staleState.bestStreak, 2);
  });
});

describe("Final Review Fix Pass — Critical & Important Regressions", () => {
  it("buildSwappedItem preserves pending state in Round 2 and resets hintShown", () => {
    const pendingItem = {
      letter: "A",
      answer: "Árbol",
      clue: "Planta",
      aliases: [],
      rule: "EMPIEZA",
      state: "pending",
      index: 0,
      hintShown: true,
    };
    const candidate = ["A", "Avión", "Aeronave", ["aeroplano"], "EMPIEZA"];
    const swappedPending = MambaModes.buildSwappedItem(pendingItem, candidate);
    assert.equal(swappedPending.state, "pending");
    assert.equal(swappedPending.index, 0);
    assert.equal(swappedPending.answer, "Avión");
    assert.equal(swappedPending.hintShown, false);

    const todoItem = { ...pendingItem, state: "todo", index: 5 };
    const swappedTodo = MambaModes.buildSwappedItem(todoItem, candidate);
    assert.equal(swappedTodo.state, "todo");
    assert.equal(swappedTodo.index, 5);
  });

  it("hasAudioForQuestion falls back to text-playable when bankMap failed to load even with 3 fallback cues", () => {
    const q = ["A", "Avión", "Aeronave", [], "EMPIEZA"];
    const fallbackCuesOnly = new Set([
      "fish-audio/08_muerte_subita.mp3",
      "fish-audio/09_incorrecto_corto.mp3",
      "fish-audio/10_pasapalabra_corto.mp3",
    ]);
    // Failed audio-map.json fetch: bankMap is empty -> must allow text fallback
    assert.equal(
      MambaModes.hasAudioForQuestion(q, {}, fallbackCuesOnly, {}),
      true
    );

    // Loaded audio-map.json: bankMap is populated -> must require real mapped clip
    const loadedBank = { "A: Árbol": "fish-bank/q0001.mp3" };
    const loadedStatic = { "A: Árbol": "fish-bank/q0001.mp3" };
    const loadedVoice = new Set([...fallbackCuesOnly, "fish-bank/q0001.mp3"]);
    assert.equal(
      MambaModes.hasAudioForQuestion(q, loadedStatic, loadedVoice, loadedBank),
      false
    );
    assert.equal(
      MambaModes.hasAudioForQuestion(["A", "Árbol", "Árbol", [], "EMPIEZA"], { "A: Árbol": "fish-bank/q0001.mp3" }, loadedVoice, loadedBank),
      true
    );
  });

  it("index.html and styles.css satisfy review contracts (contrast, lobby reset, pre-wrap hints, Round-2 swap)", async () => {
    const fs = await import("node:fs");
    const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
    const css = fs.readFileSync(new URL("../styles.css", import.meta.url), "utf8");

    assert.ok(!html.includes('"#ff8088"'), "onlineMsg must not use low-contrast dark-mode #ff8088");
    assert.ok(html.includes("Modes.buildSwappedItem"), "useSwapLifeline must preserve Round-2 state via buildSwappedItem");
    assert.ok(html.includes("Modes.hasAudioForQuestion"), "hasFishAudio must check bankMap load status via hasAudioForQuestion");

    const rtlMatch = html.match(/async function returnToLobby[\s\S]*?\n  \}/);
    assert.ok(rtlMatch, "returnToLobby function must exist");
    assert.ok(rtlMatch[0].includes("els.roomInfo.hidden=true"), "returnToLobby must hide stale #roomInfo");
    assert.ok(rtlMatch[0].includes("els.onlinePanel.hidden=true"), "returnToLobby must hide stale #onlinePanel");

    const hintRule = css.match(/\.hint-line\s*\{[\s\S]*?\}/);
    assert.ok(hintRule, ".hint-line rule must exist in styles.css");
    assert.ok(/white-space:\s*pre-wrap/.test(hintRule[0]), ".hint-line must use white-space: pre-wrap to preserve multi-word gaps");
  });
});

