import {
  createRhythmDoctorSession,
  renderRhythmDoctor,
  handleRhythmDoctorClick,
  playDoctorMeasure,
} from "./labRhythmDoctor.js";
import {
  createScaleStepperSession,
  renderScaleStepper,
  handleScaleStepperClick,
} from "./labScaleStepper.js";
import {
  createSoundtrackSession,
  renderSoundtrack,
  handleSoundtrackClick,
  clearSoundtrackTimers,
} from "./labSoundtrack.js";
import {
  createTimeMachineSession,
  renderTimeMachine,
  handleTimeMachineClick,
  playTimeMachineClip,
} from "./labTimeMachine.js";
import {
  createMockExamSession,
  renderMockExam,
  handleMockExamClick,
  handleMockExamChange,
  cleanupMockExamTimers,
} from "./mockExamRunner.js";

export function cleanupLabTimers() {
  clearSoundtrackTimers();
  cleanupMockExamTimers();
}

export const LAB_MODULES = [
  {
    id: "rhythm_doctor",
    title: "Rhythm Doctor",
    icon: "🩺",
    badge: "3/4, 4/4, 6/8 & 9/8",
    desc: "Fix broken measures by snapping in the exact missing rest — hear your repaired bar play back!",
  },
  {
    id: "scale_stepper",
    title: "Scale Stepper",
    icon: "🪜",
    badge: "Major & Harmonic Minor",
    desc: "Climb scales on the piano! Spot the sneaky #7 Leading-Tone Boost in Harmonic Minor.",
  },
  {
    id: "soundtrack_builder",
    title: "Movie Soundtrack Builder",
    icon: "🎬",
    badge: "Chords & Cadences",
    desc: "Compose 4-scene movie trailers with Major, Minor, V7 Cliffhanger, and Dim7 Villain pads!",
  },
  {
    id: "time_machine",
    title: "Time Machine: Baroque vs Classical",
    icon: "🕵️",
    badge: "RCM L6 History",
    desc: "Hear authentic era clips and solve quirky clues about Bach, Mozart, and Chopin!",
  },
];

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function createLabSession(labId) {
  if (labId === "rhythm_doctor") {
    const s = createRhythmDoctorSession();
    if (typeof window !== "undefined") {
      playDoctorMeasure(s.rounds[0]);
    }
    return s;
  }
  if (labId === "scale_stepper") {
    return createScaleStepperSession();
  }
  if (labId === "soundtrack_builder") {
    return createSoundtrackSession();
  }
  if (labId === "time_machine") {
    const s = createTimeMachineSession();
    if (typeof window !== "undefined") {
      playTimeMachineClip(s.rounds[0]);
    }
    return s;
  }
  if (labId === "mock_exam") {
    return createMockExamSession(null, "exam");
  }
  const meta = LAB_MODULES.find((m) => m.id === labId) || LAB_MODULES[0];
  return {
    labId: meta.id,
    title: meta.title,
    icon: meta.icon,
  };
}

