import { generateQuestion, addMistakeToVault } from "./quizzes.js";
import { renderNotesSVG, renderInteractivePiano } from "./notation.js";
import {
  unlockAudio,
  playNote,
  playInterval,
  playChord,
  playCadence,
  playProgression,
  playChime,
} from "./audio.js";
import { recordArcadeResult } from "./planner.js";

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
    title: "Ear Battle (L7 Prep)",
    icon: "🎧",
    badge: "8 Audio Rounds",
    tag: "Level 7 Ear Prep",
    desc: "Pure listening challenge! Tell apart Major, Minor, Dom7 & Dim7 chords, intervals, and I–IV–V–V7 chord progressions.",
  },
];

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

let activeTimerId = null;
let activeAdvanceId = null;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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
      (clef === "treble" && (midi <= 60 || base.octave >= 5 && base.letter === "A")) ||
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

const EAR_INTERVAL_TYPES = [
  { name: "Minor 3rd", st: 3, clue: "Sad sigh / 'Greensleeves'" },
  { name: "Major 3rd", st: 4, clue: "Bright skip / 'When the Saints'" },
  { name: "Perfect 4th", st: 5, clue: "Fanfare / 'Here Comes the Bride'" },
  { name: "Perfect 5th", st: 7, clue: "Heroic leap / 'Star Wars' or 'Twinkle'" },
  { name: "Major 6th", st: 9, clue: "Warm stretch / 'My Bonnie Lies Over the Ocean'" },
  { name: "Octave (P8)", st: 12, clue: "Same letter high! / 'Over the Rainbow'" },
];

const EAR_CHORD_TYPES = [
  { name: "Major Triad", intervals: [0, 4, 7], clue: "Sunny, solid, settled sound" },
  { name: "Minor Triad", intervals: [0, 3, 7], clue: "Darker, thoughtful, serious colour" },
  { name: "Dominant 7th (V7)", intervals: [0, 4, 7, 10], clue: "Tense & bluesy — begs to pull back home!" },
  { name: "Diminished 7th", intervals: [0, 3, 6, 9], clue: "Spooky, suspenseful mystery chord!" },
];

const EAR_PROGRESSIONS = [
  {
    name: "I – V – I",
    clue: "Home → Strong Away tension → crisp Authentic resolution home.",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 7, r + 11, r + 14],
      [r, r + 4, r + 7],
    ],
  },
  {
    name: "I – IV – I",
    clue: "Home → Soft 'Amen' lift → warm Plagal return home.",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 5, r + 9, r + 12],
      [r, r + 4, r + 7],
    ],
  },
  {
    name: "I – IV – V – I",
    clue: "Classic 4-chord journey: Home → Subdominant → Dominant → Home!",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 5, r + 9, r + 12],
      [r + 7, r + 11, r + 14],
      [r, r + 4, r + 7],
    ],
  },
  {
    name: "I – IV – V7 – I",
    clue: "4 chords with extra crunchy Dominant 7th spice on chord #3!",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 5, r + 9, r + 12],
      [r - 5, r - 1, r + 2, r + 5],
      [r, r + 4, r + 7],
    ],
  },
];

