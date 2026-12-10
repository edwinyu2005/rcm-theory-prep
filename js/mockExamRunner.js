import { noteToDiatonicStep } from "./notation.js";
import { MOCK_EXAMS, gradeQuestion, gradeMockExam } from "./mockExamData.js";
import { recordMockExamResult } from "./planner.js";
import { addMistakeToVault } from "./quizzes.js";
import { unlockAudio, playChime, playNote } from "./audio.js";

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const ACC_LABELS = {
  "": "♮ Natural",
  "#": "♯ Sharp",
  b: "♭ Flat",
  x: "𝄪 Double ♯",
  bb: "𝄫 Double ♭",
};
const STEP_TO_MIDI_BASE = [0, 2, 4, 5, 7, 9, 11];
const ACC_OFFSET = { "": 0, "#": 1, b: -1, x: 2, bb: -2 };

let mockTimerId = null;

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function stepToNote(step, accidental = "") {
  const octave = Math.floor(step / 7);
  const letterIdx = ((step % 7) + 7) % 7;
  return { letter: LETTERS[letterIdx], octave, accidental };
}

function noteToMidi(note) {
  const letterIdx = LETTERS.indexOf(String(note.letter || "C").toUpperCase());
  const base = (note.octave + 1) * 12 + STEP_TO_MIDI_BASE[Math.max(0, letterIdx)];
  return base + (ACC_OFFSET[note.accidental || ""] || 0);
}

function formatNoteDisplay(note) {
  const sym =
    note.accidental === "#"
      ? "♯"
      : note.accidental === "b"
      ? "♭"
      : note.accidental === "x"
      ? "𝄪"
      : note.accidental === "bb"
      ? "𝄫"
      : "";
  return `${note.letter}${sym}${note.octave}`;
}

export function cleanupMockExamTimers() {
  if (mockTimerId) {
    clearInterval(mockTimerId);
    mockTimerId = null;
  }
}

function formatTimeMMSS(sec) {
  const s = Math.max(0, sec);
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const r = String(s % 60).padStart(2, "0");
  return `${m}:${r}`;
}

export function startMockExamTimer(session, onExpire) {
  cleanupMockExamTimers();
  if (!session || !session.exam || session.finished) return;
  mockTimerId = setInterval(() => {
    if (!session || session.finished) {
      cleanupMockExamTimers();
      return;
    }
    session.timeLeft = Math.max(0, session.timeLeft - 1);
    const el = document.getElementById("mock-exam-timer");
    if (el) {
      el.textContent = `⏱️ ${formatTimeMMSS(session.timeLeft)}`;
      el.classList.toggle("is-urgent", session.timeLeft <= 120);
    }
    if (session.timeLeft <= 0) {
      cleanupMockExamTimers();
      onExpire?.();
    }
  }, 1000);
}

function drawInlineAccidental(acc, x, y) {
  if (!acc) return "";
  if (acc === "#") {
    return `<g stroke="#14532d" stroke-width="1.9" stroke-linecap="round"><line x1="${x - 3}" y1="${y - 10}" x2="${x - 3}" y2="${y + 10}"/><line x1="${x + 3}" y1="${y - 11}" x2="${x + 3}" y2="${y + 9}"/><line x1="${x - 7}" y1="${y - 3}" x2="${x + 7}" y2="${y - 6}"/><line x1="${x - 7}" y1="${y + 5}" x2="${x + 7}" y2="${y + 2}"/></g>`;
  }
  if (acc === "b") {
    return `<g stroke="#14532d" stroke-width="2" fill="none" stroke-linecap="round"><line x1="${x - 4}" y1="${y - 14}" x2="${x - 4}" y2="${y + 5}"/><path d="M${x - 4} ${y - 1} C ${x + 5} ${y - 5}, ${x + 6} ${y + 3}, ${x - 4} ${y + 5}"/></g>`;
  }
  if (acc === "x") {
    return `<g stroke="#14532d" stroke-width="2" stroke-linecap="round"><line x1="${x - 4.5}" y1="${y - 4.5}" x2="${x + 4.5}" y2="${y + 4.5}"/><line x1="${x + 4.5}" y1="${y - 4.5}" x2="${x - 4.5}" y2="${y + 4.5}"/></g>`;
  }
  if (acc === "bb") {
    return drawInlineAccidental("b", x - 5, y) + drawInlineAccidental("b", x + 3, y);
  }
  return "";
}

