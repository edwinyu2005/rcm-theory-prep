import { generateQuestion, addMistakeToVault } from "./quizzes.js";
import { renderNotesSVG, renderInteractivePiano } from "./notation.js";
import {
  unlockAudio,
  playNote,
  playInterval,
  playChord,
  playCadence,
  playProgression,
  playMelody,
  playWoodblock,
  playRhythmPattern,
  playChime,
} from "./audio.js";
import { recordArcadeResult } from "./planner.js";
import {
  normalizeEarLevel,
  generateEarBattleSet,
  generateIntervalDojoSet,
  generateRhythmClapbackSet,
  generateMelodyPlaybackSet,
} from "./earGamesData.js";

export {
  generateEarBattleSet,
  generateIntervalDojoSet,
  generateRhythmClapbackSet,
  generateMelodyPlaybackSet,
};

export const ARCADE_GAMES = [
  {
    id: "puzzle_rush",
    title: "Theory Rush",
    icon: "⚡",
    badge: "60s · 3 Hearts",
    tag: "Chess.com Style",
    desc: "Beat the 60-second clock across Key Sigs, Intervals, Rule of 9, Terms & Rhythm. Three wrong answers and you're out!",
  },
  {
    id: "note_speed_run",
    title: "Note Speed Run",
    icon: "🎹",
    badge: "45s · Live Piano",
    tag: "Speed Reading",
    desc: "Spot the note on Treble or Bass staff (with ledger lines & accidentals) and hit the matching piano key fast for combo XP!",
  },
  {
    id: "ear_battle",
    title: "Ear Battle",
    icon: "🎧",
    badge: "8 Rounds · L3–L7",
    tag: "Chords, Intervals & Cadences",
    desc: "Switch between L3–L5, Level 6, and Level 7! Spot Major/Minor/Dom7/Dim7 chords, intervals above/below & chord progressions.",
  },
  {
    id: "interval_ear_dojo",
    title: "Interval Ear Dojo",
    icon: "🎯",
    badge: "8 Rounds · Up & Down",
    tag: "Above & Below Intervals",
    desc: "Train RCM ascending & descending intervals (m2 to Octave) with Melodic vs Harmonic toggles and song-clue hints!",
  },
  {
    id: "rhythm_clapback",
    title: "Rhythm Clapback",
    icon: "🥁",
    badge: "6 Rounds · Tap & Match",
    tag: "4/4, 3/4, 6/8 & Syncopation",
    desc: "Hear the count-in + drum rhythm, tap along on the Rhythm Pad, and spot the matching 4/4, 6/8 compound, or syncopated bar!",
  },
  {
    id: "melody_playback",
    title: "Melody Playback Lab",
    icon: "🎶",
    badge: "6 Rounds · Live Piano",
    tag: "RCM Ear Playback",
    desc: "Hear the tonic chord and a 4–6 note melody in Major or Minor keys, then echo it back on the 2-octave piano!",
  },
];

export const EAR_GAME_IDS = new Set([
  "ear_battle",
  "interval_ear_dojo",
  "rhythm_clapback",
  "melody_playback",
]);

const RUSH_POOL = [
  "key_sprint",
  "interval_ninja",
  "chord_cadence",
  "rhythm_blaster",
  "terms_history",
];

const TREBLE_NATURALS = [
  { letter: "C", octave: 4, midi: 60 },
  { letter: "D", octave: 4, midi: 62 },
  { letter: "E", octave: 4, midi: 64 },
  { letter: "F", octave: 4, midi: 65 },
  { letter: "G", octave: 4, midi: 67 },
  { letter: "A", octave: 4, midi: 69 },
  { letter: "B", octave: 4, midi: 71 },
  { letter: "C", octave: 5, midi: 72 },
  { letter: "D", octave: 5, midi: 74 },
  { letter: "E", octave: 5, midi: 76 },
  { letter: "F", octave: 5, midi: 77 },
  { letter: "G", octave: 5, midi: 79 },
  { letter: "A", octave: 5, midi: 81 },
];

const BASS_NATURALS = [
  { letter: "F", octave: 2, midi: 41 },
  { letter: "G", octave: 2, midi: 43 },
  { letter: "A", octave: 2, midi: 45 },
  { letter: "B", octave: 2, midi: 47 },
  { letter: "C", octave: 3, midi: 48 },
  { letter: "D", octave: 3, midi: 50 },
  { letter: "E", octave: 3, midi: 52 },
  { letter: "F", octave: 3, midi: 53 },
  { letter: "G", octave: 3, midi: 55 },
  { letter: "A", octave: 3, midi: 57 },
  { letter: "B", octave: 3, midi: 59 },
  { letter: "C", octave: 4, midi: 60 },
  { letter: "D", octave: 4, midi: 62 },
];

const SHARPABLE_LETTERS = new Set(["F", "C", "G", "D"]);
const FLATTABLE_LETTERS = new Set(["B", "E", "A"]);
const PITCH_NAMES_SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const PITCH_NAMES_FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

