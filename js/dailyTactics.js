import { renderKeySignatureSVG } from "./notation.js";
import { unlockAudio, playChord, playInterval, playCadence, playChime } from "./audio.js";
import { getEloTitle, recordDailyTacticsResult } from "./planner.js";
import { addMistakeToVault } from "./quizzes.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function hashDate(dateISO = "2026-12-08") {
  let h = 2166136261;
  const str = String(dateISO);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DAILY_SLOT_KEYSIG = {
  "L3-L5": [
    {
      prompt: "Daily Puzzle 1 · Name the Major key for 1 sharp (F♯):",
      visual: () => renderKeySignatureSVG({ clef: "treble", sharps: 1 }),
      options: ["D Major", "G Major", "F Major", "A Major"],
      answerIndex: 1,
      explain: "Last sharp F♯ + 1 semitone up = G Major!",
    },
    {
      prompt: "Daily Puzzle 1 · Which Major key has 2 flats (B♭, E♭)?",
      visual: () => renderKeySignatureSVG({ clef: "treble", flats: 2 }),
      options: ["F Major", "E♭ Major", "B♭ Major", "G minor"],
      answerIndex: 2,
      explain: "2nd-to-last flat rule: B♭ is 2nd from the end → B♭ Major!",
    },
    {
      prompt: "Daily Puzzle 1 · Name the Major key for 3 sharps (F♯, C♯, G♯):",
      visual: () => renderKeySignatureSVG({ clef: "bass", sharps: 3 }),
      options: ["E Major", "A Major", "D Major", "F♯ minor"],
      answerIndex: 1,
      explain: "3 o'clock on the Wheel = A Major!",
    },
    {
      prompt: "Daily Puzzle 1 · Name the Major key for 1 flat (B♭):",
      visual: () => renderKeySignatureSVG({ clef: "bass", flats: 1 }),
      options: ["F Major", "B♭ Major", "C Major", "D Major"],
      answerIndex: 0,
      explain: "11 o'clock (1 step left from C) = F Major!",
    },
  ],
  L6: [
    {
      prompt: "Daily Puzzle 1 · Name the RELATIVE MINOR key for 3 flats (B♭, E♭, A♭):",
      visual: () => renderKeySignatureSVG({ clef: "treble", flats: 3 }),
      options: ["E♭ Major", "C minor", "G minor", "F minor"],
      answerIndex: 1,
      explain: "3 flats = E♭ Major; count 3 semitones down → C minor (9:00 inner ring)!",
    },
    {
      prompt: "Daily Puzzle 1 · Name the RELATIVE MINOR key for 4 sharps (F♯, C♯, G♯, D♯):",
      visual: () => renderKeySignatureSVG({ clef: "bass", sharps: 4 }),
      options: ["C♯ minor", "G♯ minor", "E Major", "B minor"],
      answerIndex: 0,
      explain: "4 sharps = E Major; 3 semitones down → C♯ minor (Moonlight Sonata key)!",
    },
    {
      prompt: "Daily Puzzle 1 · Which key has 5 sharps (Father Charles Goes Down And)?",
      visual: () => renderKeySignatureSVG({ clef: "treble", sharps: 5 }),
      options: ["E Major", "B Major", "D♭ Major", "F♯ Major"],
      answerIndex: 1,
      explain: "5 o'clock = B Major (and G♯ minor)!",
    },
    {
      prompt: "Daily Puzzle 1 · Name the RELATIVE MINOR for 5 flats (D♭ Major's twin):",
      visual: () => renderKeySignatureSVG({ clef: "bass", flats: 5 }),
      options: ["B♭ minor", "E♭ minor", "F minor", "G minor"],
      answerIndex: 0,
      explain: "5 flats at 7 o'clock = D♭ Major / B♭ minor!",
    },
  ],
};