export function renderInteractiveStaffSVG({
  clef = "treble",
  givenNotes = [],
  placedNotes = [],
} = {}) {
  const width = 360;
  const height = 166;
  const lineGap = 13;
  const stepY = lineGap / 2; // 6.5px per diatonic step
  const topY = 48;
  const bottomY = topY + lineGap * 4; // 100
  const bottomStep = clef === "bass" ? noteToDiatonicStep("G", 2) : noteToDiatonicStep("E", 4);
  const stepToCoordY = (step) => bottomY - (step - bottomStep) * stepY;

  let linesSvg = "";
  for (let i = 0; i < 5; i++) {
    const y = topY + i * lineGap;
    linesSvg += `<line x1="16" y1="${y}" x2="${width - 16}" y2="${y}" stroke="#334155" stroke-width="1.7"/>`;
  }

  const clefSvg =
    clef === "bass"
      ? `<g transform="translate(22, ${topY})" fill="#1e293b" stroke="#1e293b"><circle cx="8" cy="${lineGap}" r="4.5"/><path d="M8 ${lineGap} C 22 -4, 34 10, 26 26 C 21 36, 10 42, 3 45" fill="none" stroke-width="3.6" stroke-linecap="round"/><circle cx="35" cy="${lineGap - 5}" r="2.3" stroke="none"/><circle cx="35" cy="${lineGap + 5}" r="2.3" stroke="none"/></g>`
      : `<g transform="translate(22, ${topY - 14})" fill="none" stroke="#1e293b" stroke-linecap="round" stroke-linejoin="round"><path d="M18 72 C 8 72, 6 61, 14 55 C 22 50, 30 57, 27 65 C 24 72, 12 71, 10 60 C 8 46, 26 34, 25 16 C 25 6, 17 2, 15 11 C 13 22, 18 50, 18 74 C 18 82, 12 85, 8 80" stroke-width="3.2"/><circle cx="9" cy="80" r="2.7" fill="#1e293b" stroke="none"/></g>`;

  // Clickable horizontal pitch bands from diff = -4 (2 ledger lines below) to +11 (above staff)
  let hitBandsSvg = "";
  for (let diff = 11; diff >= -4; diff--) {
    const step = bottomStep + diff;
    const y = stepToCoordY(step);
    const bandNote = stepToNote(step);
    hitBandsSvg += `<rect class="staff-hit-band" x="86" y="${y - stepY / 2}" width="${width - 104}" height="${stepY}" fill="transparent" data-staff-step="${step}" aria-label="Place note on ${bandNote.letter}${bandNote.octave}"/>`;
  }

  const drawNoteAt = (note, x, color, drawAccColor) => {
    const step = noteToDiatonicStep(note.letter, note.octave);
    const y = stepToCoordY(step);
    const diff = step - bottomStep;
    let out = "";
    if (diff < 0) {
      for (let s = -2; s >= diff; s -= 2) {
        const ly = bottomY - s * stepY;
        out += `<line x1="${x - 14}" y1="${ly}" x2="${x + 14}" y2="${ly}" stroke="#334155" stroke-width="1.6"/>`;
      }
    } else if (diff > 8) {
      for (let s = 10; s <= diff; s += 2) {
        const ly = bottomY - s * stepY;
        out += `<line x1="${x - 14}" y1="${ly}" x2="${x + 14}" y2="${ly}" stroke="#334155" stroke-width="1.6"/>`;
      }
    }
    if (note.accidental) {
      out += drawInlineAccidental(note.accidental, x - 20, y, drawAccColor);
    }
    out += `<ellipse cx="${x}" cy="${y}" rx="8.4" ry="6" fill="none" stroke="${color}" stroke-width="2.7" transform="rotate(-14 ${x} ${y})"/>`;
    return out;
  };

  let notesSvg = "";
  givenNotes.forEach((gn, idx) => {
    notesSvg += drawNoteAt(gn, 128 + idx * 42, "#0f172a");
  });

  const userBaseX = givenNotes.length > 0 ? 196 : 210;
  let prevStep = null;
  let offsetRight = false;
  [...placedNotes]
    .sort((a, b) => noteToDiatonicStep(a.letter, a.octave) - noteToDiatonicStep(b.letter, b.octave))
    .forEach((pn) => {
      const step = noteToDiatonicStep(pn.letter, pn.octave);
      if (prevStep !== null && step - prevStep === 1) offsetRight = !offsetRight;
      else offsetRight = false;
      const nx = offsetRight ? userBaseX + 14 : userBaseX;
      notesSvg += drawNoteAt(pn, nx, "#16a34a");
      prevStep = step;
    });

  return `
    <svg class="interactive-staff-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Interactive musical staff">
      <rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="#ffffff" stroke="#dddad3" stroke-width="2"/>
      ${linesSvg}
      ${clefSvg}
      ${notesSvg}
      ${hitBandsSvg}
    </svg>
  `.trim();
}