export function generateEarBattleSet(levelMode = "All", count = 8) {
  const roots = [60, 62, 65, 67, 58, 64]; // C4, D4, F4, G4, Bb3, E4
  const questions = [];

  for (let i = 0; i < count; i++) {
    const mod = i % 3;
    const root = pick(roots);

    if (mod === 0) {
      // Chord quality question (Major/Minor/Dom7/Dim7)
      const availableChords =
        levelMode === "L3-L5" ? EAR_CHORD_TYPES.slice(0, 3) : EAR_CHORD_TYPES;
      const target = pick(availableChords);
      const midis = target.intervals.map((iv) => root + iv);
      const options = availableChords.map((c) => c.name);
      questions.push({
        id: `ear_chord_${i}_${Date.now()}`,
        kind: "Chord Colour",
        prompt: "Listen to this chord (broken then blocked). Which chord quality do you hear?",
        clue: target.clue,
        options,
        answerIndex: options.indexOf(target.name),
        audioType: "chord",
        audioPayload: midis,
        explanation: `${target.name}: ${target.clue}.`,
      });
    } else if (mod === 1) {
      // Interval question
      const availableIntervals =
        levelMode === "L3-L5"
          ? EAR_INTERVAL_TYPES.filter((x) => x.st !== 9)
          : EAR_INTERVAL_TYPES;
      const target = pick(availableIntervals);
      const distractors = shuffle(availableIntervals.filter((x) => x.name !== target.name)).slice(0, 3);
      const choices = shuffle([target, ...distractors]);
      questions.push({
        id: `ear_int_${i}_${Date.now()}`,
        kind: "Interval Ear",
        prompt: "Hear the two notes (stepped then together). What interval is this?",
        clue: `Song clue: ${target.clue}`,
        options: choices.map((c) => c.name),
        answerIndex: choices.findIndex((c) => c.name === target.name),
        audioType: "interval",
        audioPayload: [root, root + target.st],
        explanation: `${target.name} (${target.st} semitones): ${target.clue}.`,
      });
    } else {
      // Progression question (RCM L7 Ear Prep)
      const target = pick(EAR_PROGRESSIONS);
      const options = EAR_PROGRESSIONS.map((p) => p.name);
      questions.push({
        id: `ear_prog_${i}_${Date.now()}`,
        kind: "L7 Chord Progression",
        prompt: "Listen closely to the chord sequence. Which Roman numeral progression matches?",
        clue: target.clue,
        options,
        answerIndex: options.indexOf(target.name),
        audioType: "progression",
        audioPayload: target.build(root),
        explanation: `${target.name} — ${target.clue}`,
      });
    }
  }

  return shuffle(questions);
}