const DAILY_SLOT_INTERVAL = {
  "L3-L5": [
    {
      prompt: "Daily Puzzle 2 · Listen & identify this heroic opening interval:",
      visualHtml: `<div class="rhythm-card">C4 → G4 (7 semitones)</div>`,
      audio: { type: "interval", midis: [60, 67] },
      options: ["Perfect 4th", "Perfect 5th", "Major 3rd", "Octave (P8)"],
      answerIndex: 1,
      explain: "'Star Wars' / 'Twinkle Twinkle' = Perfect 5th!",
    },
    {
      prompt: "Daily Puzzle 2 · Listen to 'Here Comes the Bride': what interval is this?",
      visualHtml: `<div class="rhythm-card">C4 → F4 (5 semitones)</div>`,
      audio: { type: "interval", midis: [60, 65] },
      options: ["Major 3rd", "Perfect 4th", "Perfect 5th", "Major 6th"],
      answerIndex: 1,
      explain: "5 semitones up from C to F = Perfect 4th!",
    },
    {
      prompt: "Daily Puzzle 2 · Sad 'Greensleeves' opening interval (3 semitones):",
      visualHtml: `<div class="rhythm-card">A4 → C5 (3 semitones)</div>`,
      audio: { type: "interval", midis: [69, 72] },
      options: ["Major 2nd", "Minor 3rd", "Major 3rd", "Perfect 4th"],
      answerIndex: 1,
      explain: "3 semitones = Minor 3rd!",
    },
  ],
  L6: [
    {
      prompt: "Daily Puzzle 2 · Rule of 9! Invert a Major 3rd upside down — what do you get?",
      visualHtml: `<div class="rule9-card"><span class="rule9-badge">RULE OF 9</span> Major 3rd → <strong>?</strong></div>`,
      audio: null,
      options: ["Major 6th", "Minor 6th", "Perfect 5th", "Diminished 6th"],
      answerIndex: 1,
      explain: "9 − 3 = 6, and Major flips to Minor → Minor 6th!",
    },
    {
      prompt: "Daily Puzzle 2 · Rule of 9! Invert an Augmented 4th upside down:",
      visualHtml: `<div class="rule9-card"><span class="rule9-badge">RULE OF 9</span> Aug 4th → <strong>?</strong></div>`,
      audio: null,
      options: ["Diminished 5th", "Perfect 5th", "Augmented 5th", "Minor 5th"],
      answerIndex: 0,
      explain: "9 − 4 = 5, and Augmented flips to Diminished → Diminished 5th!",
    },
    {
      prompt: "Daily Puzzle 2 · Rule of 9! What happens when you invert a Perfect 4th?",
      visualHtml: `<div class="rule9-card"><span class="rule9-badge">RULE OF 9</span> Perfect 4th → <strong>?</strong></div>`,
      audio: null,
      options: ["Major 5th", "Minor 5th", "Perfect 5th", "Diminished 5th"],
      answerIndex: 2,
      explain: "Perfect stays Perfect! 9 − 4 = 5 → Perfect 5th!",
    },
  ],
};

const DAILY_SLOT_CHORD_CADENCE = {
  "L3-L5": [
    {
      prompt: "Daily Puzzle 3 · Hear these 2 chords end like a musical period (V → I). Which cadence?",
      visualHtml: `<div class="rhythm-card">V → I (Home!)</div>`,
      audio: { type: "cadence", chords: [[67, 71, 74], [60, 64, 67]] },
      options: ["Half Cadence (? → V)", "Authentic Cadence (V → I)", "Plagal Cadence", "Broken Scale"],
      answerIndex: 1,
      explain: "V → I sounds completely finished like a Period (.) = Authentic Cadence!",
    },
    {
      prompt: "Daily Puzzle 3 · In 6/8 time, how many BIG dotted-quarter beats are in a bar?",
      visualHtml: `<div class="rhythm-card">6/8 Time · Divide top by 3!</div>`,
      audio: null,
      options: ["6 big beats", "2 big dotted-quarter beats", "3 big beats", "4 big beats"],
      answerIndex: 1,
      explain: "6 ÷ 3 = 2 big dotted-quarter beats per bar (Compound Duple)!",
    },
    {
      prompt: "Daily Puzzle 3 · Listen to this chord: sunny Major or serious Minor?",
      visualHtml: `<div class="rhythm-card">A – C – E</div>`,
      audio: { type: "chord", midis: [57, 60, 64] },
      options: ["Major Triad", "Minor Triad", "Dominant 7th", "Octave"],
      answerIndex: 1,
      explain: "A–C–E (3 semitones + 4 semitones) = Minor Triad!",
    },
  ],
  L6: [
    {
      prompt: "Daily Puzzle 3 · Hear this spicy 4-note chord pulling home! Which L6 chord is it?",
      visualHtml: `<div class="rhythm-card">G – B – D – F (V7 in C)</div>`,
      audio: { type: "chord", midis: [67, 71, 74, 77] },
      options: ["Major Triad", "Minor Triad", "Dominant 7th (V7)", "Plagal Triad"],
      answerIndex: 2,
      explain: "Major triad + minor 7th on top = Dominant 7th (V7)!",
    },
    {
      prompt: "Daily Puzzle 3 · Listen to this ending that pauses like a COMMA (,). Which cadence?",
      visualHtml: `<div class="rhythm-card">IV → V (Suspends on V!)</div>`,
      audio: { type: "cadence", chords: [[65, 69, 72], [67, 71, 74]] },
      options: ["Authentic Cadence (V → I)", "Half Cadence (→ V)", "Diminished Ending", "Deceptive Cadence"],
      answerIndex: 1,
      explain: "Stopping on V leaves you hanging like a Comma (,) = Half Cadence!",
    },
    {
      prompt: "Daily Puzzle 3 · Which tempo mark is L6 Exam shorthand for 'Gradually getting slower'?",
      visualHtml: `<div class="terms-badge">rit. / rall.</div>`,
      audio: null,
      options: ["Accelerando", "Ritardando / Rallentando", "Marcato", "Sforzando"],
      answerIndex: 1,
      explain: "Ritardando (rit.) and Rallentando (rall.) mean gradually slowing down!",
    },
  ],
};