export function createMockExamSession(examId = null, mode = "exam") {
  cleanupMockExamTimers();
  const exam = examId ? MOCK_EXAMS.find((e) => e.id === examId) || MOCK_EXAMS[0] : null;
  return {
    labId: "mock_exam",
    title: exam ? exam.title : "RCM L6 Online Mock Exams",
    icon: "📝",
    mode, // "exam" | "practice"
    exam,
    qIndex: 0,
    answers: {}, // qId -> answer
    flaggedIds: [],
    staffAccidental: "",
    practiceFeedback: null,
    timeLeft: exam ? exam.durationSec : 0,
    finished: false,
    result: null,
    xpEarned: 0,
    eloDelta: 0,
    vaultSent: false,
  };
}

function isQuestionAnswered(q, ans) {
  if (q.type === "mcq") return typeof ans === "number";
  if (q.type === "dropdown") {
    return ans && q.parts.every((_, idx) => Boolean(ans[idx]));
  }
  if (q.type === "matching") {
    return ans && q.pairs.every((_, idx) => Boolean(ans[idx]));
  }
  if (q.type === "staff_place") {
    return Array.isArray(ans) && ans.length >= (q.maxNotes || 1);
  }
  return false;
}

export function submitMockExamSession(session, state, dateISO) {
  if (!session || !session.exam || session.finished) {
    return { nextState: state, newlyUnlocked: [] };
  }
  cleanupMockExamTimers();
  const result = gradeMockExam(session.exam, session.answers);
  session.finished = true;
  session.result = result;

  const rec = recordMockExamResult(state, {
    examId: session.exam.id,
    title: session.exam.title,
    earned: result.earned,
    total: result.total,
    pct: result.pct,
    sectionBreakdown: result.sectionBreakdown,
    dateISO,
  });
  session.xpEarned = rec.xpEarned;
  session.eloDelta = rec.eloDelta;
  return { nextState: rec.state, newlyUnlocked: rec.newlyUnlocked };
}

