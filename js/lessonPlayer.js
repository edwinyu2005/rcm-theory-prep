import {
  renderInteractivePiano,
  renderNotesSVG,
  renderKeySignatureSVG,
  renderKeySigAndNotesSVG,
} from "./notation.js";
import { WHEEL_SLICES, renderWheelSVG } from "./wheelOfFifths.js";
import { getMasterpiecesForKey, getMasterpieceById } from "./keyMasterpieces.js";
import {
  unlockAudio,
  playNote,
  playInterval,
  playChord,
  playCadence,
  playMelody,
  playChime,
} from "./audio.js";
import { addMistakeToVault } from "./quizzes.js";
import { recordLessonStep, completeWeekLesson } from "./planner.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function createLessonSession(lesson, weekNumber, savedProgress = null) {
  const startStep = Math.max(
    0,
    Math.min(lesson.steps.length - 1, savedProgress?.lastStep || 0)
  );
  return {
    lesson,
    weekNumber,
    stepIdx: startStep,
    explorerTabIdx: 0,
    pianoPromptIdx: 0,
    pianoFeedback: null,
    flippedCards: new Set(),
    rhythmPatternIdx: 0,
    activePulseIdx: -1,
    diagIndex: 0,
    diagAnswers: {}, // qId -> chosenIdx
    diagChecked: {}, // qId -> boolean
    diagScore: 0,
    diagFinished: false,
    diagShowHint: false,
    builderQIdx: 0,
    builderAIdx: 0,
    wheelSelectedIdx: lesson.steps[startStep]?.initialIdx ?? 0,
    wheelSelectedRing: lesson.steps[startStep]?.initialRing ?? "major",
    wheelClef: "treble",
    wheelChallengeIdx: 0,
    wheelChallengeFeedback: null,
    wheelFoundIdxs: [],
    wheelFoundKeys: [],
  };
}

let wheelAnimTimers = [];

function clearWheelTimers() {
  wheelAnimTimers.forEach((id) => clearTimeout(id));
  wheelAnimTimers = [];
}

function setPlayingStaffNotes(indices = []) {
  if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
  const active = new Set(indices);
  document.querySelectorAll("[data-staff-note]").forEach((g) => {
    const idx = Number(g.dataset?.staffNote);
    g.classList?.toggle("is-playing", active.has(idx));
  });
}

function playAndAnimateWheelArpeggio(midis, { resetExisting = true } = {}) {
  if (resetExisting) clearWheelTimers();
  unlockAudio();
  playChord(midis, "broken");
  midis.forEach((_, idx) => {
    const t = setTimeout(() => setPlayingStaffNotes([idx]), idx * 200);
    wheelAnimTimers.push(t);
  });
  const endT = setTimeout(() => setPlayingStaffNotes([]), midis.length * 200 + 250);
  wheelAnimTimers.push(endT);
}

function renderWheelMnemonicStrip(slice) {
  const isFlatSide = slice.side === "flat";
  const letters = isFlatSide
    ? ["B", "E", "A", "D", "G", "C", "F"]
    : ["F", "C", "G", "D", "A", "E", "B"];
  const phrase = isFlatSide
    ? "Battle Ends And Down Goes Charles' Father (Flats)"
    : "Father Charles Goes Down And Ends Battle (Sharps)";
  const activeSet = new Set(slice.accidentalLetters || []);
  const activeCls = isFlatSide ? "is-flat" : "is-sharp";
  const sym = isFlatSide ? "♭" : "♯";

  return `
    <div style="margin-top:10px;">
      <div class="mnemonic-strip">
        ${letters
          .map((lt) => {
            const on = activeSet.has(lt);
            return `<span class="mnemonic-tile ${on ? activeCls : ""}">${lt}${on ? sym : ""}</span>`;
          })
          .join("")}
      </div>
      <div class="muted" style="font-size:0.74rem; font-weight:700; margin-top:4px; text-align:center;">${phrase}</div>
    </div>
  `;
}

function playStepAudio(audioAction) {
  if (!audioAction) return;
  unlockAudio();
  if (audioAction.type === "interval") {
    playInterval(audioAction.midis[0], audioAction.midis[1], "melodic_then_harmonic");
  } else if (audioAction.type === "chord") {
    playChord(audioAction.midis, "broken_then_blocked");
  } else if (audioAction.type === "cadence") {
    playCadence(audioAction.chords);
  } else if (audioAction.type === "melody") {
    playMelody(audioAction.notes, 96);
  }
}

export function getDiagnosticResult(session) {
  const diagStep = session.lesson.steps.find((s) => s.type === "diagnostic");
  if (!diagStep) return { total: 0, correct: 0, pct: 100 };
  const total = diagStep.questions.length;
  let correct = 0;
  for (const q of diagStep.questions) {
    if (session.diagAnswers[q.id] === q.answerIndex) correct++;
  }
  const pct = total ? Math.round((correct / total) * 100) : 0;
  return { total, correct, pct, answeredCount: Object.keys(session.diagAnswers).length };
}

