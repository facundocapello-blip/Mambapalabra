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

  const SOLO_RECORDS_KEY = "mamba:soloRecords:v1";
  const DAILY_STORAGE_KEY = "mamba:daily:v1";
  const DEFAULT_SHARE_URL = "https://facundocapello-blip.github.io/Mambapalabra/";

  function parseDateKeyLocal(dateKey) {
    const parts = String(dateKey || "").split("-").map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function nextLocalDateKey(dateKey) {
    const d = parseDateKeyLocal(dateKey);
    if (!d) return "";
    return localDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
  }

  function prevLocalDateKey(dateKey) {
    const d = parseDateKeyLocal(dateKey);
    if (!d) return "";
    return localDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  }

  function formatDurationMmSs(ms) {
    const totalSec = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const sec = String(totalSec % 60).padStart(2, "0");
    return `${min}:${sec}`;
  }

  function formatShortDate(dateKey) {
    const parts = String(dateKey || "").split("-");
    if (parts.length !== 3) return String(dateKey || "");
    return `${parts[2]}/${parts[1]}`;
  }

  function shouldFlagTrailedBy3(p0, p1) {
    if (!p0 || !p1) return { p0Trailed: false, p1Trailed: false };
    const t0 = Number(p0.turnsTaken) || 0;
    const t1 = Number(p1.turnsTaken) || 0;
    if (t0 < 1 || t1 < 1) return { p0Trailed: false, p1Trailed: false };
    const c0 = Number(p0.correct) || 0;
    const c1 = Number(p1.correct) || 0;
    return {
      p0Trailed: c1 - c0 >= 3,
      p1Trailed: c0 - c1 >= 3,
    };
  }

  function evaluatePlayerMedals(gameSnapshot, playerObj, isWinner, includeOwner) {
    if (!playerObj) return [];
    const players = Array.isArray(gameSnapshot?.players) ? gameSnapshot.players : [];
    const isVs = players.length > 1;
    const format = gameSnapshot?.format === "blitz" ? "blitz" : "classic";
    const items = Array.isArray(playerObj.items) ? playerObj.items : [];
    const total = items.filter((it) => it && it.state !== "disabled").length || items.length;
    const correct = Number(playerObj.correct) || 0;
    const initialMs =
      Number.isFinite(Number(playerObj.initialTimeMs)) && Number(playerObj.initialTimeMs) > 0
        ? Number(playerObj.initialTimeMs)
        : (Number(gameSnapshot?.totalSeconds) || (format === "blitz" ? 60 : 150)) * 1000;
    const remMs = Math.max(0, Number(playerObj.timeMs) || 0);
    const maxStreak = Number(playerObj.maxStreak) || 0;
    const passCount = Number(playerObj.passCount) || 0;
    const lifelinesUsed = Number(playerObj.lifelinesUsed) || 0;
    const completedAll =
      !playerObj.timedOut &&
      (Boolean(playerObj.done) ||
        (items.length > 0 && items.every((it) => it.state !== "todo" && it.state !== "pending")));

    const earned = [];
    const pushMedal = (id, icon, label) => {
      const m = { id, icon, label };
      if (includeOwner && playerObj.name) m.owner = playerObj.name;
      earned.push(m);
    };

    if (total > 0 && correct === total) {
      pushMedal("perfect", "🏆", "Rosco Perfecto");
    }
    if (isVs && Boolean(gameSnapshot?.suddenDeath) && isWinner) {
      pushMedal("sudden", "🥊", "Sangre Fría");
    }
    if (isVs && Boolean(playerObj.everTrailedBy3) && isWinner) {
      pushMedal("comeback", "🔄", "Remontada Épica");
    }
    const streakGoal = format === "blitz" ? 4 : 5;
    if (maxStreak >= streakGoal) {
      pushMedal("streak", "🔥", "Racha Letal");
    }
    if (remMs >= initialMs * 0.4 && (isVs ? isWinner : completedAll && correct > 0)) {
      pushMedal("fast", "⚡", "Relámpago");
    }
    if (passCount === 0 && total > 0 && correct / total >= 0.6) {
      pushMedal("nopass", "🎯", "Sin Miedo al Éxito");
    }
    if (
      Boolean(gameSnapshot?.lifelinesEnabled) &&
      lifelinesUsed === 0 &&
      (isVs ? isWinner : total > 0 && correct / total >= 0.7)
    ) {
      pushMedal("pure", "🧠", "Puro Pulmón");
    }
    return earned;
  }

  function evaluateMedals(gameSnapshot, winnerIndex) {
    const players = Array.isArray(gameSnapshot?.players) ? gameSnapshot.players : [];
    if (!players.length) return [];

    if (players.length === 1) {
      return evaluatePlayerMedals(gameSnapshot, players[0], true, false).slice(0, 3);
    }

    if (winnerIndex === 0 || winnerIndex === 1) {
      return evaluatePlayerMedals(gameSnapshot, players[winnerIndex], true, false).slice(0, 3);
    }

    // Rare 1v1 tie: combine both players by priority order with owner tag
    const priority = ["perfect", "sudden", "comeback", "streak", "fast", "nopass", "pure"];
    const combined = [
      ...evaluatePlayerMedals(gameSnapshot, players[0], false, true),
      ...evaluatePlayerMedals(gameSnapshot, players[1], false, true),
    ];
    combined.sort((a, b) => priority.indexOf(a.id) - priority.indexOf(b.id));
    return combined.slice(0, 3);
  }

  function statesToEmoji(states, chunkRows) {
    const tiles = (Array.isArray(states) ? states : []).map((st) =>
      st === "correct" ? "🟩" : st === "wrong" ? "🟥" : "🟨"
    );
    if (!chunkRows || tiles.length <= 10) return tiles.join("");
    const rows = [];
    for (let i = 0; i < tiles.length; i += 10) {
      rows.push(tiles.slice(i, i + 10).join(""));
    }
    return rows.join("\n");
  }

  function buildShareText(params) {
    const p = params || {};
    const mode = p.mode || "local";
    const format = p.format === "blitz" ? "blitz" : "classic";
    const players = Array.isArray(p.players) ? p.players : [];
    const medals = Array.isArray(p.medals) ? p.medals : [];
    const url = p.url || DEFAULT_SHARE_URL;
    const totalSeconds = Number(p.totalSeconds) || (format === "blitz" ? 60 : 150);

    const medalLine = medals.length
      ? medals.map((m) => `${m.icon} ${m.label}${m.owner ? ` (${m.owner})` : ""}`).join(" · ")
      : "";

    if (mode === "daily") {
      const pl = players[0] || {};
      const states = Array.isArray(pl.states)
        ? pl.states
        : (Array.isArray(pl.items) ? pl.items.map((it) => it.state) : []);
      const total = states.length || 25;
      const correct = Number(pl.correct) || 0;
      const initialMs = Number(pl.initialTimeMs) || totalSeconds * 1000;
      const timeUsedMs = Number.isFinite(Number(pl.timeUsedMs))
        ? Number(pl.timeUsedMs)
        : Math.max(0, initialMs - (Number(pl.timeMs) || 0));
      const streak = Number(p.dailyStreak) || 0;
      const streakTxt = streak > 0 ? ` · 🔥 Racha ${streak} ${streak === 1 ? "día" : "días"}` : "";

      const lines = [
        `MAMBAPALABRA · Desafío del Día (${formatShortDate(p.dailyKey)})`,
        `${correct}/${total} en ${formatDurationMmSs(timeUsedMs)}${streakTxt}`,
      ];
      if (medalLine) lines.push(medalLine);
      lines.push(statesToEmoji(states, true));
      lines.push(url);
      return lines.join("\n");
    }

    if (mode === "solo" || players.length === 1) {
      const pl = players[0] || {};
      const states = Array.isArray(pl.states)
        ? pl.states
        : (Array.isArray(pl.items) ? pl.items.map((it) => it.state) : []);
      const total = states.length || (format === "blitz" ? 10 : 25);
      const correct = Number(pl.correct) || 0;
      const initialMs = Number(pl.initialTimeMs) || totalSeconds * 1000;
      const timeUsedMs = Number.isFinite(Number(pl.timeUsedMs))
        ? Number(pl.timeUsedMs)
        : Math.max(0, initialMs - (Number(pl.timeMs) || 0));
      const formatLabel = format === "blitz" ? "Relámpago" : "Clásico";

      const lines = [
        `MAMBAPALABRA · Solo ${formatLabel}`,
        `${pl.name ? pl.name + ": " : ""}${correct}/${total} en ${formatDurationMmSs(timeUsedMs)}`,
      ];
      if (medalLine) lines.push(medalLine);
      lines.push(statesToEmoji(states, true));
      lines.push(url);
      return lines.join("\n");
    }

    const p0 = players[0] || { name: "J1", correct: 0, items: [] };
    const p1 = players[1] || { name: "J2", correct: 0, items: [] };
    const s0 = Array.isArray(p0.items) ? p0.items.map((it) => it.state) : [];
    const s1 = Array.isArray(p1.items) ? p1.items.map((it) => it.state) : [];
    const modeLabel = mode === "online" ? "1v1 Online" : "1v1 Local";
    const formatLabel = format === "blitz" ? "Relámpago" : "Clásico";
    const winnerText =
      p.winnerIndex === 0
        ? `🏆 Ganó ${p0.name}`
        : p.winnerIndex === 1
          ? `🏆 Ganó ${p1.name}`
          : "🤝 Empate";

    const lines = [
      `MAMBAPALABRA · ${modeLabel} (${formatLabel})`,
      `${p0.name} ${p0.correct} - ${p1.correct} ${p1.name} · ${winnerText}`,
    ];
    if (medalLine) lines.push(medalLine);
    lines.push(`${p0.name}: ${statesToEmoji(s0, false)}`);
    lines.push(`${p1.name}: ${statesToEmoji(s1, false)}`);
    lines.push(url);
    return lines.join("\n");
  }

  function normalizeOnlineState(st) {
    if (!st || typeof st !== "object") return st;
    const format = st.format === "blitz" ? "blitz" : "classic";
    const parsedTotal = Number(st.totalSeconds);
    const totalSeconds =
      Number.isFinite(parsedTotal) && parsedTotal > 0
        ? parsedTotal
        : format === "blitz"
          ? 60
          : 150;
    const lifelinesEnabled = Boolean(st.lifelinesEnabled);
    const defaultTimeMs = totalSeconds * 1000;

    const players = Array.isArray(st.players)
      ? st.players.map((pl) => {
          const p = pl || {};
          const rawLf = p.lifelines && typeof p.lifelines === "object" ? p.lifelines : null;
          const lifelines = {
            hint: rawLf && Number.isFinite(Number(rawLf.hint)) ? Number(rawLf.hint) : 0,
            swap: rawLf && Number.isFinite(Number(rawLf.swap)) ? Number(rawLf.swap) : 0,
          };
          const okStreak = Number.isFinite(Number(p.okStreak)) ? Number(p.okStreak) : 0;
          const items = Array.isArray(p.items)
            ? p.items.map((it) => ({
                ...it,
                hintShown: Boolean(it && it.hintShown),
              }))
            : [];
          return {
            ...p,
            items,
            lifelines,
            okStreak,
            maxStreak: Number.isFinite(Number(p.maxStreak)) ? Number(p.maxStreak) : okStreak,
            passCount: Number.isFinite(Number(p.passCount)) ? Number(p.passCount) : 0,
            turnsTaken: Number.isFinite(Number(p.turnsTaken)) ? Number(p.turnsTaken) : 0,
            everTrailedBy3: Boolean(p.everTrailedBy3),
            lifelinesUsed: Number.isFinite(Number(p.lifelinesUsed)) ? Number(p.lifelinesUsed) : 0,
            initialTimeMs:
              Number.isFinite(Number(p.initialTimeMs)) && Number(p.initialTimeMs) > 0
                ? Number(p.initialTimeMs)
                : defaultTimeMs,
            timeMs: Number.isFinite(Number(p.timeMs)) ? Number(p.timeMs) : defaultTimeMs,
          };
        })
      : [];

    return {
      ...st,
      mode: st.mode || "online",
      format,
      totalSeconds,
      lifelinesEnabled,
      dailyKey: st.dailyKey || null,
      players,
    };
  }

  function safeReadJson(storage, key, fallback) {
    if (!storage || typeof storage.getItem !== "function") return fallback;
    try {
      const raw = storage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteJson(storage, key, value) {
    if (!storage || typeof storage.setItem !== "function") return;
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota/private-mode errors
    }
  }

  function getSoloBest(storage, format) {
    const fmt = format === "blitz" ? "blitz" : "classic";
    const data = safeReadJson(storage, SOLO_RECORDS_KEY, { classic: null, blitz: null });
    return data[fmt] || null;
  }

  function recordSoloBest(storage, format, entry) {
    const fmt = format === "blitz" ? "blitz" : "classic";
    const data = safeReadJson(storage, SOLO_RECORDS_KEY, { classic: null, blitz: null });
    const prev = data[fmt] || null;
    const candidate = {
      correct: Number(entry?.correct) || 0,
      total: Number(entry?.total) || (fmt === "blitz" ? 10 : 25),
      timeUsedMs: Math.max(0, Number(entry?.timeUsedMs) || 0),
      totalSeconds: Number(entry?.totalSeconds) || (fmt === "blitz" ? 60 : 150),
      lifelinesUsed: Number(entry?.lifelinesUsed) || 0,
      dateKey: entry?.dateKey || localDateKey(),
    };

    const isNewBest =
      !prev ||
      candidate.correct > (Number(prev.correct) || 0) ||
      (candidate.correct === (Number(prev.correct) || 0) &&
        candidate.timeUsedMs < (Number(prev.timeUsedMs) || Infinity));

    if (isNewBest) {
      data[fmt] = candidate;
      safeWriteJson(storage, SOLO_RECORDS_KEY, data);
      return { record: candidate, isNewBest: true };
    }
    return { record: prev, isNewBest: false };
  }

  function getDailyState(storage, todayKey) {
    const key = todayKey || localDateKey();
    const data = safeReadJson(storage, DAILY_STORAGE_KEY, {
      days: {},
      lastPlayedDate: null,
      currentStreak: 0,
      bestStreak: 0,
    });
    const days = data.days && typeof data.days === "object" ? data.days : {};
    const todayEntry = days[key] || null;
    const yesterday = prevLocalDateKey(key);
    const streakAlive =
      data.lastPlayedDate === key || data.lastPlayedDate === yesterday;
    return {
      todayEntry,
      currentStreak: streakAlive ? Number(data.currentStreak) || 0 : 0,
      bestStreak: Number(data.bestStreak) || 0,
    };
  }

  function recordDailyResult(storage, dateKey, entry) {
    const key = dateKey || localDateKey();
    const data = safeReadJson(storage, DAILY_STORAGE_KEY, {
      days: {},
      lastPlayedDate: null,
      currentStreak: 0,
      bestStreak: 0,
    });
    if (!data.days || typeof data.days !== "object") data.days = {};

    // Daily lock: never overwrite an already completed result for the same local date
    if (data.days[key]) {
      return {
        entry: data.days[key],
        currentStreak: Number(data.currentStreak) || 0,
        bestStreak: Number(data.bestStreak) || 0,
      };
    }

    const stored = {
      dateKey: key,
      correct: Number(entry?.correct) || 0,
      wrong: Number(entry?.wrong) || 0,
      pending: Number(entry?.pending) || 0,
      timeUsedMs: Math.max(0, Number(entry?.timeUsedMs) || 0),
      states: Array.isArray(entry?.states) ? entry.states.slice() : [],
      medals: Array.isArray(entry?.medals) ? entry.medals.slice() : [],
    };
    data.days[key] = stored;

    if (data.lastPlayedDate && nextLocalDateKey(data.lastPlayedDate) === key) {
      data.currentStreak = (Number(data.currentStreak) || 0) + 1;
    } else {
      data.currentStreak = 1;
    }
    data.bestStreak = Math.max(Number(data.bestStreak) || 0, data.currentStreak);
    data.lastPlayedDate = key;

    safeWriteJson(storage, DAILY_STORAGE_KEY, data);
    return {
      entry: stored,
      currentStreak: data.currentStreak,
      bestStreak: data.bestStreak,
    };
  }

  function buildSwappedItem(currentItem, candidate) {
    return {
      letter: candidate[0],
      answer: candidate[1],
      clue: candidate[2],
      aliases: Array.isArray(candidate[3]) ? candidate[3].slice() : [],
      rule: candidate[4] || "EMPIEZA",
      state: currentItem && currentItem.state === "pending" ? "pending" : "todo",
      index: currentItem ? currentItem.index : 0,
      hintShown: false,
    };
  }

  function hasAudioForQuestion(q, staticAudioMap, voiceAudioSet, bankMap) {
    if (!q || !q[1]) return false;
    if (!bankMap || Object.keys(bankMap).length === 0) return true;
    const prompt = (q[4] === "CONTIENE" ? "Contiene " + q[0] + ": " : q[0] + ": ") + q[2];
    const url = staticAudioMap ? staticAudioMap[prompt] : null;
    return Boolean(url && voiceAudioSet && voiceAudioSet.has(url));
  }

  return {
    localDateKey,
    hashSeed,
    mulberry32,
    buildDailyRosco,
    pickBlitzLetters,
    formatHintMask,
    pickSwapCandidate,
    buildSwappedItem,
    hasAudioForQuestion,
    shouldFlagTrailedBy3,
    evaluateMedals,
    buildShareText,
    normalizeOnlineState,
    getSoloBest,
    recordSoloBest,
    getDailyState,
    recordDailyResult,
  };
});
