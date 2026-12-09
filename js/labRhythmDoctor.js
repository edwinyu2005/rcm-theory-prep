import { unlockAudio, playRhythmPattern, playChime } from "./audio.js";
import { recordLabResult } from "./planner.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const REST_CHOICES = [
  { id: "eighth", beats: 0.5, symbol: "𝄾", label: "Eighth Rest (½)" },
  { id: "quarter", beats: 1, symbol: "𝄽", label: "Quarter Rest (1)" },
  { id: "dotted_quarter", beats: 1.5, symbol: "𝄽.", label: "Dotted Quarter Rest (1½)" },
  { id: "half", beats: 2, symbol: "𝄼", label: "Half Rest (2)" },
];

export const RHYTHM_DOCTOR_PUZZLES = [
  {
    id: "rd_44_quarter",
    level: "L3-L5",
    timeSig: "4/4",
    totalBeats: 4,
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    beforeEvents: [{ beats: 1, sym: "♩" }, { beats: 0.5, sym: "♪" }, { beats: 0.5, sym: "♪" }],
    gapBeats: 1,
    afterEvents: [{ beats: 1, sym: "♩" }],
    answerId: "quarter",
    countExplain: "1 + ½ + ½ = 2 beats before the gap, plus 1 beat after = 3 beats. Needs 1 Quarter Rest (𝄽) to hit 4!",
  },
  {
    id: "rd_44_half",
    level: "L3-L5",
    timeSig: "4/4",
    totalBeats: 4,
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    beforeEvents: [{ beats: 1, sym: "♩" }],
    gapBeats: 2,
    afterEvents: [{ beats: 1, sym: "♩" }],
    answerId: "half",
    countExplain: "Beat 1 + silence through beats 2–3 + beat 4 = needs a Half Rest (𝄼 = 2 beats)!",
  },
  {
    id: "rd_44_eighth",
    level: "L6",
    timeSig: "4/4",
    totalBeats: 4,
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    beforeEvents: [{ beats: 1.5, sym: "♩." }],
    gapBeats: 0.5,
    afterEvents: [{ beats: 2, sym: "𝅗𝅥" }],
    answerId: "eighth",
    countExplain: "Dotted quarter (1½) + Half note (2) = 3½ beats. Needs an Eighth Rest (𝄾 = ½ beat) to complete beat 2!",
  },
  {
    id: "rd_44_dotted_q",
    level: "L6",
    timeSig: "4/4",
    totalBeats: 4,
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    beforeEvents: [{ beats: 1, sym: "♩" }, { beats: 0.5, sym: "♪" }],
    gapBeats: 1.5,
    afterEvents: [{ beats: 1, sym: "♩" }],
    answerId: "dotted_quarter",
    countExplain: "1 + ½ + 1 = 2½ beats present in 4/4 → missing 1½ beats = Dotted Quarter Rest (𝄽.)!",
  },
  {
    id: "rd_34_quarter",
    level: "L3-L5",
    timeSig: "3/4",
    totalBeats: 3,
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    beforeEvents: [{ beats: 1, sym: "♩" }],
    gapBeats: 1,
    afterEvents: [{ beats: 1, sym: "♩" }],
    answerId: "quarter",
    countExplain: "In 3/4 waltz time, beat 1 + missing beat 2 + beat 3 = Quarter Rest (𝄽)!",
  },
  {
    id: "rd_34_eighth",
    level: "L6",
    timeSig: "3/4",
    totalBeats: 3,
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    beforeEvents: [{ beats: 1.5, sym: "♩." }],
    gapBeats: 0.5,
    afterEvents: [{ beats: 1, sym: "♩" }],
    answerId: "eighth",
    countExplain: "Dotted quarter (1½) + Quarter (1) = 2½ beats → missing ½ beat = Eighth Rest (𝄾)!",
  },
  {
    id: "rd_34_half",
    level: "L3-L5",
    timeSig: "3/4",
    totalBeats: 3,
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    beforeEvents: [{ beats: 1, sym: "♩" }],
    gapBeats: 2,
    afterEvents: [],
    answerId: "half",
    countExplain: "Beat 1 is a quarter note; beats 2 and 3 are completely silent = Half Rest (𝄼)!",
  },
  {
    id: "rd_34_dotted_q",
    level: "L6",
    timeSig: "3/4",
    totalBeats: 3,
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    beforeEvents: [{ beats: 0.5, sym: "♪" }, { beats: 0.5, sym: "♪" }],
    gapBeats: 1.5,
    afterEvents: [{ beats: 0.5, sym: "♪" }],
    answerId: "dotted_quarter",
    countExplain: "Two eighths (1) + final eighth (½) = 1½ beats → missing 1½ = Dotted Quarter Rest (𝄽.)!",
  },
  {
    id: "rd_68_dotted_q",
    level: "L6",
    timeSig: "6/8",
    totalBeats: 3,
    tempoBpm: 96,
    countInBeats: 2,
    beatUnit: 1.5,
    beforeEvents: [{ beats: 1.5, sym: "♩." }],
    gapBeats: 1.5,
    afterEvents: [],
    answerId: "dotted_quarter",
    countExplain: "6/8 has two big dotted-quarter beats! Beat 1 is sound, Beat 2 is silent = Dotted Quarter Rest (𝄽.)!",
  },
  {
    id: "rd_68_eighth",
    level: "L6",
    timeSig: "6/8",
    totalBeats: 3,
    tempoBpm: 96,
    countInBeats: 2,
    beatUnit: 1.5,
    beforeEvents: [{ beats: 1, sym: "♩" }],
    gapBeats: 0.5,
    afterEvents: [{ beats: 1.5, sym: "♩." }],
    answerId: "eighth",
    countExplain: "First 6/8 beat has a quarter (2 eighths) + missing 3rd eighth = Eighth Rest (𝄾)!",
  },
  {
    id: "rd_98_dotted_q",
    level: "L6",
    timeSig: "9/8",
    totalBeats: 4.5,
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1.5,
    beforeEvents: [{ beats: 1.5, sym: "♩." }, { beats: 1.5, sym: "♩." }],
    gapBeats: 1.5,
    afterEvents: [],
    answerId: "dotted_quarter",
    countExplain: "9/8 has THREE big dotted-quarter beats! The 3rd big beat is silent = Dotted Quarter Rest (𝄽.)!",
  },
  {
    id: "rd_98_eighth",
    level: "L6",
    timeSig: "9/8",
    totalBeats: 4.5,
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1.5,
    beforeEvents: [{ beats: 1.5, sym: "♩." }, { beats: 1, sym: "♩" }],
    gapBeats: 0.5,
    afterEvents: [{ beats: 1.5, sym: "♩." }],
    answerId: "eighth",
    countExplain: "Middle big beat of 9/8 has a quarter note (2 eighths) → needs 1 Eighth Rest (𝄾) to finish that group of 3!",
  },
];