export function renderLessonPlayer(containerEl, session, state) {
  if (!containerEl || !session) return;
  const { lesson, weekNumber, stepIdx } = session;
  const step = lesson.steps[stepIdx];
  const progressPct = Math.round(((stepIdx + 1) / lesson.steps.length) * 100);
  const diagStats = getDiagnosticResult(session);

  const stepPillsHtml = lesson.steps
    .map(
      (s, i) => `
        <button type="button" class="lesson-step-pill ${i === stepIdx ? "active" : i < stepIdx ? "done" : ""}" data-lesson-step="${i}">
          ${i < stepIdx ? "✓ " : `${i + 1}. `}${escapeHtml(s.label)}
        </button>
      `
    )
    .join("");

  let leftPaneHtml = "";
  let rightPaneHtml = "";

  if (step.type === "wheel_lab") {
    const isChallenge = step.mode === "challenge";
    const slice = WHEEL_SLICES[session.wheelSelectedIdx] || WHEEL_SLICES[0];
    const selectedRing = session.wheelSelectedRing || "major";
    const isMinor = selectedRing === "minor";
    const wheelSvg = renderWheelSVG({
      selectedIdx: session.wheelSelectedIdx,
      selectedRing,
      mode: step.mode,
      foundKeys: session.wheelFoundKeys,
      foundIdxs: session.wheelFoundIdxs,
    });

    leftPaneHtml = `
      <div class="wheel-stage">${wheelSvg}</div>
      <div class="wheel-controls">
        ${
          !isChallenge
            ? `
              <button type="button" class="btn-chess-stone btn-sm" id="wheel-step-left-btn">← +1 Flat</button>
              <button type="button" class="btn-chess-stone btn-sm" id="wheel-spin-btn">🎰 Mystery Spin</button>
              <button type="button" class="btn-chess-stone btn-sm" id="wheel-step-right-btn">+1 Sharp →</button>
              <button type="button" class="btn-chess-stone btn-sm" id="wheel-jump-fifth-btn">🚀 Jump +5th</button>
              <div style="width:100%; display:flex; flex-wrap:wrap; justify-content:center; gap:8px;">
                <button type="button" class="btn-chess-green btn-sm" id="wheel-play-broken-btn">🎵 Play ${isMinor ? "Minor" : "Major"} Broken</button>
                <button type="button" class="btn-chess-stone btn-sm" id="wheel-play-blocked-btn">🎹 Blocked Chord</button>
                <button type="button" class="btn-chess-stone btn-sm" id="wheel-play-pair-btn">👯 Hear Major ↔ Minor</button>
              </div>
            `
            : `<div class="muted" style="font-weight:800;">Tap the OUTER ring (Major) or INNER ring (Minor) directly on the wheel!</div>`
        }
      </div>
    `;

    if (isChallenge) {
      const chIdx = session.wheelChallengeIdx;
      const doneAll = chIdx >= step.challenges.length;
      const ch = step.challenges[chIdx];
      rightPaneHtml = `
        <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Wheel Quest ${Math.min(chIdx + 1, step.challenges.length)}/${step.challenges.length}</span>
        <h2 class="h2">${escapeHtml(step.title)}</h2>
        <p style="margin:0;">${escapeHtml(step.coachText)}</p>
        ${
          doneAll
            ? `<div class="celebrate-box">🎉 All ${step.challenges.length} Dual-Ring Wheel Quests Cleared! Click <strong>Next Step →</strong> below for your Mastery Quiz.</div>`
            : `
              <div class="card-soft">
                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                  <span class="pill ${ch.targetRing === "minor" ? "pill-minor" : "pill-done"}">
                    ${ch.targetRing === "minor" ? "🌙 INNER RING (MINOR)" : "☀️ OUTER RING (MAJOR)"}
                  </span>
                  <span class="kicker">Find This Slice</span>
                </div>
                <div class="h2" style="margin-top:6px;">${escapeHtml(ch.prompt)}</div>
                <div class="muted" style="margin-top:6px; font-size:0.84rem;">💡 ${escapeHtml(ch.hint)}</div>
              </div>
            `
        }
        ${
          session.wheelChallengeFeedback
            ? `<div class="trick-note" style="background:${session.wheelChallengeFeedback.ok ? "var(--green-soft)" : "var(--red-soft)"}; border-color:${session.wheelChallengeFeedback.ok ? "#86efac" : "#fca5a5"}; color:${session.wheelChallengeFeedback.ok ? "var(--green-ink)" : "#991b1b"};">${escapeHtml(session.wheelChallengeFeedback.text)}</div>`
            : ""
        }
      `;
    } else {
      const tonicGroup = isMinor ? slice.minorTonic : slice.majorTonic;
      const activeNotes = tonicGroup?.[session.wheelClef] || [];
      const activeTitle = isMinor ? slice.minor : slice.major;
      const twinLabel = isMinor ? `Relative Major Twin: ${slice.major}` : `Relative Minor Twin: ${slice.minor}`;
      const activeStory = isMinor ? slice.minorStoryTip || slice.storyTip : slice.storyTip;
      const tonicLine = activeNotes.map((item) => item.label || item.letter).join(" – ");

      const keySigAndNotesSvg = renderKeySigAndNotesSVG({
        clef: session.wheelClef,
        sharps: slice.sharps,
        flats: slice.idx === 6 ? 0 : slice.flats,
        notes: activeNotes,
        accentColor: isMinor ? "#7c3aed" : "#5d8a32",
      });

      rightPaneHtml = `
        <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Interactive Clock</span>
        <h2 class="h2">${escapeHtml(step.title)}</h2>
        <p style="margin:0;">${escapeHtml(step.coachText)}</p>

        <div class="card-soft">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="pill ${isMinor ? "pill-minor" : "pill-done"}">${isMinor ? "🌙 MINOR" : "☀️ MAJOR"}</span>
              <span class="pill pill-dark">${escapeHtml(slice.clockLabel)}</span>
              <strong style="font-size:1.08rem;">${escapeHtml(activeTitle)}</strong>
            </div>
            <div style="display:flex; gap:4px;">
              <button type="button" class="seg-pill ${session.wheelClef === "treble" ? "active" : ""}" style="min-height:30px; padding:3px 9px; font-size:0.74rem;" data-wheel-clef="treble">Treble</button>
              <button type="button" class="seg-pill ${session.wheelClef === "bass" ? "active" : ""}" style="min-height:30px; padding:3px 9px; font-size:0.74rem;" data-wheel-clef="bass">Bass</button>
            </div>
          </div>
          <div class="muted" style="font-size:0.82rem; font-weight:800; margin-bottom:8px;">👯 ${escapeHtml(twinLabel)} · Broken Tonic: <strong>${escapeHtml(tonicLine)}</strong></div>
          ${keySigAndNotesSvg}
          <div style="font-weight:800; font-size:0.86rem; margin-top:8px;">🔑 ${escapeHtml(slice.accidentalsText)}</div>
          ${renderWheelMnemonicStrip(slice)}
          <div class="muted" style="font-size:0.84rem; margin-top:8px;">${escapeHtml(activeStory)}</div>
        </div>

        ${(() => {
          const pieces = getMasterpiecesForKey(slice.idx, selectedRing);
          if (!pieces.length) return "";
          return `
            <div class="card-soft">
              <div class="kicker" style="margin-bottom:8px;">🎼 Famous Piano Masterpieces in ${escapeHtml(activeTitle)}</div>
              <div class="masterpiece-list">
                ${pieces
                  .map(
                    (p) => `
                      <div class="masterpiece-card">
                        <div style="font-weight:900; font-size:0.92rem;">${escapeHtml(p.title)}</div>
                        <div class="muted" style="font-size:0.76rem; font-weight:800;">${escapeHtml(p.composer)}</div>
                        <div class="muted" style="font-size:0.82rem; margin-top:4px;">${escapeHtml(p.story)}</div>
                        <div class="masterpiece-actions">
                          <button type="button" class="btn-chess-green btn-sm" data-play-masterpiece="${p.id}">▶ Play Famous Bars</button>
                          <a class="link-pill" href="${p.youtubeUrl}" target="_blank" rel="noopener noreferrer">🎬 YouTube ↗</a>
                          <a class="link-pill" href="${p.storyUrl}" target="_blank" rel="noopener noreferrer">📖 Story ↗</a>
                        </div>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </div>
          `;
        })()}

        ${step.trick ? `<div class="trick-note">💡 <strong>Shortcut:</strong> ${escapeHtml(step.trick)}</div>` : ""}
      `;
    }
  } else if (step.type === "explorer") {
    const tab = step.tabs[session.explorerTabIdx] || step.tabs[0];
    leftPaneHtml = `
      <div class="explorer-tabs">
        ${step.tabs
          .map(
            (t, idx) =>
              `<button type="button" class="seg-pill ${idx === session.explorerTabIdx ? "active" : ""}" data-explorer-tab="${idx}">${escapeHtml(t.label)}</button>`
          )
          .join("")}
      </div>
      <div style="width:100%; display:flex; justify-content:center;">${tab.visualHtml}</div>
      <div id="lesson-piano-mount" style="width:100%;"></div>
      ${
        tab.audioAction
          ? `<button type="button" class="btn-chess-stone" id="lesson-play-audio-btn">🔊 Listen to Example</button>`
          : ""
      }
      <div class="muted" style="text-align:center; font-weight:700;">${escapeHtml(tab.caption)}</div>
    `;

    rightPaneHtml = `
      <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Interactive Explorer</span>
      <h2 class="h2">${escapeHtml(step.title)}</h2>
      <p style="margin:0;">${escapeHtml(step.coachText)}</p>
      ${step.trick ? `<div class="trick-note">💡 <strong>Shortcut:</strong> ${escapeHtml(step.trick)}</div>` : ""}
    `;
  } else if (step.type === "piano_try") {
    const promptObj = step.prompts[session.pianoPromptIdx] || step.prompts[0];
    const allPromptsDone = session.pianoPromptIdx >= step.prompts.length;

    leftPaneHtml = `
      <div class="card-soft" style="width:100%; text-align:center;">
        <div class="kicker">Keyboard Challenge ${Math.min(session.pianoPromptIdx + 1, step.prompts.length)} of ${step.prompts.length}</div>
        <div class="h2" style="margin-top:4px;">
          ${allPromptsDone ? "🎉 All Keyboard Challenges Cleared!" : escapeHtml(promptObj.prompt)}
        </div>
      </div>
      <div id="lesson-piano-mount" style="width:100%;"></div>
      ${
        session.pianoFeedback
          ? `<div class="trick-note" style="width:100%; background:${session.pianoFeedback.ok ? "var(--green-soft)" : "var(--red-soft)"}; border-color:${session.pianoFeedback.ok ? "#86efac" : "#fca5a5"}; color:${session.pianoFeedback.ok ? "var(--green-ink)" : "#991b1b"};">${escapeHtml(session.pianoFeedback.text)}</div>`
          : ""
      }
    `;

    rightPaneHtml = `
      <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Tap the Keys</span>
      <h2 class="h2">${escapeHtml(step.title)}</h2>
      <p style="margin:0;">${escapeHtml(step.coachText)}</p>
      ${
        !allPromptsDone && promptObj.hint
          ? `<div class="trick-note">🎯 <strong>Hint:</strong> ${escapeHtml(promptObj.hint)}</div>`
          : ""
      }
      ${step.trick ? `<div class="trick-note">💡 <strong>Trick:</strong> ${escapeHtml(step.trick)}</div>` : ""}
    `;
  } else if (step.type === "cards_flip") {
    leftPaneHtml = `
      <div class="flip-grid">
        ${step.cards
          .map((c, idx) => {
            const flipped = session.flippedCards.has(idx);
            return `
              <button type="button" class="flip-card ${flipped ? "is-flipped" : ""}" data-flip-card="${idx}">
                <div class="flip-tag">${escapeHtml(c.tag)}</div>
                <div class="flip-main">${escapeHtml(flipped ? c.back : c.front)}</div>
                <div class="flip-sub">${flipped ? "Tap to flip back" : "Tap to reveal"}</div>
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    rightPaneHtml = `
      <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Flip Cards</span>
      <h2 class="h2">${escapeHtml(step.title)}</h2>
      <p style="margin:0;">${escapeHtml(step.coachText)}</p>
      <div class="muted" style="font-weight:800;">Flipped: ${session.flippedCards.size} / ${step.cards.length}</div>
      ${step.trick ? `<div class="trick-note">💡 ${escapeHtml(step.trick)}</div>` : ""}
    `;
  } else if (step.type === "rhythm_lab") {
    const pat = step.patterns[session.rhythmPatternIdx] || step.patterns[0];
    leftPaneHtml = `
      <div class="explorer-tabs">
        ${step.patterns
          .map(
            (p, idx) =>
              `<button type="button" class="seg-pill ${idx === session.rhythmPatternIdx ? "active" : ""}" data-rhythm-pat="${idx}">${escapeHtml(p.label)}</button>`
          )
          .join("")}
      </div>
      <div class="rhythm-card">
        <div style="font-size:1.8rem; font-weight:900;">${escapeHtml(pat.timeSig)}</div>
        <div class="muted" style="margin-top:4px;">${escapeHtml(pat.feeling)}</div>
      </div>
      <div class="rhythm-pulse-grid">
        ${pat.pulses
          .map(
            (pulse, idx) => `
              <div class="pulse-beat ${pulse.accent ? "is-accent" : ""} ${session.activePulseIdx === idx ? "is-lit" : ""}">
                <div>${escapeHtml(pulse.label)}</div>
                <div style="font-size:0.7rem; opacity:0.8;">${pulse.accent ? "STRONG" : "light"}</div>
              </div>
            `
          )
          .join("")}
      </div>
      <button type="button" class="btn-chess-green" id="lesson-play-rhythm-btn">🔊 Play ${escapeHtml(pat.timeSig)} Pulse</button>
      <div class="muted" style="text-align:center; font-weight:700;">${escapeHtml(pat.note)}</div>
    `;

    rightPaneHtml = `
      <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Rhythm Feel Lab</span>
      <h2 class="h2">${escapeHtml(step.title)}</h2>
      <p style="margin:0;">${escapeHtml(step.coachText)}</p>
      ${step.trick ? `<div class="trick-note">💡 <strong>Trick:</strong> ${escapeHtml(step.trick)}</div>` : ""}
    `;
  } else if (step.type === "melody_builder") {
    const qChoice = step.questionOptions[session.builderQIdx] || step.questionOptions[0];
    const aChoice = step.answerOptions[session.builderAIdx] || step.answerOptions[0];
    const bothGood = Boolean(qChoice.isGood && aChoice.isGood);

    const qPreviewSvg = renderNotesSVG({ clef: "treble", notes: qChoice.notes, harmonic: false });
    const aPreviewSvg = renderNotesSVG({ clef: "treble", notes: aChoice.notes, harmonic: false });

    leftPaneHtml = `
      <div class="builder-phrase-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <span class="pill pill-dark">Phrase 1 · Question (a)</span>
          <span class="pill ${qChoice.isGood ? "pill-done" : "pill-amber"}">${qChoice.isGood ? "Half Cadence (V)" : "Check Ending"}</span>
        </div>
        <div class="muted" style="font-weight:800; margin-bottom:8px;">
          Bars 1–2: <strong>${escapeHtml(step.openingLabel)}</strong> → Bars 3–4: <strong>${escapeHtml(qChoice.notesLabel)}</strong>
        </div>
        ${qPreviewSvg}
      </div>

      <div class="builder-phrase-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <span class="pill pill-dark">Phrase 2 · Answer (a')</span>
          <span class="pill ${aChoice.isGood ? "pill-done" : "pill-amber"}">${aChoice.isGood ? "Authentic Cadence (I)" : "Check Ending"}</span>
        </div>
        <div class="muted" style="font-weight:800; margin-bottom:8px;">
          Bars 5–6: <strong>${escapeHtml(step.openingLabel)}</strong> → Bars 7–8: <strong>${escapeHtml(aChoice.notesLabel)}</strong>
        </div>
        ${aPreviewSvg}
      </div>

      <button type="button" class="btn-chess-green btn-lg" id="builder-play-btn">🔊 Play My 8-Bar Parallel Period</button>
    `;

    rightPaneHtml = `
      <span class="pill pill-dark" style="align-self:flex-start;">${escapeHtml(lesson.levelTag)} · Melody Builder</span>
      <h2 class="h2">${escapeHtml(step.title)}</h2>
      <p style="margin:0;">${escapeHtml(step.coachText)}</p>

      <div>
        <div style="font-weight:900; font-size:0.88rem; margin-bottom:6px;">1. Pick Question Ending (Bars 3–4):</div>
        <div class="builder-choices">
          ${step.questionOptions
            .map(
              (opt, idx) =>
                `<button type="button" class="seg-pill ${idx === session.builderQIdx ? "active" : ""}" data-builder-q="${idx}">${escapeHtml(opt.label)}</button>`
            )
            .join("")}
        </div>
        <div class="muted" style="font-size:0.82rem; margin-top:4px;">${escapeHtml(qChoice.feedback)}</div>
      </div>

      <div>
        <div style="font-weight:900; font-size:0.88rem; margin-bottom:6px;">2. Pick Answer Ending (Bars 7–8):</div>
        <div class="builder-choices">
          ${step.answerOptions
            .map(
              (opt, idx) =>
                `<button type="button" class="seg-pill ${idx === session.builderAIdx ? "active" : ""}" data-builder-a="${idx}">${escapeHtml(opt.label)}</button>`
            )
            .join("")}
        </div>
        <div class="muted" style="font-size:0.82rem; margin-top:4px;">${escapeHtml(aChoice.feedback)}</div>
      </div>

      ${
        bothGood
          ? `<div class="celebrate-box">🎵 Smooth Parallel Period! Copy your favorite into Celebrate Theory L6 on paper.</div>`
          : `<div class="trick-note">💡 ${escapeHtml(step.trick)}</div>`
      }
    `;
  } else if (step.type === "diagnostic") {
    const q = step.questions[session.diagIndex] || step.questions[0];
    const chosen = session.diagAnswers[q.id];
    const isAnswered = chosen !== undefined;
    const isCorrect = isAnswered && chosen === q.answerIndex;

    leftPaneHtml = `
      <div style="width:100%; display:flex; justify-content:space-between; align-items:center;">
        <span class="pill pill-dark">Question ${session.diagIndex + 1} of ${step.questions.length}</span>
        <span class="pill pill-done">Score: ${diagStats.correct}/${step.questions.length}</span>
      </div>
      <div style="width:100%; display:flex; justify-content:center;">${q.visualHtml || ""}</div>
      ${
        q.audioAction
          ? `<button type="button" class="btn-chess-stone" id="diag-play-audio-btn">🔊 Play Sound</button>`
          : ""
      }
    `;

    rightPaneHtml = `
      <div class="h2">${escapeHtml(q.prompt)}</div>
      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => {
            let cls = "option-btn";
            if (isAnswered) {
              if (idx === q.answerIndex) cls += " correct";
              else if (idx === chosen) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-diag-opt="${idx}" ${isAnswered ? "disabled" : ""}>${escapeHtml(opt)}</button>`;
          })
          .join("")}
      </div>
      <div>
        <button type="button" class="btn-chess-stone btn-sm" id="diag-hint-btn">${session.diagShowHint ? "Hide Hint" : "💡 Show Hint"}</button>
        ${session.diagShowHint && q.hint ? `<div class="trick-note">💡 ${escapeHtml(q.hint)}</div>` : ""}
      </div>
      ${
        isAnswered
          ? `
            <div class="trick-note" style="background:${isCorrect ? "var(--green-soft)" : "var(--red-soft)"}; border-color:${isCorrect ? "#86efac" : "#fca5a5"}; color:${isCorrect ? "var(--green-ink)" : "#991b1b"};">
              <strong>${isCorrect ? "✅ Nice!" : "❌ Saved to Mistake Vault:"}</strong> ${escapeHtml(q.explanation)}
            </div>
            ${
              session.diagIndex + 1 < step.questions.length
                ? `<button type="button" class="btn-chess-green" id="diag-next-q-btn">Next Question →</button>`
                : `<div class="celebrate-box">Diagnostic finished (${diagStats.pct}%)! Click <strong>Next Step →</strong> below for your Book Boss Check!</div>`
            }
          `
          : ""
      }
    `;
  } else if (step.type === "summary") {
    const passed = diagStats.pct >= (step.passPct || 80);
    const hasDiag = diagStats.total > 0;
    const weekTasks = state.tasks.filter((t) => t.weekId === lesson.weekId && t.track === "theory");
    const hasSkippable = weekTasks.some((t) => t.skippable && t.status === "todo");

    leftPaneHtml = `
      <div class="diagnostic-score-card">
        <div style="font-size:3rem;">${passed ? "🏆" : "📖"}</div>
        <div class="h1" style="margin:6px 0;">
          ${hasDiag ? `${diagStats.correct} / ${diagStats.total} (${diagStats.pct}%)` : "Lesson Complete!"}
        </div>
        <div class="muted" style="font-weight:700;">
          ${
            passed
              ? "Awesome! You scored 80%+ — you proved you know this topic!"
              : "Good practice! Let's patch the missed questions in your book."
          }
        </div>
      </div>
    `;

    rightPaneHtml = `
      <span class="pill ${passed ? "pill-done" : "pill-amber"}" style="align-self:flex-start;">
        ${passed ? (hasSkippable ? "✓ Diagnostic Skip Unlocked" : "✓ Level 6 Check Mastered") : "📖 Quick Book Patch Needed"}
      </span>
      <h2 class="h2">${escapeHtml(step.title)}</h2>
      <p style="margin:0;">
        ${
          passed
            ? lesson.weekId === "wheel_of_fifths"
              ? `Awesome! You mastered the Wheel of Fifths! Click below to claim <strong>+50 XP</strong> and unlock the <strong>🎡 Wheel Wizard</strong> trophy badge.`
              : hasSkippable
              ? `You nailed the Week ${weekNumber} check! Click below to finish this lesson and automatically skip the easy L3–L5 pages in your book.`
              : `Great job! Mark this lesson complete (+35 XP), then do a quick <em>Prove It in 6</em> check on paper in <strong>${escapeHtml(step.bookPointer)}</strong>.`
            : `Open <strong>${escapeHtml(step.bookPointer)}</strong> and do just 1–2 quick exercises on the items you missed (use the <em>Prove It in 6</em> rule!).`
        }
      </p>
      <div style="display:flex; flex-direction:column; gap:10px; margin-top:6px;">
        ${
          passed && hasSkippable
            ? `<button type="button" class="btn-chess-green btn-lg" id="lesson-complete-skip-btn">✓ Finish Lesson &amp; ${escapeHtml(step.bookSkipLabel)}</button>`
            : `<button type="button" class="btn-chess-green btn-lg" id="lesson-complete-btn">✓ Mark Lesson Complete (+35 XP)</button>`
        }
        ${
          !passed && hasDiag
            ? `<button type="button" class="btn-chess-stone" id="lesson-retry-diag-btn">↻ Retry Diagnostic Quiz</button>`
            : ""
        }
      </div>
    `;
  }

  const isFirst = stepIdx === 0;
  const isLast = stepIdx === lesson.steps.length - 1;

  containerEl.innerHTML = `
    <div class="card" style="padding:16px 20px;">
      <div class="card-head">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="lesson-back-week-btn">${weekNumber ? `← Back to Week ${weekNumber}` : "← Back"}</button>
          <span class="pill pill-dark">${escapeHtml(lesson.levelTag)}</span>
          <span style="font-weight:900;">${escapeHtml(lesson.title)}</span>
        </div>
        <span class="pill pill-stone">Step ${stepIdx + 1} of ${lesson.steps.length}</span>
      </div>
      <div class="bar-track" style="margin:12px 0;">
        <div class="bar-fill" style="width:${progressPct}%"></div>
      </div>
      <div class="lesson-step-pills">${stepPillsHtml}</div>
    </div>

    <div class="quiz-two-pane ${step.type === "wheel_lab" ? "quiz-two-pane--wheel" : ""}">
      <div class="quiz-board">${leftPaneHtml}</div>
      <div class="quiz-coach">${rightPaneHtml}</div>
    </div>

    <div style="display:flex; justify-content:space-between; gap:10px;">
      <button type="button" class="btn-chess-stone" id="lesson-prev-step-btn" ${isFirst ? "disabled" : ""}>← Previous</button>
      ${
        !isLast
          ? `<button type="button" class="btn-chess-green" id="lesson-next-step-btn">Next Step →</button>`
          : `<div></div>`
      }
    </div>
  `;

  // Mount interactive piano when step uses it
  const pianoMount = document.getElementById("lesson-piano-mount");
  if (pianoMount) {
    if (step.type === "explorer") {
      const tab = step.tabs[session.explorerTabIdx] || step.tabs[0];
      renderInteractivePiano(pianoMount, {
        startMidi: 60,
        endMidi: 76,
        highlightMidis: tab.highlightMidis || [],
        onKeyPress: (midi) => {
          unlockAudio();
          playNote(midi, 0.7);
        },
      });
    } else if (step.type === "piano_try") {
      const promptObj = step.prompts[session.pianoPromptIdx];
      renderInteractivePiano(pianoMount, {
        startMidi: 60,
        endMidi: 76,
        highlightMidis: [],
        onKeyPress: (midi) => {
          unlockAudio();
          playNote(midi, 0.7);
          if (!promptObj) return;
          if (midi === promptObj.targetMidi) {
            playChime("correct");
            session.pianoFeedback = {
              ok: true,
              text: `✅ Nailed it! That's ${promptObj.targetLabel}!`,
            };
            session.pianoPromptIdx++;
          } else {
            playChime("wrong");
            session.pianoFeedback = {
              ok: false,
              text: `Not quite — try again! (${promptObj.hint})`,
            };
          }
          renderLessonPlayer(containerEl, session, state);
        },
      });
    }
  }
}

export function handleLessonPlayerClick(
  e,
  { session, state, containerEl, onUpdateState, onExitLesson, onToast }
) {
  if (!session) return false;
  const { lesson } = session;
  const step = lesson.steps[session.stepIdx];

  if (e.target.id === "lesson-back-week-btn") {
    clearWheelTimers();
    onExitLesson();
    return true;
  }

  const jumpStepBtn = e.target.closest("[data-lesson-step]");
  if (jumpStepBtn) {
    clearWheelTimers();
    session.stepIdx = Number(jumpStepBtn.dataset.lessonStep);
    session.explorerTabIdx = 0;
    session.rhythmPatternIdx = 0;
    const nextStep = lesson.steps[session.stepIdx];
    if (nextStep?.type === "wheel_lab") {
      session.wheelSelectedIdx = nextStep.initialIdx ?? session.wheelSelectedIdx;
      session.wheelSelectedRing = nextStep.initialRing ?? "major";
      session.wheelChallengeIdx = 0;
      session.wheelChallengeFeedback = null;
      session.wheelFoundIdxs = [];
      session.wheelFoundKeys = [];
    }
    onUpdateState(recordLessonStep(state, lesson.weekId, session.stepIdx), { render: false });
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (e.target.id === "lesson-prev-step-btn" && session.stepIdx > 0) {
    clearWheelTimers();
    session.stepIdx--;
    session.explorerTabIdx = 0;
    const prevStep = lesson.steps[session.stepIdx];
    if (prevStep?.type === "wheel_lab") {
      if (prevStep.initialIdx !== undefined) session.wheelSelectedIdx = prevStep.initialIdx;
      session.wheelSelectedRing = prevStep.initialRing ?? "major";
    }
    onUpdateState(recordLessonStep(state, lesson.weekId, session.stepIdx), { render: false });
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (e.target.id === "lesson-next-step-btn" && session.stepIdx < lesson.steps.length - 1) {
    clearWheelTimers();
    session.stepIdx++;
    session.explorerTabIdx = 0;
    const nextStep = lesson.steps[session.stepIdx];
    if (nextStep?.type === "wheel_lab") {
      session.wheelSelectedIdx = nextStep.initialIdx ?? session.wheelSelectedIdx;
      session.wheelSelectedRing = nextStep.initialRing ?? "major";
      session.wheelChallengeIdx = 0;
      session.wheelChallengeFeedback = null;
      session.wheelFoundIdxs = [];
      session.wheelFoundKeys = [];
    }
    onUpdateState(recordLessonStep(state, lesson.weekId, session.stepIdx), { render: false });
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (step.type === "wheel_lab") {
    const wedge = e.target.closest("[data-wheel-slice]");
    if (wedge) {
      unlockAudio();
      const idx = Number(wedge.dataset.wheelSlice);
      const ring = wedge.dataset.wheelRing || "major";
      const slice = WHEEL_SLICES[idx];
      if (step.mode === "challenge") {
        const ch = step.challenges[session.wheelChallengeIdx];
        if (ch) {
          const targetRing = ch.targetRing || "major";
          if (idx === ch.targetIdx && ring === targetRing) {
            playChime("correct");
            const midis = ring === "minor" ? slice.minorMidis : slice.majorMidis;
            setTimeout(() => playChord(midis, "broken"), 180);
            session.wheelFoundKeys = Array.from(
              new Set([...(session.wheelFoundKeys || []), `${idx}:${ring}`])
            );
            const matchedName = ring === "minor" ? slice.minor : slice.major;
            session.wheelChallengeFeedback = {
              ok: true,
              text: `✅ Spot on! ${slice.clockLabel} ${ring.toUpperCase()} is ${matchedName} (${slice.accidentalsText})!`,
            };
            session.wheelChallengeIdx++;
          } else if (idx === ch.targetIdx && ring !== targetRing) {
            playChime("wrong");
            session.wheelChallengeFeedback = {
              ok: false,
              text: `Right clock hour (${slice.clockLabel}), wrong ring! Tap the ${
                targetRing === "minor" ? "INNER purple ring (Minor)" : "OUTER green ring (Major)"
              }.`,
            };
          } else {
            playChime("wrong");
            const clickedName = ring === "minor" ? slice.minor : slice.major;
            session.wheelChallengeFeedback = {
              ok: false,
              text: `That's ${slice.clockLabel} (${clickedName}) — try again! (${ch.hint})`,
            };
          }
          renderLessonPlayer(containerEl, session, state);
        }
      } else {
        session.wheelSelectedIdx = idx;
        session.wheelSelectedRing = ring;
        const midis = ring === "minor" ? slice.minorMidis : slice.majorMidis;
        renderLessonPlayer(containerEl, session, state);
        playAndAnimateWheelArpeggio(midis);
      }
      return true;
    }

    if (e.target.id === "wheel-step-left-btn") {
      session.wheelSelectedIdx = (session.wheelSelectedIdx + 11) % 12;
      const slice = WHEEL_SLICES[session.wheelSelectedIdx];
      const midis = session.wheelSelectedRing === "minor" ? slice.minorMidis : slice.majorMidis;
      renderLessonPlayer(containerEl, session, state);
      playAndAnimateWheelArpeggio(midis);
      return true;
    }

    if (e.target.id === "wheel-step-right-btn") {
      session.wheelSelectedIdx = (session.wheelSelectedIdx + 1) % 12;
      const slice = WHEEL_SLICES[session.wheelSelectedIdx];
      const midis = session.wheelSelectedRing === "minor" ? slice.minorMidis : slice.majorMidis;
      renderLessonPlayer(containerEl, session, state);
      playAndAnimateWheelArpeggio(midis);
      return true;
    }

    if (e.target.id === "wheel-jump-fifth-btn") {
      clearWheelTimers();
      unlockAudio();
      const curSlice = WHEEL_SLICES[session.wheelSelectedIdx] || WHEEL_SLICES[0];
      const baseMidis =
        session.wheelSelectedRing === "minor" ? curSlice.minorMidis : curSlice.majorMidis;
      const startRoot = baseMidis[0];
      const scaleOffsets =
        session.wheelSelectedRing === "minor" ? [0, 2, 3, 5, 7] : [0, 2, 4, 5, 7];
      scaleOffsets.forEach((st, idx) => {
        const t = setTimeout(() => playNote(startRoot + st, 0.2, 0, 0.2), idx * 95);
        wheelAnimTimers.push(t);
      });
      const landT = setTimeout(() => {
        session.wheelSelectedIdx = (session.wheelSelectedIdx + 1) % 12;
        const nextSlice = WHEEL_SLICES[session.wheelSelectedIdx];
        const nextMidis =
          session.wheelSelectedRing === "minor" ? nextSlice.minorMidis : nextSlice.majorMidis;
        renderLessonPlayer(containerEl, session, state);
        playAndAnimateWheelArpeggio(nextMidis, { resetExisting: false });
      }, 540);
      wheelAnimTimers.push(landT);
      return true;
    }

    if (e.target.id === "wheel-spin-btn") {
      clearWheelTimers();
      unlockAudio();
      const targetIdx = Math.floor(Math.random() * 12);
      const targetRing = Math.random() < 0.5 ? "minor" : "major";
      const hops = 6;
      for (let h = 1; h <= hops; h++) {
        const t = setTimeout(() => {
          playNote(72 + (h % 5) * 2, 0.08, 0, 0.14);
          if (h < hops) {
            session.wheelSelectedIdx = (session.wheelSelectedIdx + 1) % 12;
            session.wheelSelectedRing = h % 2 === 0 ? "minor" : "major";
            renderLessonPlayer(containerEl, session, state);
          } else {
            session.wheelSelectedIdx = targetIdx;
            session.wheelSelectedRing = targetRing;
            const landSlice = WHEEL_SLICES[targetIdx];
            const midis = targetRing === "minor" ? landSlice.minorMidis : landSlice.majorMidis;
            renderLessonPlayer(containerEl, session, state);
            playAndAnimateWheelArpeggio(midis, { resetExisting: false });
          }
        }, h * 75);
        wheelAnimTimers.push(t);
      }
      return true;
    }

    if (e.target.id === "wheel-play-broken-btn") {
      const slice = WHEEL_SLICES[session.wheelSelectedIdx] || WHEEL_SLICES[0];
      const midis = session.wheelSelectedRing === "minor" ? slice.minorMidis : slice.majorMidis;
      playAndAnimateWheelArpeggio(midis);
      return true;
    }

    if (e.target.id === "wheel-play-blocked-btn") {
      clearWheelTimers();
      unlockAudio();
      const slice = WHEEL_SLICES[session.wheelSelectedIdx] || WHEEL_SLICES[0];
      const midis = session.wheelSelectedRing === "minor" ? slice.minorMidis : slice.majorMidis;
      playChord(midis, "blocked");
      setPlayingStaffNotes([0, 1, 2, 3]);
      wheelAnimTimers.push(setTimeout(() => setPlayingStaffNotes([]), 900));
      return true;
    }

    if (e.target.id === "wheel-play-pair-btn") {
      clearWheelTimers();
      unlockAudio();
      const s = WHEEL_SLICES[session.wheelSelectedIdx] || WHEEL_SLICES[0];
      session.wheelSelectedRing = "major";
      renderLessonPlayer(containerEl, session, state);
      playAndAnimateWheelArpeggio(s.majorMidis, { resetExisting: false });
      const minorT = setTimeout(() => {
        session.wheelSelectedRing = "minor";
        renderLessonPlayer(containerEl, session, state);
        playAndAnimateWheelArpeggio(s.minorMidis, { resetExisting: false });
      }, 1050);
      wheelAnimTimers.push(minorT);
      return true;
    }

    const clefBtn = e.target.closest("[data-wheel-clef]");
    if (clefBtn) {
      session.wheelClef = clefBtn.dataset.wheelClef;
      renderLessonPlayer(containerEl, session, state);
      return true;
    }

    const pieceBtn = e.target.closest("[data-play-masterpiece]");
    if (pieceBtn) {
      clearWheelTimers();
      unlockAudio();
      const piece = getMasterpieceById(pieceBtn.dataset.playMasterpiece);
      if (piece) {
        playMelody(piece.motif, piece.tempoBpm || 108);
      }
      return true;
    }
  }

  const expTabBtn = e.target.closest("[data-explorer-tab]");
  if (expTabBtn && step.type === "explorer") {
    session.explorerTabIdx = Number(expTabBtn.dataset.explorerTab);
    const tab = step.tabs[session.explorerTabIdx];
    if (tab?.audioAction) playStepAudio(tab.audioAction);
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (e.target.id === "lesson-play-audio-btn" && step.type === "explorer") {
    const tab = step.tabs[session.explorerTabIdx] || step.tabs[0];
    if (tab?.audioAction) playStepAudio(tab.audioAction);
    return true;
  }

  const flipBtn = e.target.closest("[data-flip-card]");
  if (flipBtn && step.type === "cards_flip") {
    unlockAudio();
    playNote(72, 0.2);
    const idx = Number(flipBtn.dataset.flipCard);
    if (session.flippedCards.has(idx)) session.flippedCards.delete(idx);
    else session.flippedCards.add(idx);
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  const rhythmTabBtn = e.target.closest("[data-rhythm-pat]");
  if (rhythmTabBtn && step.type === "rhythm_lab") {
    session.rhythmPatternIdx = Number(rhythmTabBtn.dataset.rhythmPat);
    session.activePulseIdx = -1;
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (e.target.id === "lesson-play-rhythm-btn" && step.type === "rhythm_lab") {
    unlockAudio();
    const pat = step.patterns[session.rhythmPatternIdx] || step.patterns[0];
    const msPerBeat = Math.round((60 / (pat.bpm || 140)) * 1000);
    pat.pulses.forEach((p, idx) => {
      setTimeout(() => {
        playNote(p.midi, p.accent ? 0.35 : 0.18, 0, p.accent ? 0.3 : 0.16);
        session.activePulseIdx = idx;
        renderLessonPlayer(containerEl, session, state);
      }, idx * msPerBeat);
    });
    setTimeout(() => {
      session.activePulseIdx = -1;
      renderLessonPlayer(containerEl, session, state);
    }, pat.pulses.length * msPerBeat + 220);
    return true;
  }

  const builderQBtn = e.target.closest("[data-builder-q]");
  if (builderQBtn && step.type === "melody_builder") {
    session.builderQIdx = Number(builderQBtn.dataset.builderQ);
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  const builderABtn = e.target.closest("[data-builder-a]");
  if (builderABtn && step.type === "melody_builder") {
    session.builderAIdx = Number(builderABtn.dataset.builderA);
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (e.target.id === "builder-play-btn" && step.type === "melody_builder") {
    unlockAudio();
    const qChoice = step.questionOptions[session.builderQIdx] || step.questionOptions[0];
    const aChoice = step.answerOptions[session.builderAIdx] || step.answerOptions[0];
    const fullPeriod = [
      ...step.openingMotif,
      ...qChoice.notes,
      ...step.openingMotif,
      ...aChoice.notes,
    ];
    playMelody(fullPeriod, 108);
    return true;
  }

  if (e.target.id === "diag-play-audio-btn" && step.type === "diagnostic") {
    const q = step.questions[session.diagIndex];
    if (q?.audioAction) playStepAudio(q.audioAction);
    return true;
  }

  if (e.target.id === "diag-hint-btn" && step.type === "diagnostic") {
    session.diagShowHint = !session.diagShowHint;
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  const diagOptBtn = e.target.closest("[data-diag-opt]");
  if (diagOptBtn && step.type === "diagnostic") {
    unlockAudio();
    const q = step.questions[session.diagIndex];
    if (!q || session.diagAnswers[q.id] !== undefined) return true;
    const chosen = Number(diagOptBtn.dataset.diagOpt);
    session.diagAnswers[q.id] = chosen;
    const ok = chosen === q.answerIndex;
    if (ok) {
      playChime("correct");
    } else {
      playChime("wrong");
      const withMistake = addMistakeToVault(state, {
        ...q,
        gameId: "diagnostic",
        level: lesson.levelTag,
      });
      onUpdateState(withMistake, { render: false });
    }
    renderLessonPlayer(containerEl, session, state);
    return true;
  }

  if (e.target.id === "diag-next-q-btn" && step.type === "diagnostic") {
    if (session.diagIndex + 1 < step.questions.length) {
      session.diagIndex++;
      session.diagShowHint = false;
      renderLessonPlayer(containerEl, session, state);
      const nextQ = step.questions[session.diagIndex];
      if (nextQ?.audioAction) {
        setTimeout(() => playStepAudio(nextQ.audioAction), 200);
      }
    }
    return true;
  }

  if (e.target.id === "lesson-retry-diag-btn") {
    const diagIdx = lesson.steps.findIndex((s) => s.type === "diagnostic");
    if (diagIdx >= 0) {
      session.stepIdx = diagIdx;
      session.diagIndex = 0;
      session.diagAnswers = {};
      session.diagShowHint = false;
      renderLessonPlayer(containerEl, session, state);
    }
    return true;
  }

  if (e.target.id === "lesson-complete-skip-btn" || e.target.id === "lesson-complete-btn") {
    unlockAudio();
    playChime("levelup");
    const applySkip = e.target.id === "lesson-complete-skip-btn";
    const diagStats = getDiagnosticResult(session);
    const res = completeWeekLesson(state, lesson.weekId, {
      diagnosticPct: diagStats.pct,
      applyDiagnosticSkip: applySkip,
    });
    onUpdateState(res.state, { render: false });
    res.newlyUnlocked.forEach((b) => onToast(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    if (res.skippedCount > 0) {
      onToast(`✓ Lesson complete! Skipped ${res.skippedCount} mastered book task(s).`);
    } else {
      onToast(res.firstCompletion ? "✓ Lesson complete! +35 XP earned!" : "✓ Lesson progress saved!");
    }
    onExitLesson();
    return true;
  }

  return false;
}