let activeTimerId = null;
let activeAdvanceId = null;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatMidiName(midi, keyLabel = "") {
  const pc = ((midi % 12) + 12) % 12;
  const preferFlat = keyLabel.includes("♭") || keyLabel === "F Major" || keyLabel === "D minor" || keyLabel === "G minor" || keyLabel === "C minor";
  return preferFlat ? PITCH_NAMES_FLAT[pc] : PITCH_NAMES_SHARP[pc];
}

export function cleanupArcadeTimers() {
  if (activeTimerId) {
    clearInterval(activeTimerId);
    activeTimerId = null;
  }
  if (activeAdvanceId) {
    clearTimeout(activeAdvanceId);
    activeAdvanceId = null;
  }
}

export function nextPuzzleRushQuestion(levelMode = "All") {
  const gameId = pick(RUSH_POOL);
  const q = generateQuestion(gameId, levelMode);
  return { ...q, rushSource: gameId };
}

export function generateNoteSpeedQuestion(levelMode = "All", prevSignature = "") {
  for (let attempt = 0; attempt < 12; attempt++) {
    const clef = Math.random() < 0.55 ? "treble" : "bass";
    const pool = clef === "treble" ? TREBLE_NATURALS : BASS_NATURALS;
    const base = pick(pool);

    let accidental = "";
    let midiOffset = 0;
    if (levelMode !== "L3-L5" && Math.random() < 0.34) {
      if (SHARPABLE_LETTERS.has(base.letter) && Math.random() < 0.6) {
        accidental = "#";
        midiOffset = 1;
      } else if (FLATTABLE_LETTERS.has(base.letter)) {
        accidental = "b";
        midiOffset = -1;
      }
    }

    const midi = base.midi + midiOffset;
    const signature = `${clef}:${base.letter}${accidental}${base.octave}`;
    if (signature === prevSignature && attempt < 10) continue;

    const accSymbol = accidental === "#" ? "♯" : accidental === "b" ? "♭" : "";
    const displayName = `${base.letter}${accSymbol}${base.octave}`;
    const isLedger =
      (clef === "treble" && (midi <= 60 || (base.octave >= 5 && base.letter === "A"))) ||
      (clef === "bass" && (midi <= 41 || midi >= 60));

    return {
      id: `nsr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      signature,
      clef,
      letter: base.letter,
      octave: base.octave,
      accidental,
      midi,
      pitchClass: ((midi % 12) + 12) % 12,
      displayName,
      isLedger,
      svg: renderNotesSVG({
        clef,
        notes: [{ letter: base.letter, octave: base.octave, accidental }],
        harmonic: true,
      }),
    };
  }

  const fallback = TREBLE_NATURALS[0];
  return {
    id: `nsr_fallback_${Date.now()}`,
    signature: "treble:C4",
    clef: "treble",
    letter: "C",
    octave: 4,
    accidental: "",
    midi: 60,
    pitchClass: 0,
    displayName: "C4",
    isLedger: true,
    svg: renderNotesSVG({ clef: "treble", notes: [fallback], harmonic: true }),
  };
}

export function playEarBattlePrompt(question, playStyle = "melodic_then_harmonic") {
  if (!question) return;
  unlockAudio();
  if (question.audioType === "chord") {
    playChord(question.audioPayload, "broken_then_blocked");
  } else if (question.audioType === "interval") {
    const [m1, m2] = question.audioPayload;
    playInterval(m1, m2, playStyle);
  } else if (question.audioType === "progression") {
    playProgression(question.audioPayload, 0.85);
  }
}

export function playArcadeRoundAudio(session, overrideStyle = null) {
  if (!session || session.finished) return;
  const q = session.questions?.[session.roundIndex];
  if (!q) return;
  unlockAudio();

  if (session.gameId === "ear_battle") {
    playEarBattlePrompt(q);
  } else if (session.gameId === "interval_ear_dojo") {
    playEarBattlePrompt(q, overrideStyle || "melodic_then_harmonic");
  } else if (session.gameId === "rhythm_clapback") {
    playRhythmPattern(q.events, q.tempoBpm, q.countInBeats, q.beatUnit || 1);
  } else if (session.gameId === "melody_playback") {
    playChord(q.tonicChord, "blocked");
    setTimeout(() => playMelody(q.notes, 92), 820);
  }
}

export function playQuestionAudio(audioAction) {
  if (!audioAction) return;
  unlockAudio();
  if (audioAction.type === "interval") {
    playInterval(audioAction.midis[0], audioAction.midis[1], audioAction.harmonic);
  } else if (audioAction.type === "chord") {
    playChord(audioAction.midis, audioAction.mode || "broken_then_blocked");
  } else if (audioAction.type === "cadence") {
    playCadence(audioAction.chords);
  }
}

export function createArcadeSession(
  gameId,
  levelMode = "All",
  prevBestScore = 0,
  extra = {}
) {
  const meta = ARCADE_GAMES.find((g) => g.id === gameId) || ARCADE_GAMES[0];
  const isEarGame = EAR_GAME_IDS.has(meta.id);
  const earLevel = isEarGame ? normalizeEarLevel(levelMode) : levelMode;

  const base = {
    gameId: meta.id,
    title: meta.title,
    icon: meta.icon,
    levelMode: isEarGame ? earLevel : levelMode,
    earLevel,
    directionMode: extra.directionMode || "mix",
    prevBestScore,
    score: 0,
    attempts: 0,
    streak: 0,
    bestCombo: 0,
    hearts: meta.id === "puzzle_rush" ? 3 : null,
    maxHearts: meta.id === "puzzle_rush" ? 3 : null,
    timeLeft: meta.id === "puzzle_rush" ? 60 : meta.id === "note_speed_run" ? 45 : null,
    roundIndex: 0,
    totalRounds:
      meta.id === "ear_battle" || meta.id === "interval_ear_dojo"
        ? 8
        : meta.id === "rhythm_clapback" || meta.id === "melody_playback"
        ? 6
        : null,
    finished: false,
    finishReason: "",
    lastFeedback: null,
    xpEarned: 0,
    isNewBest: false,
    missedQuestions: [],
    showPianoLabels: levelMode === "L3-L5",
    showClue: false,
    tapCount: 0,
    echoInput: [],
    echoInputNames: [],
    echoChecked: false,
    echoOk: false,
  };

  if (meta.id === "puzzle_rush") {
    base.currentQuestion = nextPuzzleRushQuestion(levelMode);
    base.answered = false;
    base.selectedIndex = null;
  } else if (meta.id === "note_speed_run") {
    base.currentNote = generateNoteSpeedQuestion(levelMode);
  } else if (meta.id === "ear_battle") {
    base.questions = generateEarBattleSet(earLevel, 8);
    base.answered = false;
    base.selectedIndex = null;
  } else if (meta.id === "interval_ear_dojo") {
    base.questions = generateIntervalDojoSet(earLevel, base.directionMode, 8);
    base.answered = false;
    base.selectedIndex = null;
  } else if (meta.id === "rhythm_clapback") {
    base.questions = generateRhythmClapbackSet(earLevel, 6);
    base.answered = false;
    base.selectedIndex = null;
  } else if (meta.id === "melody_playback") {
    base.questions = generateMelodyPlaybackSet(earLevel, 6);
    base.answered = false;
    base.selectedIndex = null;
  }

  return base;
}

export function computeArcadeXp(session) {
  if (!session) return 0;
  if (session.gameId === "puzzle_rush") {
    return Math.min(85, 10 + session.score * 4 + (session.bestCombo >= 5 ? 10 : 0));
  }
  if (session.gameId === "note_speed_run") {
    return Math.min(85, 10 + session.score * 3 + (session.bestCombo >= 6 ? 10 : 0));
  }
  const rounds = session.totalRounds || 8;
  const pct = rounds ? Math.round((session.score / rounds) * 100) : 0;
  return session.score * 6 + (pct >= 80 ? 20 : 5);
}

export function finalizeArcadeSession(session, currentState, reason = "complete") {
  if (!session || session.finished) {
    return { nextState: currentState, newlyUnlocked: [] };
  }
  cleanupArcadeTimers();
  session.finished = true;
  session.finishReason = reason;

  let workingState = currentState;
  for (const mq of session.missedQuestions || []) {
    workingState = addMistakeToVault(workingState, mq);
  }

  const total = EAR_GAME_IDS.has(session.gameId)
    ? session.totalRounds || 8
    : Math.max(1, session.attempts);
  const pct = Math.round((session.score / total) * 100);
  const xpEarned = computeArcadeXp(session);

  const rec = recordArcadeResult(workingState, session.gameId, {
    score: session.score,
    total,
    pct,
    xpEarned,
  });

  session.xpEarned = xpEarned;
  session.isNewBest = rec.isNewBest;

  return {
    nextState: rec.state,
    newlyUnlocked: rec.newlyUnlocked,
  };
}

export function startArcadeTimers(session, { onExpire } = {}) {
  cleanupArcadeTimers();
  if (!session || session.finished || typeof session.timeLeft !== "number") return;

  activeTimerId = setInterval(() => {
    if (!session || session.finished) {
      cleanupArcadeTimers();
      return;
    }
    session.timeLeft = Math.max(0, session.timeLeft - 1);
    const timerEl = document.getElementById("arcade-timer-value");
    const pillEl = document.getElementById("arcade-timer-pill");
    if (timerEl) timerEl.textContent = `${session.timeLeft}s`;
    if (pillEl) pillEl.classList.toggle("is-urgent", session.timeLeft <= 10);

    if (session.timeLeft <= 0) {
      cleanupArcadeTimers();
      if (typeof onExpire === "function") onExpire();
    }
  }, 1000);
}

function renderInlineEarLevelBar(session) {
  if (!EAR_GAME_IDS.has(session.gameId)) return "";
  const levels = [
    { id: "L3-L5", label: "L3–L5" },
    { id: "L6", label: "Level 6" },
    { id: "L7", label: "Level 7" },
  ];
  const dirBar =
    session.gameId === "interval_ear_dojo"
      ? `
        <div class="seg-row">
          ${[
            { id: "mix", label: "Up & Down" },
            { id: "up", label: "↗ Above Only" },
            { id: "down", label: "↘ Below Only" },
          ]
            .map(
              (d) =>
                `<button type="button" class="seg-pill ${session.directionMode === d.id ? "active" : ""}" style="min-height:32px; padding:4px 10px; font-size:0.78rem;" data-dojo-dir="${d.id}">${d.label}</button>`
            )
            .join("")}
        </div>
      `
      : "";

  return `
    <div class="level-inline-row">
      <div class="seg-row">
        ${levels
          .map(
            (lvl) =>
              `<button type="button" class="seg-pill ${session.earLevel === lvl.id ? "active" : ""}" style="min-height:32px; padding:4px 11px; font-size:0.78rem;" data-arcade-level="${lvl.id}">${lvl.label}</button>`
          )
          .join("")}
      </div>
      ${dirBar}
    </div>
  `;
}

function renderArcadeHud(session) {
  const heartsHtml =
    typeof session.hearts === "number"
      ? `<span class="hearts-row" aria-label="Lives remaining">${"❤️".repeat(session.hearts)}${"🖤".repeat(
          Math.max(0, (session.maxHearts || 3) - session.hearts)
        )}</span>`
      : `<span class="pill pill-planned">Round ${Math.min(session.roundIndex + 1, session.totalRounds)} / ${session.totalRounds}</span>`;

  const timerHtml =
    typeof session.timeLeft === "number"
      ? `<span class="timer-pill ${session.timeLeft <= 10 ? "is-urgent" : ""}" id="arcade-timer-pill">⏱️ <span id="arcade-timer-value">${session.timeLeft}s</span></span>`
      : "";

  return `
    <div class="arcade-hud">
      <div class="arcade-hud-left">
        <button type="button" class="btn-chess-stone btn-sm" id="arcade-exit-btn">← Exit</button>
        <div class="arcade-title-pill">${session.icon} ${escapeHtml(session.title)}${
          EAR_GAME_IDS.has(session.gameId) ? ` · ${escapeHtml(session.earLevel)}` : ""
        }</div>
      </div>
      <div class="arcade-hud-stats">
        ${heartsHtml}
        <span class="combo-pill">Score: <strong>${session.score}</strong></span>
        ${session.streak >= 2 ? `<span class="combo-pill is-hot">🔥 ${session.streak}</span>` : ""}
        ${timerHtml}
      </div>
    </div>
    ${renderInlineEarLevelBar(session)}
  `;
}

export function renderArcadeGame(containerEl, session, callbacks = {}) {
  if (!containerEl || !session) return;

  if (session.finished) {
    const isEar = EAR_GAME_IDS.has(session.gameId);
    const pct = isEar ? Math.round((session.score / (session.totalRounds || 8)) * 100) : 0;
    const scoreSubtitle = isEar
      ? `${session.score} / ${session.totalRounds} (${pct}%)`
      : `${session.score} Correct${session.finishReason === "out_of_hearts" ? " · Out of Hearts!" : " · Time's Up!"}`;
    const recordText = session.isNewBest
      ? "🏆 NEW PERSONAL BEST!"
      : `Best Record: ${isEar ? `${Math.max(session.prevBestScore || 0, pct)}%` : Math.max(session.prevBestScore || 0, session.score)}`;

    containerEl.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 20px;">
        <div style="font-size:3.2rem;">${session.isNewBest || pct >= 80 || session.score >= 8 ? "🏆" : "⚡"}</div>
        <h1 class="h1" style="margin:8px 0 4px;">${escapeHtml(session.title)} Complete!</h1>
        <div style="font-size:1.45rem; font-weight:900; color:var(--green-edge);">${scoreSubtitle}</div>
        <div style="margin-top:6px; font-weight:800; color:var(--amber-edge);">${recordText}</div>
        <div class="muted" style="margin:8px 0 20px;">+${session.xpEarned} XP earned · Best streak: ${session.bestCombo} 🔥${
          session.missedQuestions?.length
            ? ` · ${session.missedQuestions.length} added to Mistake Vault`
            : ""
        }</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="arcade-replay-btn">Play Again</button>
          <button type="button" class="btn-chess-stone" id="arcade-exit-btn">Back to Play</button>
        </div>
      </div>
    `;
    return;
  }

  if (session.gameId === "puzzle_rush") {
    const q = session.currentQuestion;
    containerEl.innerHTML = `
      <div class="card">
        ${renderArcadeHud(session)}
        <div class="quiz-two-pane" style="margin-top:16px;">
          <div class="quiz-board">
            <div class="kicker">RUSH TOPIC · ${escapeHtml(q.rushSource.replace("_", " ").toUpperCase())}</div>
            <div class="h2" style="margin-top:6px;">${escapeHtml(q.prompt)}</div>
            ${q.visualHtml ? `<div style="margin-top:14px;">${q.visualHtml}</div>` : ""}
            ${
              q.audioAction
                ? `<div style="margin-top:14px;"><button type="button" class="btn-chess-stone btn-sm" id="arcade-play-audio-btn">🔊 Play Audio</button></div>`
                : ""
            }
          </div>
          <div class="quiz-coach">
            <div class="quiz-options">
              ${q.options
                .map((opt, idx) => {
                  let cls = "option-btn";
                  if (session.answered) {
                    if (idx === q.answerIndex) cls += " correct";
                    else if (idx === session.selectedIndex) cls += " wrong";
                  }
                  return `
                    <button type="button" class="${cls}" data-arcade-option="${idx}" ${
                    session.answered ? "disabled" : ""
                  }>
                      <span>${String.fromCharCode(65 + idx)}.</span>
                      <span>${escapeHtml(opt)}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
            ${
              session.lastFeedback
                ? `<div class="arcade-flash ${session.lastFeedback.ok ? "is-ok" : "is-bad"}">${escapeHtml(
                    session.lastFeedback.text
                  )}</div>`
                : ""
            }
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (session.gameId === "note_speed_run") {
    const note = session.currentNote;
    containerEl.innerHTML = `
      <div class="card">
        ${renderArcadeHud(session)}
        <div class="quiz-board" style="margin-top:16px; text-align:center;">
          <div style="display:flex; width:100%; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="kicker">${note.clef.toUpperCase()} CLEF${note.isLedger ? " · LEDGER LINE!" : ""}</span>
            <button type="button" class="btn-chess-stone btn-sm" id="arcade-toggle-labels-btn">
              🏷️ Key Labels: ${session.showPianoLabels ? "ON" : "OFF"}
            </button>
          </div>
          <div class="h2" style="margin:6px 0 10px;">Tap this note on the piano!</div>
          <div style="max-width:300px; margin:0 auto;">${note.svg}</div>
          <div id="arcade-nsr-feedback" class="arcade-flash ${
            session.lastFeedback ? (session.lastFeedback.ok ? "is-ok" : "is-bad") : ""
          }" style="margin-top:10px; min-height:28px;">
            ${session.lastFeedback ? escapeHtml(session.lastFeedback.text) : "Tap the matching white or black key below!"}
          </div>
        </div>
        <div id="arcade-piano-container" style="margin-top:14px;"></div>
      </div>
    `;

    const pianoEl = document.getElementById("arcade-piano-container");
    if (pianoEl) {
      renderInteractivePiano(pianoEl, {
        startMidi: 60,
        endMidi: 77,
        showLabels: session.showPianoLabels,
        onKeyPress: (pressedMidi) => {
          if (session.finished) return;
          unlockAudio();
          playNote(pressedMidi, 0.32, 0, 0.25);
          session.attempts += 1;
          const pressedPc = ((pressedMidi % 12) + 12) % 12;
          if (pressedPc === session.currentNote.pitchClass) {
            session.score += 1;
            session.streak += 1;
            session.bestCombo = Math.max(session.bestCombo, session.streak);
            playChime("correct");
            session.lastFeedback = {
              ok: true,
              text: `✓ ${session.currentNote.displayName}! (${session.streak}🔥)`,
            };
            session.currentNote = generateNoteSpeedQuestion(
              session.levelMode,
              session.currentNote.signature
            );
          } else {
            session.streak = 0;
            playChime("wrong");
            session.lastFeedback = {
              ok: false,
              text: `✗ Look closely — this note is ${session.currentNote.displayName}!`,
            };
          }
          renderArcadeGame(containerEl, session, callbacks);
        },
      });
    }
    return;
  }

  if (session.gameId === "ear_battle" || session.gameId === "interval_ear_dojo") {
    const q = session.questions[session.roundIndex];
    const isDojo = session.gameId === "interval_ear_dojo";
    containerEl.innerHTML = `
      <div class="card">
        ${renderArcadeHud(session)}
        <div class="quiz-two-pane" style="margin-top:16px;">
          <div class="quiz-board" style="text-align:center;">
            <span class="pill pill-dark">${escapeHtml(session.earLevel)} · ${escapeHtml(q.kind)}</span>
            <div class="h2" style="margin-top:4px;">${escapeHtml(q.prompt)}</div>
            <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:12px 0;">
              <button type="button" class="btn-chess-green" id="arcade-play-ear-btn">🔊 Play Sound</button>
              ${
                isDojo
                  ? `
                    <button type="button" class="btn-chess-stone btn-sm" id="arcade-play-melodic-btn">🎵 Broken</button>
                    <button type="button" class="btn-chess-stone btn-sm" id="arcade-play-harmonic-btn">🎹 Together</button>
                  `
                  : ""
              }
            </div>
            <div>
              <button type="button" class="btn-chess-stone btn-sm" id="arcade-toggle-clue-btn">
                ${session.showClue ? "Hide Song Clue" : "💡 Need a Song Clue?"}
              </button>
              ${
                session.showClue
                  ? `<div class="trick-note" style="margin-top:8px;">🎵 ${escapeHtml(q.clue)}</div>`
                  : ""
              }
            </div>
          </div>
          <div class="quiz-coach">
            <div class="quiz-options">
              ${q.options
                .map((opt, idx) => {
                  let cls = "option-btn";
                  if (session.answered) {
                    if (idx === q.answerIndex) cls += " correct";
                    else if (idx === session.selectedIndex) cls += " wrong";
                  }
                  return `
                    <button type="button" class="${cls}" data-arcade-option="${idx}" ${
                    session.answered ? "disabled" : ""
                  }>
                      <span>${String.fromCharCode(65 + idx)}.</span>
                      <span>${escapeHtml(opt)}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
            ${
              session.answered
                ? `
                  <div class="trick-note" style="margin-top:12px;">
                    <strong>${session.selectedIndex === q.answerIndex ? "✓ Golden Ear!" : "Keep Listening:"}</strong>
                    ${escapeHtml(q.explanation)}
                  </div>
                  <button type="button" class="btn-chess-green" id="arcade-next-round-btn" style="margin-top:12px; width:100%;">
                    ${session.roundIndex + 1 < session.totalRounds ? "Next Round →" : "Finish & Collect XP →"}
                  </button>
                `
                : `<div class="muted" style="font-size:0.86rem; margin-top:8px;">Listen carefully without peeking — reveal the song clue if stuck!</div>`
            }
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (session.gameId === "rhythm_clapback") {
    const q = session.questions[session.roundIndex];
    containerEl.innerHTML = `
      <div class="card">
        ${renderArcadeHud(session)}
        <div class="quiz-two-pane" style="margin-top:16px;">
          <div class="quiz-board" style="text-align:center;">
            <span class="pill pill-dark">${escapeHtml(session.earLevel)} · Time Signature ${escapeHtml(q.timeSig)}</span>
            <div class="h2" style="margin-top:4px;">Listen to the count-in + rhythm, then pick the matching bar!</div>
            <button type="button" class="btn-chess-green" id="arcade-play-rhythm-btn">🔊 Play Rhythm (+ Count-In)</button>
            <div class="card-soft" style="width:100%;">
              <div class="kicker" style="margin-bottom:8px;">Practice Clapping First</div>
              <button type="button" class="clap-pad-btn" id="arcade-clap-pad-btn">
                🥁 Tap-Along Pad (Taps: ${session.tapCount})
              </button>
            </div>
          </div>
          <div class="quiz-coach">
            <div class="quiz-options">
              ${q.choices
                .map((choice, idx) => {
                  let cls = "option-btn";
                  if (session.answered) {
                    if (idx === q.answerIndex) cls += " correct";
                    else if (idx === session.selectedIndex) cls += " wrong";
                  }
                  return `
                    <button type="button" class="${cls}" data-arcade-option="${idx}" ${
                    session.answered ? "disabled" : ""
                  }>
                      <span>${String.fromCharCode(65 + idx)}.</span>
                      <span class="rhythm-choice-visual">${escapeHtml(choice.visual)}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
            ${
              session.answered
                ? `
                  <div class="trick-note" style="margin-top:12px;">
                    <strong>${session.selectedIndex === q.answerIndex ? "✓ Steady Beat!" : "Count It Out:"}</strong>
                    <code>${escapeHtml(q.counts)}</code> — ${escapeHtml(q.tip)}
                  </div>
                  <button type="button" class="btn-chess-green" id="arcade-next-round-btn" style="margin-top:12px; width:100%;">
                    ${session.roundIndex + 1 < session.totalRounds ? "Next Rhythm →" : "Finish & Collect XP →"}
                  </button>
                `
                : ""
            }
          </div>
        </div>
      </div>
    `;
    return;
  }

  // Melody Playback Lab
  const q = session.questions[session.roundIndex];
  const slotsHtml = q.expectedMidis
    .map((expMidi, idx) => {
      const filled = idx < session.echoInput.length;
      let slotCls = "playback-slot";
      if (filled) slotCls += " is-filled";
      if (session.echoChecked) {
        slotCls += session.echoInput[idx] === expMidi ? " is-ok" : " is-bad";
      }
      const label = filled ? session.echoInputNames[idx] : idx === 0 ? `${q.names[0]}*` : `${idx + 1}`;
      return `<div class="${slotCls}">${escapeHtml(label)}</div>`;
    })
    .join("");

  containerEl.innerHTML = `
    <div class="card">
      ${renderArcadeHud(session)}
      <div class="quiz-board" style="margin-top:16px; text-align:center;">
        <div style="display:flex; width:100%; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="pill pill-dark">${escapeHtml(session.earLevel)} · ${escapeHtml(q.keyLabel)}</span>
          <span class="pill pill-planned">${q.expectedMidis.length}-Note Melody · Gold Key = Start Note (${escapeHtml(q.names[0])})</span>
        </div>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:8px 0;">
          <button type="button" class="btn-chess-green" id="arcade-play-melody-btn">🔊 Play Tonic + Melody</button>
          <button type="button" class="btn-chess-stone btn-sm" id="arcade-play-tonic-btn">🎹 Tonic Chord</button>
        </div>
        <div class="playback-slots">${slotsHtml}</div>
        ${
          !session.echoChecked
            ? `<div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                <button type="button" class="btn-chess-stone btn-sm" id="arcade-echo-undo-btn" ${session.echoInput.length === 0 ? "disabled" : ""}>⌫ Undo</button>
                <button type="button" class="btn-chess-stone btn-sm" id="arcade-echo-clear-btn" ${session.echoInput.length === 0 ? "disabled" : ""}>↺ Clear</button>
                <button type="button" class="btn-chess-stone btn-sm" id="arcade-echo-reveal-btn">👀 Reveal Answer</button>
              </div>`
            : `<div class="trick-note" style="width:100%; max-width:560px;">
                <strong>${session.echoOk ? "✓ Spot-On Playback!" : "Answer Notes:"}</strong>
                ${escapeHtml(q.names.join(" – "))} · ${escapeHtml(q.hint)}
              </div>
              <button type="button" class="btn-chess-green" id="arcade-next-round-btn">
                ${session.roundIndex + 1 < session.totalRounds ? "Next Melody →" : "Finish & Collect XP →"}
              </button>`
        }
      </div>
      <div id="arcade-playback-piano" style="margin-top:14px;"></div>
    </div>
  `;

  const pbPianoEl = document.getElementById("arcade-playback-piano");
  if (pbPianoEl) {
    renderInteractivePiano(pbPianoEl, {
      startMidi: 55,
      endMidi: 79,
      highlightMidis: [q.startMidi],
      showLabels: true,
      onKeyPress: (pressedMidi) => {
        unlockAudio();
        playNote(pressedMidi, 0.5, 0, 0.28);
        if (session.finished || session.echoChecked) return;
        const slotIdx = session.echoInput.length;
        const label =
          pressedMidi === q.expectedMidis[slotIdx]
            ? q.names[slotIdx]
            : formatMidiName(pressedMidi, q.keyLabel);
        session.echoInput.push(pressedMidi);
        session.echoInputNames.push(label);

        if (session.echoInput.length >= q.expectedMidis.length) {
          session.echoChecked = true;
          session.answered = true;
          session.attempts += 1;
          const ok = session.echoInput.every((m, i) => m === q.expectedMidis[i]);
          session.echoOk = ok;
          if (ok) {
            session.score += 1;
            session.streak += 1;
            session.bestCombo = Math.max(session.bestCombo, session.streak);
            setTimeout(() => playChime("correct"), 220);
          } else {
            session.streak = 0;
            setTimeout(() => playChime("wrong"), 220);
          }
        }
        renderArcadeGame(containerEl, session, callbacks);
      },
    });
  }
}

export function handleArcadeGameClick(target, containerEl, session, callbacks = {}) {
  if (!target || !session) return false;

  if (target.id === "arcade-exit-btn") {
    cleanupArcadeTimers();
    callbacks.onExit?.();
    return true;
  }

  if (target.id === "arcade-replay-btn") {
    cleanupArcadeTimers();
    callbacks.onReplay?.(session.gameId, session.levelMode);
    return true;
  }

  const levelBtn = target.closest("[data-arcade-level]");
  if (levelBtn && EAR_GAME_IDS.has(session.gameId)) {
    const newLevel = levelBtn.dataset.arcadeLevel;
    callbacks.onSwitchLevel?.(session.gameId, newLevel);
    return true;
  }

  const dirBtn = target.closest("[data-dojo-dir]");
  if (dirBtn && session.gameId === "interval_ear_dojo") {
    const newDir = dirBtn.dataset.dojoDir;
    callbacks.onSwitchDirection?.(newDir);
    return true;
  }

  if (target.id === "arcade-toggle-labels-btn" && session.gameId === "note_speed_run") {
    session.showPianoLabels = !session.showPianoLabels;
    renderArcadeGame(containerEl, session, callbacks);
    return true;
  }

  if (target.id === "arcade-play-audio-btn" && session.currentQuestion?.audioAction) {
    playQuestionAudio(session.currentQuestion.audioAction);
    return true;
  }

  if (target.id === "arcade-play-ear-btn") {
    playArcadeRoundAudio(session);
    return true;
  }

  if (target.id === "arcade-play-melodic-btn" && session.gameId === "interval_ear_dojo") {
    playArcadeRoundAudio(session, "melodic");
    return true;
  }

  if (target.id === "arcade-play-harmonic-btn" && session.gameId === "interval_ear_dojo") {
    playArcadeRoundAudio(session, "harmonic");
    return true;
  }

  if (target.id === "arcade-toggle-clue-btn") {
    session.showClue = !session.showClue;
    renderArcadeGame(containerEl, session, callbacks);
    return true;
  }

  if (target.id === "arcade-play-rhythm-btn" && session.gameId === "rhythm_clapback") {
    playArcadeRoundAudio(session);
    return true;
  }

  if (target.id === "arcade-clap-pad-btn" && session.gameId === "rhythm_clapback") {
    unlockAudio();
    playWoodblock(true, 0);
    session.tapCount += 1;
    renderArcadeGame(containerEl, session, callbacks);
    return true;
  }

  if (target.id === "arcade-play-melody-btn" && session.gameId === "melody_playback") {
    playArcadeRoundAudio(session);
    return true;
  }

  if (target.id === "arcade-play-tonic-btn" && session.gameId === "melody_playback") {
    const q = session.questions[session.roundIndex];
    if (q) playChord(q.tonicChord, "blocked");
    return true;
  }

  if (target.id === "arcade-echo-undo-btn" && session.gameId === "melody_playback") {
    if (!session.echoChecked && session.echoInput.length > 0) {
      session.echoInput.pop();
      session.echoInputNames.pop();
      renderArcadeGame(containerEl, session, callbacks);
    }
    return true;
  }

  if (target.id === "arcade-echo-clear-btn" && session.gameId === "melody_playback") {
    if (!session.echoChecked) {
      session.echoInput = [];
      session.echoInputNames = [];
      renderArcadeGame(containerEl, session, callbacks);
    }
    return true;
  }

  if (target.id === "arcade-echo-reveal-btn" && session.gameId === "melody_playback") {
    const q = session.questions[session.roundIndex];
    session.echoChecked = true;
    session.answered = true;
    session.echoOk = false;
    session.attempts += 1;
    session.streak = 0;
    renderArcadeGame(containerEl, session, callbacks);
    if (q) playMelody(q.notes, 92);
    return true;
  }

  if (target.id === "arcade-next-round-btn" && EAR_GAME_IDS.has(session.gameId)) {
    if (session.roundIndex + 1 < session.totalRounds) {
      session.roundIndex += 1;
      session.answered = false;
      session.selectedIndex = null;
      session.showClue = false;
      session.tapCount = 0;
      session.echoInput = [];
      session.echoInputNames = [];
      session.echoChecked = false;
      session.echoOk = false;
      renderArcadeGame(containerEl, session, callbacks);
      playArcadeRoundAudio(session);
    } else {
      callbacks.onComplete?.();
    }
    return true;
  }

  const optBtn = target.closest("[data-arcade-option]");
  if (!optBtn || session.finished || session.answered) return false;

  unlockAudio();
  const idx = Number(optBtn.dataset.arcadeOption);
  session.answered = true;
  session.selectedIndex = idx;
  session.attempts += 1;

  if (session.gameId === "puzzle_rush") {
    const q = session.currentQuestion;
    const ok = idx === q.answerIndex;
    if (ok) {
      session.score += 1;
      session.streak += 1;
      session.bestCombo = Math.max(session.bestCombo, session.streak);
      session.lastFeedback = { ok: true, text: `✓ Fast! (+1)` };
      playChime("correct");
    } else {
      session.streak = 0;
      session.hearts = Math.max(0, (session.hearts ?? 3) - 1);
      session.missedQuestions.push(q);
      session.lastFeedback = {
        ok: false,
        text: `✗ Answer: ${q.options[q.answerIndex]} (-1 ❤️)`,
      };
      playChime("wrong");
    }

    renderArcadeGame(containerEl, session, callbacks);

    if (session.hearts <= 0) {
      activeAdvanceId = setTimeout(() => {
        if (!session.finished) callbacks.onOutOfHearts?.();
      }, 450);
    } else {
      activeAdvanceId = setTimeout(() => {
        if (session.finished) return;
        session.currentQuestion = nextPuzzleRushQuestion(session.levelMode);
        session.answered = false;
        session.selectedIndex = null;
        session.lastFeedback = null;
        renderArcadeGame(containerEl, session, callbacks);
      }, ok ? 340 : 650);
    }
    return true;
  }

  if (
    session.gameId === "ear_battle" ||
    session.gameId === "interval_ear_dojo" ||
    session.gameId === "rhythm_clapback"
  ) {
    const q = session.questions[session.roundIndex];
    const ok = idx === q.answerIndex;
    if (ok) {
      session.score += 1;
      session.streak += 1;
      session.bestCombo = Math.max(session.bestCombo, session.streak);
      playChime("correct");
    } else {
      session.streak = 0;
      playChime("wrong");
    }
    renderArcadeGame(containerEl, session, callbacks);
    return true;
  }

  return false;
}