export function renderMockExam(containerEl, session, state) {
  if (!containerEl || !session) return;

  // 1. LOBBY VIEW
  if (!session.exam) {
    const history = state?.gamification?.mockExamHistory || [];
    const bestByExam = {};
    history.forEach((h) => {
      bestByExam[h.examId] = Math.max(bestByExam[h.examId] || 0, h.pct || 0);
    });

    containerEl.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <button type="button" class="btn-chess-stone btn-sm" id="lab-exit-btn">← Back to Music Lab</button>
            <h1 class="h1" style="margin-top:8px;">📝 RCM Level 6 Online Mock Exams</h1>
            <div class="muted">Simulates the official RCM 60-minute digital exam: interactive click-to-place staff, dropdowns, matching, analysis &amp; 100-mark score report.</div>
          </div>
          <div class="seg-row">
            <button type="button" class="seg-pill ${session.mode === "exam" ? "active" : ""}" data-mock-mode="exam">⏱️ Real Exam Mode</button>
            <button type="button" class="seg-pill ${session.mode === "practice" ? "active" : ""}" data-mock-mode="practice">💡 Practice Mode (Check Answers)</button>
          </div>
        </div>
      </div>

      <div class="grid-3">
        ${MOCK_EXAMS.map((ex) => {
          const best = bestByExam[ex.id];
          return `
            <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
              <div>
                <div style="display:flex; justify-content:space-between; gap:6px; align-items:center; flex-wrap:wrap;">
                  <span class="pill pill-planned">${escapeHtml(ex.badge)}</span>
                  ${best !== undefined ? `<span class="pill pill-done">Best ${best}%</span>` : ""}
                </div>
                <div class="h2" style="margin-top:10px;">${escapeHtml(ex.title)}</div>
                <div class="muted" style="font-size:0.86rem; margin-top:4px;">${escapeHtml(ex.desc)}</div>
              </div>
              <button type="button" class="btn-chess-green" data-start-mock-exam="${ex.id}">Start Exam →</button>
            </div>
          `;
        }).join("")}
      </div>

      ${
        history.length > 0
          ? `
            <div class="card">
              <div class="h2" style="margin-bottom:10px;">Recent Mock Exam Results</div>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${[...history]
                  .reverse()
                  .slice(0, 5)
                  .map(
                    (h) => `
                      <div class="card-soft" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                        <div>
                          <strong>${escapeHtml(h.title)}</strong>
                          <span class="muted" style="margin-left:8px; font-size:0.82rem;">${escapeHtml(h.dateISO || "")}</span>
                        </div>
                        <div style="display:flex; gap:8px; align-items:center;">
                          <span class="pill ${h.pct >= 80 ? "pill-done" : "pill-planned"}">${h.earned}/${h.total} (${h.pct}%)</span>
                          <span class="muted" style="font-weight:800; font-size:0.84rem;">${escapeHtml(h.standing)}</span>
                        </div>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </div>
          `
          : ""
      }
    `;
    return;
  }

  // 2. CERTIFICATE & REVIEW VIEW
  if (session.finished && session.result) {
    const r = session.result;
    containerEl.innerHTML = `
      <div class="card exam-certificate">
        <div style="font-size:3.2rem;">${r.pct >= 80 ? "🎓" : r.pct >= 60 ? "📜" : "📖"}</div>
        <div class="kicker">RCM LEVEL 6 ONLINE THEORY · OFFICIAL SCORE REPORT</div>
        <h1 class="h1" style="margin:6px 0;">${escapeHtml(session.exam.title)}</h1>
        <div style="font-size:2rem; font-weight:900; color:var(--green-edge);">${r.earned} / ${r.total} Marks (${r.pct}%)</div>
        <div style="margin-top:8px; display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          <span class="pill ${r.pct >= 60 ? "pill-done" : "pill-amber"}">${escapeHtml(r.standing)}</span>
          <span class="combo-pill is-hot">+${session.xpEarned} XP</span>
          <span class="elo-pill">♟️ +${session.eloDelta} Rating</span>
        </div>

        <div style="margin-top:18px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          ${
            r.missedForVault.length > 0 && !session.vaultSent
              ? `<button type="button" class="btn-chess-amber" id="mock-send-vault-btn">✨ Send ${r.missedForVault.length} Missed to Mistake Vault</button>`
              : session.vaultSent
              ? `<span class="pill pill-done">✓ Sent to Mistake Vault</span>`
              : ""
          }
          <button type="button" class="btn-chess-green" id="mock-retake-btn">Retake Exam</button>
          <button type="button" class="btn-chess-stone" id="mock-lobby-btn">All Mock Exams</button>
        </div>
      </div>

      <div class="card">
        <h2 class="h2" style="margin-bottom:12px;">Section-by-Section Breakdown</h2>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${r.sectionBreakdown
            .map((sec) => {
              const spct = sec.total ? Math.round((sec.earned / sec.total) * 100) : 0;
              return `
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:800; margin-bottom:4px;">
                    <span>${escapeHtml(sec.name)}</span>
                    <span>${sec.earned} / ${sec.total} (${spct}%)</span>
                  </div>
                  <div class="bar-track"><div class="bar-fill" style="width:${spct}%;"></div></div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="card">
        <h2 class="h2" style="margin-bottom:12px;">Answer Key &amp; Review (${r.questionResults.length} Questions)</h2>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${r.questionResults
            .map(
              (qr, i) => `
                <div class="review-item ${qr.correct ? "is-ok" : "is-bad"}">
                  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <strong>Q${i + 1}. ${escapeHtml(qr.prompt)}</strong>
                    <span class="pill ${qr.correct ? "pill-done" : "pill-amber"}">${qr.earned}/${qr.maxMarks}</span>
                  </div>
                  <div style="font-weight:800; font-size:0.86rem; margin-top:4px;">${escapeHtml(qr.statusText)}</div>
                  <div class="muted" style="font-size:0.84rem; margin-top:4px;">💡 ${escapeHtml(qr.explain)}</div>
                </div>
              `
            )
            .join("")}
        </div>
      </div>
    `;
    return;
  }

  // 3. ACTIVE EXAM VIEW
  const q = session.exam.questions[session.qIndex];
  const ans = session.answers[q.id];
  const answeredCount = session.exam.questions.filter((item) =>
    isQuestionAnswered(item, session.answers[item.id])
  ).length;
  const isFlagged = session.flaggedIds.includes(q.id);

  const navGridHtml = session.exam.questions
    .map((item, i) => {
      const done = isQuestionAnswered(item, session.answers[item.id]);
      const flagged = session.flaggedIds.includes(item.id);
      const cls = `exam-nav-btn ${i === session.qIndex ? "is-current" : ""} ${
        done ? "is-answered" : ""
      } ${flagged ? "is-flagged" : ""}`;
      return `<button type="button" class="${cls}" data-mock-jump="${i}">${i + 1}${flagged ? "🚩" : ""}</button>`;
    })
    .join("");

  let bodyHtml = "";
  if (q.type === "mcq") {
    bodyHtml = `
      ${q.visualHtml ? `<div style="margin:12px 0;">${q.visualHtml}</div>` : ""}
      <div class="quiz-options">
        ${q.options
          .map(
            (opt, idx) => `
              <button type="button" class="option-btn ${ans === idx ? "is-picked" : ""}" data-mock-mcq="${idx}">
                ${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}
              </button>
            `
          )
          .join("")}
      </div>
    `;
  } else if (q.type === "dropdown") {
    const ansObj = ans && typeof ans === "object" ? ans : {};
    bodyHtml = `
      ${q.visualHtml ? `<div style="margin:12px 0;">${q.visualHtml}</div>` : ""}
      <div class="dropdown-grid">
        ${q.parts
          .map(
            (part, idx) => `
              <label class="field">
                <span style="font-weight:800; font-size:0.88rem;">${escapeHtml(part.label)}</span>
                <select class="input" data-mock-dd="${idx}">
                  <option value="">-- Choose Answer --</option>
                  ${part.options
                    .map(
                      (opt) =>
                        `<option value="${escapeHtml(opt)}" ${ansObj[idx] === opt ? "selected" : ""}>${escapeHtml(
                          opt
                        )}</option>`
                    )
                    .join("")}
                </select>
              </label>
            `
          )
          .join("")}
      </div>
    `;
  } else if (q.type === "matching") {
    const ansObj = ans && typeof ans === "object" ? ans : {};
    bodyHtml = `
      <div class="matching-grid">
        ${q.pairs
          .map(
            (pair, idx) => `
              <div class="matching-row">
                <div style="font-weight:900;">${escapeHtml(pair.left)}</div>
                <select class="input" data-mock-match="${idx}">
                  <option value="">-- Select Match --</option>
                  ${q.optionsPool
                    .map(
                      (opt) =>
                        `<option value="${escapeHtml(opt)}" ${ansObj[idx] === opt ? "selected" : ""}>${escapeHtml(
                          opt
                        )}</option>`
                    )
                    .join("")}
                </select>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  } else if (q.type === "staff_place") {
    const placed = Array.isArray(ans) ? ans : [];
    bodyHtml = `
      <div class="card-soft" style="margin-top:12px; text-align:center;">
        <div class="muted" style="font-size:0.84rem; margin-bottom:8px;">
          Pick an accidental if needed, then <strong>tap directly on a line or space</strong> below (${placed.length}/${q.maxNotes} placed).
        </div>
        <div class="accidental-bar">
          ${Object.entries(ACC_LABELS)
            .map(
              ([accKey, label]) =>
                `<button type="button" class="seg-pill ${
                  session.staffAccidental === accKey ? "active" : ""
                }" style="min-height:32px; padding:4px 10px; font-size:0.78rem;" data-staff-acc="${escapeHtml(
                  accKey
                )}">${escapeHtml(label)}</button>`
            )
            .join("")}
        </div>
        <div style="margin:12px auto;">
          ${renderInteractiveStaffSVG({
            clef: q.clef || "treble",
            givenNotes: q.givenNotes || [],
            placedNotes: placed,
          })}
        </div>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; align-items:center;">
          <span class="pill pill-dark">Placed: ${
            placed.length ? placed.map(formatNoteDisplay).join(", ") : "None yet"
          }</span>
          <button type="button" class="btn-chess-stone btn-sm" id="mock-staff-up" ${placed.length === 0 ? "disabled" : ""}>▲ Up 1 Step</button>
          <button type="button" class="btn-chess-stone btn-sm" id="mock-staff-down" ${placed.length === 0 ? "disabled" : ""}>▼ Down 1 Step</button>
          <button type="button" class="btn-chess-stone btn-sm" id="mock-staff-undo" ${placed.length === 0 ? "disabled" : ""}>⌫ Undo</button>
          <button type="button" class="btn-chess-stone btn-sm" id="mock-staff-clear" ${placed.length === 0 ? "disabled" : ""}>↺ Clear</button>
        </div>
      </div>
    `;
  }

  containerEl.innerHTML = `
    <div class="card exam-topbar">
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <button type="button" class="btn-chess-stone btn-sm" id="mock-lobby-btn">← Exams</button>
        <span style="font-weight:900;">${escapeHtml(session.exam.title)}</span>
      </div>
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <span class="pill pill-planned">Answered ${answeredCount}/${session.exam.questions.length}</span>
        <span class="timer-pill ${session.timeLeft <= 120 ? "is-urgent" : ""}" id="mock-exam-timer">⏱️ ${formatTimeMMSS(
          session.timeLeft
        )}</span>
        <button type="button" class="btn-chess-green btn-sm" id="mock-submit-btn">Submit Exam ✓</button>
      </div>
    </div>

    <div class="card">
      <div class="exam-nav-grid">${navGridHtml}</div>
    </div>

    <div class="card">
      <div class="card-head">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span class="pill pill-dark">Question ${session.qIndex + 1} of ${session.exam.questions.length}</span>
          <span class="pill pill-planned">${q.marks} ${q.marks === 1 ? "mark" : "marks"}</span>
        </div>
        <button type="button" class="btn-chess-stone btn-sm" id="mock-flag-btn">
          ${isFlagged ? "🚩 Flagged" : "🏳️ Flag for Review"}
        </button>
      </div>

      <div class="h2" style="margin-top:12px;">${escapeHtml(q.prompt)}</div>
      ${bodyHtml}

      ${
        session.practiceFeedback
          ? `<div class="trick-note" style="margin-top:12px;">
              <strong>${session.practiceFeedback.correct ? "✅ Correct!" : "❌ Check:"}</strong>
              ${escapeHtml(session.practiceFeedback.statusText)} — ${escapeHtml(q.explain)}
            </div>`
          : ""
      }

      <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-top:16px;">
        <button type="button" class="btn-chess-stone" id="mock-prev-btn" ${session.qIndex === 0 ? "disabled" : ""}>← Previous</button>
        <div style="display:flex; gap:8px;">
          ${
            session.mode === "practice"
              ? `<button type="button" class="btn-chess-amber" id="mock-practice-check">💡 Check Answer</button>`
              : ""
          }
          ${
            session.qIndex + 1 < session.exam.questions.length
              ? `<button type="button" class="btn-chess-green" id="mock-next-btn">Next →</button>`
              : `<button type="button" class="btn-chess-green" id="mock-submit-btn">Finish &amp; Grade Exam ✓</button>`
          }
        </div>
      </div>
    </div>
  `;
}

export function handleMockExamClick(target, containerEl, session, state, callbacks = {}) {
  if (!target || !session) return false;

  const modeBtn = target.closest("[data-mock-mode]");
  if (modeBtn && !session.exam) {
    session.mode = modeBtn.dataset.mockMode;
    renderMockExam(containerEl, session, state);
    return true;
  }

  const startBtn = target.closest("[data-start-mock-exam]");
  if (startBtn) {
    const exId = startBtn.dataset.startMockExam;
    const exam = MOCK_EXAMS.find((e) => e.id === exId) || MOCK_EXAMS[0];
    session.exam = exam;
    session.title = exam.title;
    session.qIndex = 0;
    session.answers = {};
    session.flaggedIds = [];
    session.staffAccidental = "";
    session.practiceFeedback = null;
    session.timeLeft = exam.durationSec;
    session.finished = false;
    session.result = null;
    session.vaultSent = false;
    renderMockExam(containerEl, session, state);
    startMockExamTimer(session, () => {
      const { nextState, newlyUnlocked } = submitMockExamSession(session, state);
      callbacks.onUpdateState?.(nextState, { render: false });
      renderMockExam(containerEl, session, nextState);
      callbacks.onToast?.("⏱️ Time's up! Mock Exam automatically graded.");
      newlyUnlocked.forEach((b) => callbacks.onToast?.(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    });
    return true;
  }

  if (target.id === "mock-lobby-btn") {
    cleanupMockExamTimers();
    session.exam = null;
    session.finished = false;
    session.result = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.id === "mock-retake-btn" && session.exam) {
    const curId = session.exam.id;
    const curMode = session.mode;
    const fresh = createMockExamSession(curId, curMode);
    Object.assign(session, fresh);
    renderMockExam(containerEl, session, state);
    startMockExamTimer(session, () => {
      const { nextState } = submitMockExamSession(session, state);
      callbacks.onUpdateState?.(nextState, { render: false });
      renderMockExam(containerEl, session, nextState);
    });
    return true;
  }

  if (target.id === "mock-send-vault-btn" && session.result?.missedForVault?.length) {
    let working = state;
    for (const m of session.result.missedForVault) {
      working = addMistakeToVault(working, m);
    }
    session.vaultSent = true;
    callbacks.onUpdateState?.(working, { render: false });
    callbacks.onToast?.(`✨ Added ${session.result.missedForVault.length} missed questions to Mistake Vault!`);
    renderMockExam(containerEl, session, working);
    return true;
  }

  if (!session.exam || session.finished) return false;
  const q = session.exam.questions[session.qIndex];

  const jumpBtn = target.closest("[data-mock-jump]");
  if (jumpBtn) {
    session.qIndex = Number(jumpBtn.dataset.mockJump);
    session.practiceFeedback = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.id === "mock-prev-btn" && session.qIndex > 0) {
    session.qIndex -= 1;
    session.practiceFeedback = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.id === "mock-next-btn" && session.qIndex + 1 < session.exam.questions.length) {
    session.qIndex += 1;
    session.practiceFeedback = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.id === "mock-flag-btn") {
    if (session.flaggedIds.includes(q.id)) {
      session.flaggedIds = session.flaggedIds.filter((id) => id !== q.id);
    } else {
      session.flaggedIds.push(q.id);
    }
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.id === "mock-practice-check" && session.mode === "practice") {
    session.practiceFeedback = gradeQuestion(q, session.answers[q.id]);
    unlockAudio();
    playChime(session.practiceFeedback.correct ? "correct" : "wrong");
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.id === "mock-submit-btn") {
    unlockAudio();
    playChime("levelup");
    const { nextState, newlyUnlocked } = submitMockExamSession(session, state);
    callbacks.onUpdateState?.(nextState, { render: false });
    renderMockExam(containerEl, session, nextState);
    newlyUnlocked.forEach((b) => callbacks.onToast?.(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    return true;
  }

  const mcqBtn = target.closest("[data-mock-mcq]");
  if (mcqBtn && q.type === "mcq") {
    session.answers[q.id] = Number(mcqBtn.dataset.mockMcq);
    session.practiceFeedback = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (q.type === "staff_place") {
    const accBtn = target.closest("[data-staff-acc]");
    if (accBtn) {
      session.staffAccidental = accBtn.dataset.staffAcc;
      const cur = Array.isArray(session.answers[q.id]) ? session.answers[q.id] : [];
      if (q.maxNotes === 1 && cur.length === 1) {
        cur[0] = { ...cur[0], accidental: session.staffAccidental };
        session.answers[q.id] = [...cur];
        unlockAudio();
        playNote(noteToMidi(cur[0]), 0.45, 0, 0.25);
      }
      renderMockExam(containerEl, session, state);
      return true;
    }

    const hitBand = target.closest("[data-staff-step]");
    if (hitBand) {
      const step = Number(hitBand.dataset.staffStep);
      const newNote = stepToNote(step, session.staffAccidental);
      unlockAudio();
      playNote(noteToMidi(newNote), 0.5, 0, 0.26);

      let placed = Array.isArray(session.answers[q.id]) ? [...session.answers[q.id]] : [];
      if ((q.maxNotes || 1) === 1) {
        placed = [newNote];
      } else if (placed.length < q.maxNotes) {
        placed.push(newNote);
      } else {
        placed[placed.length - 1] = newNote;
      }
      session.answers[q.id] = placed;
      session.practiceFeedback = null;
      renderMockExam(containerEl, session, state);
      return true;
    }

    if (target.id === "mock-staff-up" || target.id === "mock-staff-down") {
      const placed = Array.isArray(session.answers[q.id]) ? [...session.answers[q.id]] : [];
      if (placed.length > 0) {
        const delta = target.id === "mock-staff-up" ? 1 : -1;
        const last = placed[placed.length - 1];
        const nextNote = stepToNote(
          noteToDiatonicStep(last.letter, last.octave) + delta,
          last.accidental
        );
        placed[placed.length - 1] = nextNote;
        session.answers[q.id] = placed;
        unlockAudio();
        playNote(noteToMidi(nextNote), 0.45, 0, 0.25);
        renderMockExam(containerEl, session, state);
      }
      return true;
    }

    if (target.id === "mock-staff-undo") {
      const placed = Array.isArray(session.answers[q.id]) ? [...session.answers[q.id]] : [];
      placed.pop();
      session.answers[q.id] = placed;
      renderMockExam(containerEl, session, state);
      return true;
    }

    if (target.id === "mock-staff-clear") {
      session.answers[q.id] = [];
      renderMockExam(containerEl, session, state);
      return true;
    }
  }

  return false;
}

export function handleMockExamChange(target, containerEl, session, state) {
  if (!target || !session?.exam || session.finished) return false;
  const q = session.exam.questions[session.qIndex];

  if (target.dataset?.mockDd !== undefined && q.type === "dropdown") {
    const idx = Number(target.dataset.mockDd);
    const cur =
      session.answers[q.id] && typeof session.answers[q.id] === "object"
        ? { ...session.answers[q.id] }
        : {};
    cur[idx] = target.value;
    session.answers[q.id] = cur;
    session.practiceFeedback = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  if (target.dataset?.mockMatch !== undefined && q.type === "matching") {
    const idx = Number(target.dataset.mockMatch);
    const cur =
      session.answers[q.id] && typeof session.answers[q.id] === "object"
        ? { ...session.answers[q.id] }
        : {};
    cur[idx] = target.value;
    session.answers[q.id] = cur;
    session.practiceFeedback = null;
    renderMockExam(containerEl, session, state);
    return true;
  }

  return false;
}
