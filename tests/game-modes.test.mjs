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