export function renderLabView(containerEl, activeLabSession, state) {
  if (!containerEl) return;

  if (!activeLabSession) {
    const labStats = state.gamification.labStats || {};
    const mockHist = state.gamification.mockExamHistory || [];
    const bestMock = mockHist.reduce((best, item) => Math.max(best, item.pct || 0), 0);
    containerEl.innerHTML = `
      <div class="special-banner">
        <div>
          <div class="kicker">Official Digital Exam Simulator · 25 or 100 Marks</div>
          <div class="h2" style="margin-top:2px;">📝 RCM Level 6 Online Mock Exams</div>
          <div class="muted" style="margin-top:2px;">15-min Mini Mock (25m) &amp; two 60-min Full Exams (100m) with click-to-place interactive staff, dropdowns &amp; section score breakdown!${
            mockHist.length > 0 ? ` · <strong>Best: ${bestMock}%</strong>` : ""
          }</div>
        </div>
        <button type="button" class="btn-chess-green" data-start-lab="mock_exam">Open Mock Exams →</button>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <div class="kicker">Creative &amp; Detective Workshop</div>
            <h1 class="h1" style="margin-top:2px;">🧪 Music Lab</h1>
            <div class="muted">Build scales, fix broken measures, score mini movie trailers &amp; travel back to Bach &amp; Mozart!</div>
          </div>
          <span class="elo-pill">♟️ Rating ${state.gamification.elo || 800}</span>
        </div>
      </div>

      <div class="lab-grid">
        ${LAB_MODULES.map((m) => {
          const st = labStats[m.id];
          const bestTxt =
            m.id === "scale_stepper" || m.id === "soundtrack_builder"
              ? st
                ? `Best ${st.bestScore}`
                : ""
              : st
              ? `Best ${st.bestPct}%`
              : "";
          return `
            <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
              <div>
                <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; flex-wrap:wrap;">
                  <span class="pill pill-planned">${escapeHtml(m.badge)}</span>
                  ${bestTxt ? `<span class="pill pill-done">${escapeHtml(bestTxt)}</span>` : ""}
                </div>
                <div class="h2" style="margin-top:10px;">${m.icon} ${escapeHtml(m.title)}</div>
                <div class="muted" style="margin-top:4px;">${escapeHtml(m.desc)}</div>
              </div>
              <button type="button" class="btn-chess-green" data-start-lab="${m.id}">Open ${escapeHtml(m.title)} →</button>
            </div>
          `;
        }).join("")}
      </div>
    `;
    return;
  }

  if (activeLabSession.labId === "rhythm_doctor") {
    renderRhythmDoctor(containerEl, activeLabSession);
    return;
  }
  if (activeLabSession.labId === "scale_stepper") {
    renderScaleStepper(containerEl, activeLabSession);
    return;
  }
  if (activeLabSession.labId === "soundtrack_builder") {
    renderSoundtrack(containerEl, activeLabSession);
    return;
  }
  if (activeLabSession.labId === "time_machine") {
    renderTimeMachine(containerEl, activeLabSession);
    return;
  }
  if (activeLabSession.labId === "mock_exam") {
    renderMockExam(containerEl, activeLabSession, state);
    return;
  }

  containerEl.innerHTML = `
    <div class="card" style="text-align:center; padding:32px 20px;">
      <div style="font-size:2.6rem;">${activeLabSession.icon}</div>
      <h2 class="h1" style="margin:8px 0;">${escapeHtml(activeLabSession.title)}</h2>
      <div class="muted" style="margin-bottom:18px;">Opening module...</div>
      <button type="button" class="btn-chess-stone" id="lab-exit-btn">← Back to Music Lab</button>
    </div>
  `;
}

export function handleLabClick(target, containerEl, session, state, callbacks = {}) {
  if (!target || !session) return false;
  if (target.id === "lab-exit-btn") {
    cleanupLabTimers();
    callbacks.onExit?.();
    return true;
  }
  if (session.labId === "rhythm_doctor") {
    return handleRhythmDoctorClick(target, containerEl, session, state, callbacks);
  }
  if (session.labId === "scale_stepper") {
    return handleScaleStepperClick(target, containerEl, session, state, callbacks);
  }
  if (session.labId === "soundtrack_builder") {
    return handleSoundtrackClick(target, containerEl, session, state, callbacks);
  }
  if (session.labId === "time_machine") {
    return handleTimeMachineClick(target, containerEl, session, state, callbacks);
  }
  if (session.labId === "mock_exam") {
    return handleMockExamClick(target, containerEl, session, state, callbacks);
  }
  return false;
}

export function handleLabChange(target, containerEl, session, state) {
  if (!target || !session) return false;
  if (session.labId === "mock_exam") {
    return handleMockExamChange(target, containerEl, session, state);
  }
  return false;
}
