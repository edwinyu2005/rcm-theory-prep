import { renderInteractivePiano } from "./notation.js";
import { unlockAudio, playNote, playMelody, playChime } from "./audio.js";
import { recordLabResult } from "./planner.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const SCALE_MISSIONS = [
  {
    id: "sc_c_maj",
    title: "C Major",
    isHarmonicMinor: false,
    keySigText: "0 sharps, 0 flats",
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
    names: ["C", "D", "E", "F", "G", "A", "B", "C"],
    steps: ["W", "W", "H", "W", "W", "W", "H"],
    tip: "All white keys! Notice the half steps at E–F and B–C.",
  },
  {
    id: "sc_g_maj",
    title: "G Major",
    isHarmonicMinor: false,
    keySigText: "1 sharp (F♯)",
    midis: [67, 69, 71, 72, 74, 76, 78, 79],
    names: ["G", "A", "B", "C", "D", "E", "F♯", "G"],
    steps: ["W", "W", "H", "W", "W", "W", "H"],
    tip: "Remember F♯ on step 7 so B–C and F♯–G keep the Major formula!",
  },
  {
    id: "sc_d_maj",
    title: "D Major",
    isHarmonicMinor: false,
    keySigText: "2 sharps (F♯, C♯)",
    midis: [62, 64, 66, 67, 69, 71, 73, 74],
    names: ["D", "E", "F♯", "G", "A", "B", "C♯", "D"],
    steps: ["W", "W", "H", "W", "W", "W", "H"],
    tip: "F♯ and C♯ keep steps 3→4 (F♯–G) and 7→8 (C♯–D) as Half steps!",
  },
  {
    id: "sc_f_maj",
    title: "F Major",
    isHarmonicMinor: false,
    keySigText: "1 flat (B♭)",
    midis: [65, 67, 69, 70, 72, 74, 76, 77],
    names: ["F", "G", "A", "B♭", "C", "D", "E", "F"],
    steps: ["W", "W", "H", "W", "W", "W", "H"],
    tip: "Step 4 pulls down onto B♭ (Half step A → B♭)!",
  },
  {
    id: "sc_bb_maj",
    title: "B♭ Major",
    isHarmonicMinor: false,
    keySigText: "2 flats (B♭, E♭)",
    midis: [58, 60, 62, 63, 65, 67, 69, 70],
    names: ["B♭", "C", "D", "E♭", "F", "G", "A", "B♭"],
    steps: ["W", "W", "H", "W", "W", "W", "H"],
    tip: "Starts AND finishes on B♭, dipping onto E♭ at step 4!",
  },
  {
    id: "sc_a_hm",
    title: "A Harmonic Minor",
    isHarmonicMinor: true,
    keySigText: "0 key sig + raised G♯!",
    midis: [57, 59, 60, 62, 64, 65, 68, 69],
    names: ["A", "B", "C", "D", "E", "F", "G♯", "A"],
    steps: ["W", "H", "W", "W", "H", "⚡1½", "H"],
    tip: "TRAP ALERT! Step 7 jumps 3 semitones F → G♯ (Leading-Tone Boost)!",
  },
  {
    id: "sc_e_hm",
    title: "E Harmonic Minor",
    isHarmonicMinor: true,
    keySigText: "1 sharp (F♯) + raised D♯!",
    midis: [64, 66, 67, 69, 71, 72, 75, 76],
    names: ["E", "F♯", "G", "A", "B", "C", "D♯", "E"],
    steps: ["W", "H", "W", "W", "H", "⚡1½", "H"],
    tip: "Uses key-signature F♯ on step 2, then leaps C → D♯ on step 7!",
  },
  {
    id: "sc_d_hm",
    title: "D Harmonic Minor",
    isHarmonicMinor: true,
    keySigText: "1 flat (B♭) + raised C♯!",
    midis: [62, 64, 65, 67, 69, 70, 73, 74],
    names: ["D", "E", "F", "G", "A", "B♭", "C♯", "D"],
    steps: ["W", "H", "W", "W", "H", "⚡1½", "H"],
    tip: "Has BOTH a flat (B♭) AND a raised sharp 7th (C♯) — exotic 1½-step leap!",
  },
  {
    id: "sc_g_hm",
    title: "G Harmonic Minor",
    isHarmonicMinor: true,
    keySigText: "2 flats (B♭, E♭) + raised F♯!",
    midis: [67, 69, 70, 72, 74, 75, 78, 79],
    names: ["G", "A", "B♭", "C", "D", "E♭", "F♯", "G"],
    steps: ["W", "H", "W", "W", "H", "⚡1½", "H"],
    tip: "B♭ & E♭ from the key signature, plus F♯ raised on step 7!",
  },
  {
    id: "sc_c_hm",
    title: "C Harmonic Minor",
    isHarmonicMinor: true,
    keySigText: "3 flats (B♭, E♭, A♭) + raised B♮!",
    midis: [60, 62, 63, 65, 67, 68, 71, 72],
    names: ["C", "D", "E♭", "F", "G", "A♭", "B♮", "C"],
    steps: ["W", "H", "W", "W", "H", "⚡1½", "H"],
    tip: "The key sig flattens B♭, so raising step 7 makes B NATURAL (B♮)!",
  },
];

