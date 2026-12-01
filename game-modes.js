(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MambaModes = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  function localDateKey(date) {
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function hashSeed(str) {
    const s = String(str || "");
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildDailyRosco(dateKey, letters, pool, hasAudio) {
    const list = Array.isArray(letters) ? letters : [];
    const source = Array.isArray(pool) ? pool : [];
    const audioCheck = typeof hasAudio === "function" ? hasAudio : () => true;
    const rng = mulberry32(hashSeed("mamba-daily:" + String(dateKey || "")));

    return list.map((letter, idx) => {
      const candidates = source.filter((q) => q && q[0] === letter && q[1] && audioCheck(q));
      if (!candidates.length) {
        return {
          letter,
          answer: "",
          clue: "",
          aliases: [],
          rule: "EMPIEZA",
          state: "disabled",
          index: idx,
          hintShown: false,
        };
      }
      const pickIndex = Math.floor(rng() * candidates.length);
      const q = candidates[pickIndex];
      return {
        letter: q[0],
        answer: q[1],
        clue: q[2],
        aliases: Array.isArray(q[3]) ? q[3].slice() : [],
        rule: q[4] || "EMPIEZA",
        state: "todo",
        index: idx,
        hintShown: false,
      };
    });
  }

  function pickBlitzLetters(letters, count, rng) {
    const list = Array.isArray(letters) ? letters.slice() : [];
    const target = Math.max(0, Math.min(list.length, Number.isFinite(count) ? count : 10));
    const rand = typeof rng === "function" ? rng : Math.random;
    const orderMap = new Map(list.map((l, i) => [l, i]));

    // Fisher-Yates shuffle on copy
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }

    return list
      .slice(0, target)
      .sort((a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0));
  }

  function formatHintMask(answer) {
    const raw = String(answer || "").trim();
    if (!raw) return { masked: "", letterCount: 0 };

    const words = raw.split(/\s+/).filter(Boolean);
    const wordChars = words.map((w) => Array.from(w));
    const letterCount = wordChars.reduce((sum, arr) => sum + arr.length, 0);
    if (letterCount === 0) return { masked: "", letterCount: 0 };

    const revealLast = letterCount > 3;
    let globalIdx = 0;

    const maskedWords = wordChars.map((chars) =>
      chars
        .map((ch) => {
          const pos = globalIdx++;
          if (pos === 0 || (revealLast && pos === letterCount - 1)) {
            return ch.toLocaleUpperCase("es-AR");
          }
          return "_";
        })
        .join(" ")
    );

    return {
      masked: maskedWords.join("  "),
      letterCount,
    };
  }

  function pickSwapCandidate(letter, pool, usedAnswers, normalize, hasAudio, rng) {
    const source = Array.isArray(pool) ? pool : [];
    const used = usedAnswers instanceof Set ? usedAnswers : new Set();
    const norm = typeof normalize === "function" ? normalize : (s) => String(s || "").trim().toLowerCase();
    const audioCheck = typeof hasAudio === "function" ? hasAudio : () => true;
    const rand = typeof rng === "function" ? rng : Math.random;

    const candidates = source.filter(
      (q) => q && q[0] === letter && q[1] && audioCheck(q) && !used.has(norm(q[1]))
    );
    if (!candidates.length) return null;
    return candidates[Math.floor(rand() * candidates.length)];
  }

  return {
    localDateKey,
    hashSeed,
    mulberry32,
    buildDailyRosco,
    pickBlitzLetters,
    formatHintMask,
    pickSwapCandidate,
  };
});