export function generateDailyTactics(dateISO, elo = 800) {
  const tier = elo >= 950 ? "L6" : "L3-L5";
  const h = hashDate(dateISO);

  const ksPool = DAILY_SLOT_KEYSIG[tier];
  const ivPool = DAILY_SLOT_INTERVAL[tier];
  const ccPool = DAILY_SLOT_CHORD_CADENCE[tier];

  const k = ksPool[h % ksPool.length];
  const iv = ivPool[(h >>> 3) % ivPool.length];
  const cc = ccPool[(h >>> 6) % ccPool.length];

  return [
    {
      id: `daily_${dateISO}_1`,
      signature: `daily:${dateISO}:1`,
      tier,
      prompt: k.prompt,
      visualHtml: k.visual(),
      audio: null,
      options: k.options,
      answerIndex: k.answerIndex,
      explanation: k.explain,
    },
    {
      id: `daily_${dateISO}_2`,
      signature: `daily:${dateISO}:2`,
      tier,
      prompt: iv.prompt,
      visualHtml: iv.visualHtml,
      audio: iv.audio,
      options: iv.options,
      answerIndex: iv.answerIndex,
      explanation: iv.explain,
    },
    {
      id: `daily_${dateISO}_3`,
      signature: `daily:${dateISO}:3`,
      tier,
      prompt: cc.prompt,
      visualHtml: cc.visualHtml,
      audio: cc.audio,
      options: cc.options,
      answerIndex: cc.answerIndex,
      explanation: cc.explain,
    },
  ];
}

export function createDailySession(dateISO, elo = 800) {
  return {
    dateISO,
    tier: elo >= 950 ? "L6" : "L3-L5",
    puzzles: generateDailyTactics(dateISO, elo),
    index: 0,
    correct: 0,
    answered: false,
    selectedIndex: null,
    finished: false,
    xpEarned: 0,
    eloDelta: 0,
  };
}

export function playDailyAudio(puzzle) {
  if (!puzzle?.audio) return;
  unlockAudio();
  if (puzzle.audio.type === "interval") {
    playInterval(puzzle.audio.midis[0], puzzle.audio.midis[1], false);
  } else if (puzzle.audio.type === "chord") {
    playChord(puzzle.audio.midis, "broken_then_blocked");
  } else if (puzzle.audio.type === "cadence") {
    playCadence(puzzle.audio.chords);
  }
}

export function renderDailyBanner(state, dateISO) {
  const elo = state.gamification.elo || 800;
  const rank = getEloTitle(elo);
  const doneToday = state.gamification.lastDailyDate === dateISO;
  const streak = state.gamification.dailyStreak || 0;

  return `
    <section class="daily-card">
      <div class="card-head" style="gap:12px;">
        <div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="elo-pill">${rank.icon} Rating ${elo} · ${escapeHtml(rank.title)}</span>
            ${streak > 0 ? `<span class="combo-pill is-hot">🔥 ${streak}-Day Streak</span>` : ""}
          </div>
          <div class="h2" style="margin-top:8px;">⚡ Daily 3-Puzzle Tactics</div>
          <div class="muted" style="font-size:0.88rem;">
            ${
              doneToday
                ? "Today's 3 tactics are complete! Replay anytime for bonus warm-up practice."
                : `Solve 3 fast puzzles (${elo >= 950 ? "Level 6" : "L3–L5"} tier) to boost your Theory Rating!`
            }
          </div>
        </div>
        <button type="button" class="${doneToday ? "btn-chess-stone" : "btn-chess-amber"}" id="start-daily-tactics-btn">
          ${doneToday ? "↻ Replay Today's 3 Puzzles" : "▶ Solve Daily 3 →"}
        </button>
      </div>
    </section>
  `;
}