export function createScaleStepperSession() {
  return {
    labId: "scale_stepper",
    title: "Scale Stepper",
    icon: "🪜",
    missions: SCALE_MISSIONS,
    missionIdx: 0,
    progressIdx: 0, // how many notes of current scale are unlocked (0..8)
    completedIds: [],
    feedback: null,
    finished: false,
    xpEarned: 0,
    eloDelta: 0,
  };
}

export function renderScaleStepper(containerEl, session) {
  if (!containerEl || !session) return;

  if (session.finished) {
    const count = session.completedIds.length;
    containerEl.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 20px;">
        <div style="font-size:3rem;">🪜</div>
        <h1 class="h1" style="margin:8px 0;">Scale Stepper Complete!</h1>
        <div style="font-size:1.4rem; font-weight:900; color:var(--green-edge);">${count} / ${session.missions.length} Scales Mastered</div>
        <div class="muted" style="margin:8px 0 20px;">+${session.xpEarned} XP · +${session.eloDelta} Rating</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="sc-replay-btn">Climb Scales Again</button>
          <button type="button" class="btn-chess-stone" id="lab-exit-btn">← Back to Music Lab</button>
        </div>
      </div>
    `;
    return;
  }

  const m = session.missions[session.missionIdx] || session.missions[0];
  const scaleDone = session.progressIdx >= m.midis.length;
  const completedSet = new Set(session.completedIds);

  const missionPillsHtml = session.missions
    .map(
      (item, idx) => `
        <button type="button" class="lesson-step-pill ${idx === session.missionIdx ? "active" : completedSet.has(item.id) ? "done" : ""}" data-sc-mission="${idx}">
          ${completedSet.has(item.id) ? "✓ " : ""}${escapeHtml(item.title)}
        </button>
      `
    )
    .join("");

  const ladderHtml = m.names
    .map((name, idx) => {
      const unlocked = idx < session.progressIdx;
      const isNext = idx === session.progressIdx;
      const isBoost = m.isHarmonicMinor && idx === 6 && unlocked;
      const stoneCls = `scale-stone ${unlocked ? "is-done" : ""} ${isNext ? "is-next" : ""} ${isBoost ? "is-boost" : ""}`;
      const gapHtml =
        idx < m.steps.length
          ? `<span class="scale-gap ${m.steps[idx].includes("⚡") ? "is-boost" : ""}">${escapeHtml(m.steps[idx])}</span>`
          : "";
      return `
        <div class="${stoneCls}">${unlocked || idx === 0 ? escapeHtml(name) : "?"}</div>
        ${gapHtml}
      `;
    })
    .join("");

  containerEl.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="lab-exit-btn">← Exit</button>
          <span class="pill ${m.isHarmonicMinor ? "pill-minor" : "pill-done"}">${m.isHarmonicMinor ? "⚡ Harmonic Minor Trap" : "☀️ Major Scale"}</span>
          <span class="pill pill-dark">Built: ${session.completedIds.length}/${session.missions.length}</span>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn-chess-stone btn-sm" id="sc-demo-btn">🔊 Hear Scale</button>
          <button type="button" class="btn-chess-amber btn-sm" id="sc-finish-btn">Save &amp; Finish ✓</button>
        </div>
      </div>

      <div class="lesson-step-pills" style="margin-top:12px;">${missionPillsHtml}</div>

      <div class="quiz-board" style="margin-top:14px; text-align:center;">
        <div class="kicker">${escapeHtml(m.keySigText)}</div>
        <h2 class="h1" style="margin:4px 0;">Build: ${escapeHtml(m.title)}</h2>
        <div class="muted" style="font-size:0.86rem;">💡 ${escapeHtml(m.tip)}</div>
        <div class="scale-ladder" style="margin-top:10px;">${ladderHtml}</div>

        ${
          session.feedback
            ? `<div class="arcade-flash ${session.feedback.ok ? "is-ok" : "is-bad"}" style="width:100%;">${escapeHtml(session.feedback.text)}</div>`
            : `<div class="muted" style="font-size:0.86rem; margin-top:8px;">Tap the keys on the piano below from bottom note (gold key) up 1 octave!</div>`
        }

        ${
          scaleDone
            ? `<div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
                <button type="button" class="btn-chess-green" id="sc-next-scale-btn">
                  ${session.missionIdx + 1 < session.missions.length ? "Next Scale Mission →" : "Claim Scale Master XP →"}
                </button>
              </div>`
            : ""
        }
      </div>

      <div id="scale-stepper-piano" style="margin-top:14px;"></div>
    </div>
  `;

  const pianoEl = document.getElementById("scale-stepper-piano");
  if (pianoEl) {
    renderInteractivePiano(pianoEl, {
      startMidi: 55,
      endMidi: 79,
      highlightMidis: [m.midis[0]],
      showLabels: true,
      onKeyPress: (pressedMidi) => {
        unlockAudio();
        playNote(pressedMidi, 0.48, 0, 0.27);
        if (session.finished || session.progressIdx >= m.midis.length) return;

        const targetMidi = m.midis[session.progressIdx];
        if (pressedMidi === targetMidi) {
          const hitName = m.names[session.progressIdx];
          const wasBoost = m.isHarmonicMinor && session.progressIdx === 6;
          session.progressIdx += 1;

          if (session.progressIdx >= m.midis.length) {
            if (!session.completedIds.includes(m.id)) {
              session.completedIds.push(m.id);
            }
            session.feedback = {
              ok: true,
              text: `🎉 ${m.title} complete! Listen to your scale!`,
            };
            playChime("correct");
            setTimeout(
              () => playMelody(m.midis.map((midi) => ({ midi, beats: 0.45 })), 120),
              260
            );
          } else if (wasBoost) {
            playChime("correct");
            session.feedback = {
              ok: true,
              text: `⚡ LEADING-TONE BOOST! Nailed raised 7th ${hitName}! Hit ${m.names[7]} to finish!`,
            };
          } else {
            session.feedback = {
              ok: true,
              text: `✓ ${hitName}! (${session.progressIdx}/${m.midis.length})`,
            };
          }
        } else {
          playChime("wrong");
          const prevLabel =
            session.progressIdx > 0 ? m.steps[session.progressIdx - 1] : "Start";
          session.feedback = {
            ok: false,
            text:
              session.progressIdx === 0
                ? `Start on the highlighted gold key (${m.names[0]})!`
                : `Oops! Step ${session.progressIdx + 1} needs ${prevLabel} from ${m.names[session.progressIdx - 1]}!`,
          };
        }
        renderScaleStepper(containerEl, session);
      },
    });
  }
}

export function handleScaleStepperClick(target, containerEl, session, state, callbacks = {}) {
  if (!target || !session) return false;

  if (target.id === "sc-replay-btn") {
    callbacks.onReplay?.("scale_stepper");
    return true;
  }

  const missionBtn = target.closest("[data-sc-mission]");
  if (missionBtn) {
    session.missionIdx = Number(missionBtn.dataset.scMission);
    session.progressIdx = 0;
    session.feedback = null;
    renderScaleStepper(containerEl, session);
    return true;
  }

  if (target.id === "sc-demo-btn") {
    const m = session.missions[session.missionIdx] || session.missions[0];
    unlockAudio();
    playMelody(m.midis.map((midi) => ({ midi, beats: 0.48 })), 120);
    return true;
  }

  if (target.id === "sc-next-scale-btn") {
    if (session.missionIdx + 1 < session.missions.length) {
      session.missionIdx += 1;
      session.progressIdx = 0;
      session.feedback = null;
      renderScaleStepper(containerEl, session);
    } else {
      finishScaleSession(containerEl, session, state, callbacks);
    }
    return true;
  }

  if (target.id === "sc-finish-btn") {
    finishScaleSession(containerEl, session, state, callbacks);
    return true;
  }

  return false;
}

function finishScaleSession(containerEl, session, state, callbacks) {
  if (session.finished) return;
  session.finished = true;
  const count = session.completedIds.length;
  const pct = Math.round((count / session.missions.length) * 100);
  const res = recordLabResult(state, "scale_stepper", {
    score: count,
    total: session.missions.length,
    pct,
    xpEarned: count * 12 + (count >= 4 ? 15 : 5),
    eloDelta: count >= 4 ? 14 : 6,
  });
  session.xpEarned = res.xpEarned;
  session.eloDelta = res.eloDelta;
  playChime("levelup");
  callbacks.onUpdateState?.(res.state, { render: false });
  renderScaleStepper(containerEl, session);
  res.newlyUnlocked.forEach((b) => callbacks.onToast?.(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
}