export function createRhythmDoctorSession() {
  const rounds = shuffle(RHYTHM_DOCTOR_PUZZLES).slice(0, 6);
  return {
    labId: "rhythm_doctor",
    title: "Rhythm Doctor",
    icon: "🩺",
    rounds,
    index: 0,
    score: 0,
    answered: false,
    selectedChoiceId: null,
    finished: false,
    xpEarned: 0,
    eloDelta: 0,
  };
}

export function playDoctorMeasure(puzzle) {
  if (!puzzle) return;
  unlockAudio();
  const fullEvents = [
    ...puzzle.beforeEvents.map((e) => ({ beats: e.beats })),
    { beats: puzzle.gapBeats, rest: true },
    ...puzzle.afterEvents.map((e) => ({ beats: e.beats })),
  ];
  playRhythmPattern(fullEvents, puzzle.tempoBpm, puzzle.countInBeats, puzzle.beatUnit);
}

export function renderRhythmDoctor(containerEl, session) {
  if (!containerEl || !session) return;

  if (session.finished) {
    const pct = Math.round((session.score / session.rounds.length) * 100);
    containerEl.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 20px;">
        <div style="font-size:3rem;">${pct >= 80 ? "🩺" : "🩹"}</div>
        <h1 class="h1" style="margin:8px 0;">Rhythm Surgery Complete!</h1>
        <div style="font-size:1.4rem; font-weight:900; color:var(--green-edge);">${session.score} / ${session.rounds.length} Measures Fixed (${pct}%)</div>
        <div class="muted" style="margin:8px 0 20px;">+${session.xpEarned} XP · +${session.eloDelta} Rating</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="rd-replay-btn">Fix More Measures</button>
          <button type="button" class="btn-chess-stone" id="lab-exit-btn">← Back to Music Lab</button>
        </div>
      </div>
    `;
    return;
  }

  const p = session.rounds[session.index];
  const answerRest = REST_CHOICES.find((r) => r.id === p.answerId);
  const fixedOk = session.answered && session.selectedChoiceId === p.answerId;

  const beforeHtml = p.beforeEvents
    .map((e) => `<span class="measure-chip">${escapeHtml(e.sym)}</span>`)
    .join("");
  const afterHtml = p.afterEvents
    .map((e) => `<span class="measure-chip">${escapeHtml(e.sym)}</span>`)
    .join("");
  const gapHtml = session.answered
    ? `<span class="measure-gap is-fixed">${escapeHtml(answerRest.symbol)}</span>`
    : `<span class="measure-gap">? Rest</span>`;

  containerEl.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="lab-exit-btn">← Exit</button>
          <span class="pill pill-dark">Case ${session.index + 1} / ${session.rounds.length}</span>
          <span class="pill pill-planned">Time Sig: ${escapeHtml(p.timeSig)}</span>
        </div>
        <span class="combo-pill">Fixed: <strong>${session.score}</strong></span>
      </div>

      <div class="quiz-two-pane" style="margin-top:16px;">
        <div class="quiz-board" style="text-align:center;">
          <div class="kicker">DIAGNOSE THE BROKEN BAR</div>
          <div class="h2">Which rest heals this ${escapeHtml(p.timeSig)} measure?</div>
          <div class="measure-bar">
            <span class="measure-chip" style="background:var(--sidebar-bg); color:#fff;">${escapeHtml(p.timeSig)}</span>
            ${beforeHtml}
            ${gapHtml}
            ${afterHtml}
          </div>
          <button type="button" class="btn-chess-green" id="rd-play-btn">🔊 Hear Measure (+ Count-In)</button>
        </div>

        <div class="quiz-coach">
          <div class="quiz-options">
            ${REST_CHOICES.map((c) => {
              let cls = "option-btn";
              if (session.answered) {
                if (c.id === p.answerId) cls += " correct";
                else if (c.id === session.selectedChoiceId) cls += " wrong";
              }
              return `
                <button type="button" class="${cls}" data-rd-choice="${c.id}" ${
                session.answered ? "disabled" : ""
              }>
                  <span style="font-size:1.25rem; margin-right:8px;">${escapeHtml(c.symbol)}</span>
                  <span>${escapeHtml(c.label)}</span>
                </button>
              `;
            }).join("")}
          </div>
          ${
            session.answered
              ? `
                <div class="trick-note">
                  <strong>${fixedOk ? "✅ Measure Healed!" : "Doctor's Note:"}</strong>
                  ${escapeHtml(p.countExplain)}
                </div>
                <button type="button" class="btn-chess-green" id="rd-next-btn">
                  ${session.index + 1 < session.rounds.length ? "Next Patient →" : "Finish Shift →"}
                </button>
              `
              : `<div class="muted" style="font-size:0.86rem;">Count all visible notes, then pick the missing rest!</div>`
          }
        </div>
      </div>
    </div>
  `;
}

export function handleRhythmDoctorClick(target, containerEl, session, state, callbacks = {}) {
  if (!target || !session) return false;

  if (target.id === "rd-replay-btn") {
    callbacks.onReplay?.("rhythm_doctor");
    return true;
  }

  if (target.id === "rd-play-btn") {
    playDoctorMeasure(session.rounds[session.index]);
    return true;
  }

  if (target.id === "rd-next-btn") {
    if (session.index + 1 < session.rounds.length) {
      session.index += 1;
      session.answered = false;
      session.selectedChoiceId = null;
      renderRhythmDoctor(containerEl, session);
      playDoctorMeasure(session.rounds[session.index]);
    } else {
      session.finished = true;
      const pct = Math.round((session.score / session.rounds.length) * 100);
      const res = recordLabResult(state, "rhythm_doctor", {
        score: session.score,
        total: session.rounds.length,
        pct,
        xpEarned: session.score * 7 + (pct >= 80 ? 15 : 5),
      });
      session.xpEarned = res.xpEarned;
      session.eloDelta = res.eloDelta;
      playChime("levelup");
      callbacks.onUpdateState?.(res.state, { render: false });
      renderRhythmDoctor(containerEl, session);
      res.newlyUnlocked.forEach((b) => callbacks.onToast?.(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    }
    return true;
  }

  const choiceBtn = target.closest("[data-rd-choice]");
  if (!choiceBtn || session.answered || session.finished) return false;

  unlockAudio();
  const choiceId = choiceBtn.dataset.rdChoice;
  const p = session.rounds[session.index];
  session.answered = true;
  session.selectedChoiceId = choiceId;

  if (choiceId === p.answerId) {
    session.score += 1;
    playChime("correct");
    setTimeout(() => playDoctorMeasure(p), 220);
  } else {
    playChime("wrong");
  }
  renderRhythmDoctor(containerEl, session);
  return true;
}