export function renderDailyRunner(session, state) {
  if (!session) return "";
  if (session.finished) {
    const elo = state.gamification.elo || 800;
    const rank = getEloTitle(elo);
    return `
      <section class="card" style="text-align:center; padding:28px 20px;">
        <div style="font-size:3rem;">${session.correct === 3 ? "🏆" : "⚡"}</div>
        <h2 class="h1" style="margin:6px 0;">Daily 3-Puzzle Tactics Complete!</h2>
        <div style="font-size:1.35rem; font-weight:900; color:var(--green-edge);">${session.correct} / ${session.puzzles.length} Solved</div>
        <div style="margin-top:8px; display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          <span class="elo-pill">${rank.icon} Rating ${elo} (${session.eloDelta >= 0 ? "+" : ""}${session.eloDelta})</span>
          <span class="combo-pill is-hot">+${session.xpEarned} XP</span>
        </div>
        <div style="margin-top:18px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="daily-exit-btn">Done ✓</button>
        </div>
      </section>
    `;
  }

  const p = session.puzzles[session.index];
  return `
    <section class="card">
      <div class="card-head" style="margin-bottom:12px;">
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="btn-chess-stone btn-sm" id="daily-exit-btn">← Close</button>
          <span class="pill pill-dark">Daily ${session.index + 1} / ${session.puzzles.length}</span>
        </div>
        <span class="elo-pill">♟️ ${state.gamification.elo || 800} (${p.tier})</span>
      </div>
      <div class="quiz-two-pane">
        <div class="quiz-board" style="text-align:center;">
          <div class="h2">${escapeHtml(p.prompt)}</div>
          ${p.visualHtml ? `<div style="width:100%; margin-top:8px;">${p.visualHtml}</div>` : ""}
          ${
            p.audio
              ? `<button type="button" class="btn-chess-stone btn-sm" id="daily-audio-btn">🔊 Play Sound</button>`
              : ""
          }
        </div>
        <div class="quiz-coach">
          <div class="quiz-options">
            ${p.options
              .map((opt, idx) => {
                let cls = "option-btn";
                if (session.answered) {
                  if (idx === p.answerIndex) cls += " correct";
                  else if (idx === session.selectedIndex) cls += " wrong";
                }
                return `<button type="button" class="${cls}" data-daily-option="${idx}" ${
                  session.answered ? "disabled" : ""
                }>${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}</button>`;
              })
              .join("")}
          </div>
          ${
            session.answered
              ? `
                <div class="trick-note">
                  <strong>${session.selectedIndex === p.answerIndex ? "✅ Sharp!" : "Remember:"}</strong>
                  ${escapeHtml(p.explanation)}
                </div>
                <button type="button" class="btn-chess-green" id="daily-next-btn">
                  ${session.index + 1 < session.puzzles.length ? "Next Daily Puzzle →" : "Finish & Claim Rating →"}
                </button>
              `
              : ""
          }
        </div>
      </div>
    </section>
  `;
}

export function handleDailyClick(target, session, state, { onUpdateState, onRender, onExit, onToast }) {
  if (!target || !session) return false;

  if (target.id === "daily-exit-btn") {
    onExit();
    return true;
  }

  if (target.id === "daily-audio-btn") {
    playDailyAudio(session.puzzles[session.index]);
    return true;
  }

  if (target.id === "daily-next-btn") {
    if (session.index + 1 < session.puzzles.length) {
      session.index += 1;
      session.answered = false;
      session.selectedIndex = null;
      onRender();
      const nextP = session.puzzles[session.index];
      if (nextP?.audio) playDailyAudio(nextP);
    } else {
      session.finished = true;
      const res = recordDailyTacticsResult(state, {
        dateISO: session.dateISO,
        correct: session.correct,
        total: session.puzzles.length,
      });
      session.xpEarned = res.xpEarned;
      session.eloDelta = res.eloDelta;
      playChime("levelup");
      onUpdateState(res.state);
      res.newlyUnlocked.forEach((b) => onToast(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    }
    return true;
  }

  const optBtn = target.closest("[data-daily-option]");
  if (!optBtn || session.answered || session.finished) return false;

  unlockAudio();
  const idx = Number(optBtn.dataset.dailyOption);
  const p = session.puzzles[session.index];
  session.answered = true;
  session.selectedIndex = idx;
  if (idx === p.answerIndex) {
    session.correct += 1;
    playChime("correct");
  } else {
    playChime("wrong");
    const nextWithVault = addMistakeToVault(state, {
      ...p,
      gameId: "daily_tactics",
      level: p.tier,
    });
    onUpdateState(nextWithVault, { render: false });
  }
  onRender();
  return true;
}