export function playEarBattlePrompt(question) {
  if (!question) return;
  unlockAudio();
  if (question.audioType === "chord") {
    playChord(question.audioPayload, "broken_then_blocked");
  } else if (question.audioType === "interval") {
    const [m1, m2] = question.audioPayload;
    playInterval(m1, m2, false);
  } else if (question.audioType === "progression") {
    playProgression(question.audioPayload, 0.85);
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

export function createArcadeSession(gameId, levelMode = "All", prevBestScore = 0) {
  const meta = ARCADE_GAMES.find((g) => g.id === gameId) || ARCADE_GAMES[0];
  const base = {
    gameId: meta.id,
    title: meta.title,
    icon: meta.icon,
    levelMode,
    prevBestScore,
    score: 0,
    attempts: 0,
    streak: 0,
    bestCombo: 0,
    hearts: meta.id === "puzzle_rush" ? 3 : null,
    maxHearts: meta.id === "puzzle_rush" ? 3 : null,
    timeLeft: meta.id === "puzzle_rush" ? 60 : meta.id === "note_speed_run" ? 45 : null,
    roundIndex: 0,
    totalRounds: meta.id === "ear_battle" ? 8 : null,
    finished: false,
    finishReason: "",
    lastFeedback: null,
    xpEarned: 0,
    isNewBest: false,
    missedQuestions: [],
    showPianoLabels: levelMode === "L3-L5",
  };

  if (meta.id === "puzzle_rush") {
    base.currentQuestion = nextPuzzleRushQuestion(levelMode);
    base.answered = false;
    base.selectedIndex = null;
  } else if (meta.id === "note_speed_run") {
    base.currentNote = generateNoteSpeedQuestion(levelMode);
  } else if (meta.id === "ear_battle") {
    base.questions = generateEarBattleSet(levelMode, 8);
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
  const pct = session.totalRounds ? Math.round((session.score / session.totalRounds) * 100) : 0;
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

  const total =
    session.gameId === "ear_battle"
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
        <div class="arcade-title-pill">${session.icon} ${escapeHtml(session.title)}</div>
      </div>
      <div class="arcade-hud-stats">
        ${heartsHtml}
        <span class="combo-pill">Score: <strong>${session.score}</strong></span>
        ${session.streak >= 2 ? `<span class="combo-pill is-hot">🔥 ${session.streak}</span>` : ""}
        ${timerHtml}
      </div>
    </div>
  `;
}

export function renderArcadeGame(containerEl, session, callbacks = {}) {
  if (!containerEl || !session) return;

  if (session.finished) {
    const scoreSubtitle =
      session.gameId === "ear_battle"
        ? `${session.score} / ${session.totalRounds} (${Math.round((session.score / (session.totalRounds || 8)) * 100)}%)`
        : `${session.score} Correct${session.finishReason === "out_of_hearts" ? " · Out of Hearts!" : " · Time's Up!"}`;
    const recordText = session.isNewBest
      ? "🏆 NEW PERSONAL BEST!"
      : `Best Record: ${Math.max(session.prevBestScore || 0, session.score)}`;

    containerEl.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 20px;">
        <div style="font-size:3.2rem;">${session.isNewBest || session.score >= 8 ? "🏆" : "⚡"}</div>
        <h1 class="h1" style="margin:8px 0 4px;">${escapeHtml(session.title)} Complete!</h1>
        <div style="font-size:1.45rem; font-weight:900; color:var(--green-edge);">${scoreSubtitle}</div>
        <div style="margin-top:6px; font-weight:800; color:var(--amber-dark);">${recordText}</div>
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
        <div class="quiz-split" style="margin-top:16px;">
          <div class="quiz-stage-pane">
            <div class="kicker">RUSH TOPIC · ${escapeHtml(q.rushSource.replace("_", " ").toUpperCase())}</div>
            <div class="h2" style="margin-top:6px;">${escapeHtml(q.prompt)}</div>
            ${q.visualHtml ? `<div style="margin-top:14px;">${q.visualHtml}</div>` : ""}
            ${
              q.audioAction
                ? `<div style="margin-top:14px;"><button type="button" class="btn-chess-stone btn-sm" id="arcade-play-audio-btn">🔊 Play Audio</button></div>`
                : ""
            }
          </div>
          <div class="quiz-answer-pane">
            <div class="quiz-options">
              ${q.options
                .map((opt, idx) => {
                  let cls = "quiz-option";
                  if (session.answered) {
                    if (idx === q.answerIndex) cls += " is-correct";
                    else if (idx === session.selectedIndex) cls += " is-wrong";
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
        <div class="quiz-stage-pane" style="margin-top:16px; text-align:center;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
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

  // Ear Battle (L7 Prep)
  const q = session.questions[session.roundIndex];
  containerEl.innerHTML = `
    <div class="card">
      ${renderArcadeHud(session)}
      <div class="quiz-split" style="margin-top:16px;">
        <div class="quiz-stage-pane" style="text-align:center;">
          <div class="kicker">RCM LEVEL 7 EAR PREP · ${escapeHtml(q.kind.toUpperCase())}</div>
          <div class="h2" style="margin-top:8px;">${escapeHtml(q.prompt)}</div>
          <div style="margin:20px 0 12px;">
            <button type="button" class="btn-chess-green" id="arcade-play-ear-btn">🔊 Play Sound</button>
          </div>
          <div class="muted" style="font-size:0.86rem;">💡 Clue: ${escapeHtml(q.clue)}</div>
        </div>
        <div class="quiz-answer-pane">
          <div class="quiz-options">
            ${q.options
              .map((opt, idx) => {
                let cls = "quiz-option";
                if (session.answered) {
                  if (idx === q.answerIndex) cls += " is-correct";
                  else if (idx === session.selectedIndex) cls += " is-wrong";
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
                <div class="trick-box" style="margin-top:12px;">
                  <strong>${session.selectedIndex === q.answerIndex ? "✓ Golden Ear!" : "Keep Listening:"}</strong>
                  ${escapeHtml(q.explanation)}
                </div>
                <button type="button" class="btn-chess-green" id="arcade-next-round-btn" style="margin-top:12px; width:100%;">
                  ${session.roundIndex + 1 < session.totalRounds ? "Next Round →" : "Finish Ear Battle →"}
                </button>
              `
              : `<div class="muted" style="font-size:0.86rem; margin-top:8px;">Press <strong>🔊 Play Sound</strong> as many times as you like!</div>`
          }
        </div>
      </div>
    </div>
  `;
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

  if (target.id === "arcade-toggle-labels-btn" && session.gameId === "note_speed_run") {
    session.showPianoLabels = !session.showPianoLabels;
    renderArcadeGame(containerEl, session, callbacks);
    return true;
  }

  if (target.id === "arcade-play-audio-btn" && session.currentQuestion?.audioAction) {
    playQuestionAudio(session.currentQuestion.audioAction);
    return true;
  }

  if (target.id === "arcade-play-ear-btn" && session.gameId === "ear_battle") {
    playEarBattlePrompt(session.questions[session.roundIndex]);
    return true;
  }

  if (target.id === "arcade-next-round-btn" && session.gameId === "ear_battle") {
    if (session.roundIndex + 1 < session.totalRounds) {
      session.roundIndex += 1;
      session.answered = false;
      session.selectedIndex = null;
      renderArcadeGame(containerEl, session, callbacks);
      playEarBattlePrompt(session.questions[session.roundIndex]);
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

  if (session.gameId === "ear_battle") {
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
