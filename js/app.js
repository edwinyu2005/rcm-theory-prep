import { PHASES, BADGE_DEFS, PLAYER_LEVELS, createDefaultState, getNextMondayISO } from "./planData.js";
import {
  computePaceStatus,
  getCurrentWeekIndex,
  getPlayerLevel,
  getWeekDateRange,
  isTheoryTaskComplete,
  setTaskStatus,
  toggleSrItem,
  shiftScheduleDays,
  insertBreakWeek,
  removeBreakWeek,
  moveTaskToWeek,
  addCustomTask,
  updateTask,
  deleteTask,
  rebalancePlanToTargetDate,
  evaluateBadges,
  ELO_RANKS,
  getEloTitle,
} from "./planner.js";
import {
  createMockExamSession,
  renderMockExam,
  handleMockExamClick,
  handleMockExamChange,
  cleanupMockExamTimers,
} from "./mockExamRunner.js";
import {
  createDailySession,
  renderDailyBanner,
  renderDailyRunner,
  handleDailyClick,
  playDailyAudio,
} from "./dailyTactics.js";
import {
  createLabSession,
  renderLabView,
  handleLabClick,
  handleLabChange,
  cleanupLabTimers,
} from "./musicLab.js";
import {
  unlockAudio,
  setMuted,
  playNote,
  playInterval,
  playChord,
  playCadence,
  playMelody,
  playChime,
} from "./audio.js";
import { renderInteractivePiano } from "./notation.js";
import {
  QUIZ_GAMES,
  generateQuizSet,
  addMistakeToVault,
  removeMistakeFromVault,
  recordQuizResult,
} from "./quizzes.js";
import {
  loadState,
  saveState,
  onSyncStatusChange,
  exportStateJSON,
  importStateFile,
} from "./storage.js";
import { getLessonForWeek } from "./lessonsData.js";
import {
  createLessonSession,
  renderLessonPlayer,
  handleLessonPlayerClick,
} from "./lessonPlayer.js";
import {
  ARCADE_GAMES,
  EAR_GAME_IDS,
  createArcadeSession,
  startArcadeTimers,
  cleanupArcadeTimers,
  finalizeArcadeSession,
  renderArcadeGame,
  handleArcadeGameClick,
  playArcadeRoundAudio,
} from "./arcadeGames.js";

let state = null;
let activeTab = "today"; // "today" | "plan" | "arcade" | "status"
let planTrackView = "theory"; // "theory" | "sr"
let selectedMonthFilter = "current"; // "current" | "p1".."p6" | "all"
let activeWeekId = null; // null = Roadmap list, string = focused Single-Week Mission View
let activeLessonSession = null; // active Guided Lesson player session
let lessonReturnTab = "plan";
let parentEditMode = false;

const openTrickIds = new Set();

// Focus Timer state
let timerSecondsLeft = 600;
let timerInitialSeconds = 600;
let timerIntervalId = null;

// Active Quiz Runner state
let quizSession = null;
let arcadeSession = null;
let dailySession = null;
let activeLabSession = null;
let wheelSession = null;
let mockExamSession = null;
let selectedLevelMode = "All";

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(msg) {
  const stack = document.getElementById("toast-stack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function commitState(nextState, { immediate = false } = {}) {
  state = saveState(nextState, { immediate });
  renderApp();
}

function getWeekdayFocus(date = new Date()) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const day = dayNames[date.getDay()];
  const map = state.settings.weeklySchedule || {};
  return { day, label: map[day] || "Theory or Sight-Reading" };
}

// ---------- CHROME / SIDEBAR / TAB SWITCHING ----------
function updateChrome() {
  const pace = computePaceStatus(state, todayISO());
  const levelInfo = getPlayerLevel(state.gamification.xp || 0);
  const vaultCount = (state.gamification.mistakeVault || []).length;

  const sidebarSub = document.getElementById("sidebar-subtitle");
  if (sidebarSub) sidebarSub.textContent = `${state.settings.studentName} · L6 Plan`;

  const roadmapBadge = document.getElementById("nav-roadmap-badge");
  if (roadmapBadge) roadmapBadge.textContent = `${pace.completedTasks}/${pace.totalTasks}`;

  const vaultBadge = document.getElementById("nav-vault-badge");
  if (vaultBadge) {
    vaultBadge.textContent = String(vaultCount);
    vaultBadge.classList.toggle("hidden", vaultCount === 0);
  }

  const sidebarXp = document.getElementById("sidebar-xp");
  if (sidebarXp) sidebarXp.textContent = `★ ${state.gamification.xp || 0} XP`;

  const elo = state.gamification.elo || 800;
  const eloRank = getEloTitle(elo);
  const sidebarElo = document.getElementById("sidebar-elo");
  if (sidebarElo) sidebarElo.textContent = `${eloRank.icon} ${elo}`;

  const mobileXp = document.getElementById("mobile-xp");
  if (mobileXp) mobileXp.textContent = `★ ${state.gamification.xp || 0}`;

  const muteIco = document.getElementById("mute-ico");
  const muteLabel = document.getElementById("mute-label");
  const mobileMute = document.getElementById("mobile-mute-btn");
  if (muteIco) muteIco.textContent = state.settings.muted ? "🔇" : "🔊";
  if (muteLabel) muteLabel.textContent = state.settings.muted ? "Sound Off" : "Sound On";
  if (mobileMute) mobileMute.textContent = state.settings.muted ? "🔇" : "🔊";

  // Keep player level info fresh in title
  const brandSub = document.getElementById("sidebar-subtitle");
  if (brandSub) brandSub.textContent = `${levelInfo.current.badge} ${state.settings.studentName}`;

  renderSidebarDailyPractice();
}

function renderSidebarDailyPractice() {
  const box = document.getElementById("sidebar-daily-practice");
  if (!box || !state) return;
  const weekday = getWeekdayFocus();
  const mins = String(Math.floor(timerSecondsLeft / 60)).padStart(2, "0");
  const secs = String(timerSecondsLeft % 60).padStart(2, "0");
  const nextSr = state.srTrack.find((s) => s.status !== "done");

  box.innerHTML = `
    <div class="sidebar-mini-card">
      <div class="sidebar-mini-head">
        <span>⏱️ ${escapeHtml(weekday.day)} Focus</span>
        <span class="sidebar-mini-timer" id="sidebar-timer-display">${mins}:${secs}</span>
      </div>
      <div class="sidebar-mini-actions">
        <button type="button" class="sidebar-mini-btn" data-timer-set="300">5m</button>
        <button type="button" class="sidebar-mini-btn" data-timer-set="600">10m</button>
        <button type="button" class="sidebar-mini-btn is-green" id="timer-toggle-btn">${timerIntervalId ? "Pause" : "▶"}</button>
        <button type="button" class="sidebar-mini-btn" id="timer-reset-btn" aria-label="Reset timer">↺</button>
      </div>
    </div>

    <div class="sidebar-mini-card">
      <div class="sidebar-mini-head">
        <span>🎹 Sight-Reading</span>
      </div>
      ${
        nextSr
          ? `
            <div style="margin-top:4px; color:#c3c2bf; line-height:1.25;">${escapeHtml(nextSr.title)}</div>
            <div class="sidebar-mini-actions">
              <button type="button" class="sidebar-mini-btn is-green" data-action="toggle-sr" data-sr="${nextSr.id}">✓ Done</button>
              <button type="button" class="sidebar-mini-btn" id="home-open-sr-btn">Track →</button>
            </div>
          `
          : `<div style="margin-top:4px; color:#86efac;">All 18 Four Star sets ✓</div>`
      }
    </div>
  `;
}

function switchTab(tabName) {
  activeTab = tabName;
  if (tabName !== "today") {
    dailySession = null;
  }
  if (tabName !== "plan") {
    activeWeekId = null;
    activeLessonSession = null;
  }
  if (tabName !== "arcade") {
    cleanupArcadeTimers();
    arcadeSession = null;
  }
  if (tabName !== "wheel") {
    wheelSession = null;
  }
  if (tabName !== "lab") {
    cleanupLabTimers();
    activeLabSession = null;
  }
  if (tabName !== "exam") {
    cleanupMockExamTimers();
    mockExamSession = null;
  }
  document.querySelectorAll(".nav-item, .dock-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === `view-${tabName}`);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderApp();
}

function openWeekMission(weekId) {
  activeWeekId = weekId;
  activeLessonSession = null;
  activeTab = "plan";
  planTrackView = "theory";
  document.querySelectorAll(".nav-item, .dock-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === "plan");
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === "view-plan");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderApp();
}

function startWeekLesson(weekId, returnTab = null) {
  const lesson = getLessonForWeek(weekId);
  if (!lesson) {
    openWeekMission(weekId);
    return;
  }
  cleanupArcadeTimers();
  cleanupLabTimers();
  cleanupMockExamTimers();
  arcadeSession = null;
  activeLabSession = null;
  wheelSession = null;
  mockExamSession = null;
  lessonReturnTab = returnTab || (activeTab === "arcade" ? "arcade" : "plan");
  const weekIdx = state.weeks.findIndex((w) => w.id === weekId);
  const weekNumber = weekIdx >= 0 ? state.weeks[weekIdx].weekNumber : null;
  const saved = state.gamification.lessonProgress?.[weekId] || null;
  activeWeekId = weekIdx >= 0 ? weekId : null;
  activeLessonSession = createLessonSession(lesson, weekNumber, saved);
  activeTab = "plan";
  planTrackView = "theory";
  document.querySelectorAll(".nav-item, .dock-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === "plan");
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === "view-plan");
  });
  if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  renderApp();
}

// ---------- SHARED TASK ROW ----------
function renderTaskRow(task, { allowEditControls = false, weekIndex = 0 } = {}) {
  const complete = task.status === "done";
  const skipped = task.status === "skipped";
  const isTrickOpen = openTrickIds.has(task.id);
  const checkSymbol = complete ? "✓" : skipped ? "↷" : "";

  const editBtns = allowEditControls
    ? `
      <button type="button" class="btn-chess-stone btn-sm" data-action="move-up" data-task="${task.id}" ${weekIndex <= 0 ? "disabled" : ""}>↑ Wk</button>
      <button type="button" class="btn-chess-stone btn-sm" data-action="move-down" data-task="${task.id}" ${weekIndex >= state.weeks.length - 1 ? "disabled" : ""}>↓ Wk</button>
      <button type="button" class="btn-chess-stone btn-sm" data-action="edit-task" data-task="${task.id}">Edit</button>
      <button type="button" class="btn-chess-danger btn-sm" data-action="delete-task" data-task="${task.id}">Del</button>
    `
    : "";

  return `
    <div class="task-row ${complete ? "is-complete" : ""} ${skipped ? "is-skipped" : ""}">
      <button type="button" class="check-btn" data-action="toggle-task" data-task="${task.id}" aria-label="Toggle task complete">
        ${checkSymbol}
      </button>
      <div class="task-body">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="where-tag">📍 ${escapeHtml(task.resourcePointer)}</div>
        <div class="task-actions">
          ${
            task.quizTopicId
              ? `<button type="button" class="btn-chess-green btn-sm" data-action="launch-quiz" data-quiz="${escapeHtml(task.quizTopicId)}">Play Quiz →</button>`
              : ""
          }
          ${
            task.trickHint
              ? `<button type="button" class="btn-chess-stone btn-sm" data-action="toggle-trick" data-task="${task.id}">${isTrickOpen ? "Hide Trick" : "💡 Trick"}</button>`
              : ""
          }
          ${
            task.skippable && task.status === "todo"
              ? `<button type="button" class="btn-chess-stone btn-sm" data-action="skip-task" data-task="${task.id}">Skip (Mastered)</button>`
              : ""
          }
          ${editBtns}
        </div>
        ${
          isTrickOpen && task.trickHint
            ? `<div class="trick-note">💡 ${escapeHtml(task.trickHint)}</div>`
            : ""
        }
      </div>
    </div>
  `;
}

// ---------- VIEW 1: HOME (CALM CHESS.COM ENTRY HUB) ----------
function renderTodayView() {
  const el = document.getElementById("view-today");
  const today = todayISO();
  const pace = computePaceStatus(state, today);
  const currentWeek = state.weeks[pace.currentWeekIndex];
  const weekRange = getWeekDateRange(state.settings.startDate, pace.currentWeekIndex);
  const weekTasks = currentWeek
    ? state.tasks.filter((t) => t.weekId === currentWeek.id && t.track === "theory")
    : [];
  const weekDone = weekTasks.filter(isTheoryTaskComplete).length;
  const allWeekDone = weekTasks.length > 0 && weekDone === weekTasks.length;

  const paceText =
    pace.status === "ahead"
      ? `🚀 Ahead by ${Math.abs(pace.deltaWeeks)} wk`
      : pace.status === "behind"
      ? `🐢 Behind by ${Math.abs(pace.deltaWeeks)} wk`
      : "✅ On Track";

  const weekLesson = currentWeek ? getLessonForWeek(currentWeek.id) : null;
  const lessonSaved = currentWeek ? state.gamification.lessonProgress?.[currentWeek.id] : null;
  const ctaLabel = weekLesson
    ? lessonSaved?.completed
      ? `✓ Review Week ${currentWeek.weekNumber} Lesson →`
      : lessonSaved?.lastStep > 0
      ? `▶ Continue Week ${currentWeek.weekNumber} Lesson (Step ${lessonSaved.lastStep + 1}/${weekLesson.steps.length}) →`
      : `▶ Start Week ${currentWeek.weekNumber} Lesson →`
    : allWeekDone
    ? `Review Week ${currentWeek.weekNumber} (${weekDone}/${weekTasks.length} Done) →`
    : weekDone > 0
    ? `Continue Week ${currentWeek.weekNumber} (${weekDone}/${weekTasks.length} Done) →`
    : `Open Week ${currentWeek.weekNumber} Checklist →`;

  // 3-week preview window centered around current week
  const startPreview = Math.max(0, Math.min(state.weeks.length - 3, pace.currentWeekIndex - 1));
  const previewWeeks = state.weeks.slice(startPreview, startPreview + 3);
  const vaultCount = (state.gamification.mistakeVault || []).length;
  const mockHist = state.gamification.mockExamHistory || [];
  const bestMock = mockHist.reduce((best, m) => Math.max(best, m.pct || 0), 0);

  el.innerHTML = `
    <!-- Calm White Hero Card with ONE Dominant Green CTA -->
    <section class="card" style="padding:24px;">
      <div class="card-head">
        <div>
          <div class="kicker">Week ${currentWeek ? currentWeek.weekNumber : 1} of ${state.weeks.length} · ${weekRange.label}</div>
          <h1 class="h1" style="margin-top:4px;">${escapeHtml(currentWeek ? currentWeek.title : "Welcome!")}</h1>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <span class="pill pill-${pace.status}">${paceText}</span>
          <span class="pill pill-stone">${pace.daysToExam >= 0 ? `${pace.daysToExam}d to L6 Exam` : "Exam Week"}</span>
        </div>
      </div>

      ${
        currentWeek?.focusTip
          ? `<p class="muted" style="margin:10px 0 18px; font-weight:700;">🎯 ${escapeHtml(currentWeek.focusTip)}</p>`
          : `<div style="height:14px;"></div>`
      }

      <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
        <button type="button" class="btn-chess-green btn-lg" ${weekLesson ? `data-start-lesson="${currentWeek.id}"` : `data-open-week="${currentWeek ? currentWeek.id : ""}"`}>
          ${escapeHtml(ctaLabel)}
        </button>
        ${
          weekLesson
            ? `<button type="button" class="btn-chess-stone" data-open-week="${currentWeek.id}">Checklist (${weekDone}/${weekTasks.length})</button>`
            : ""
        }
        ${
          pace.status === "behind" || pace.overdueCount > 0
            ? `<button type="button" class="btn-chess-amber" id="today-rebalance-btn">⚡ Catch Up &amp; Rebalance (${pace.overdueCount} overdue)</button>`
            : ""
        }
      </div>
    </section>

    ${dailySession ? renderDailyRunner(dailySession, state) : renderDailyBanner(state, today)}

    <!-- 2 Clean Doorway Cards -->
    <section class="grid-2">
      <button type="button" class="doorway-card" data-tab="arcade">
        <div class="doorway-icon">🎮</div>
        <div>
          <div class="h2">Play Games &amp; Quizzes</div>
          <div class="muted" style="margin-top:3px;">
            ${
              vaultCount > 0
                ? `${vaultCount} mistake${vaultCount === 1 ? "" : "s"} in Mistake Vault, plus Theory Rush &amp; Ear Battle.`
                : "Theory Rush, Note Speed Run, Interval Dojo, Rhythm Clapback &amp; Echo Piano."
            }
          </div>
        </div>
      </button>

      <button type="button" class="doorway-card" data-tab="exam">
        <div class="doorway-icon sky">📝</div>
        <div>
          <div class="h2">RCM L6 Mock Exams</div>
          <div class="muted" style="margin-top:3px;">
            ${
              mockHist.length > 0
                ? `Best Mock Score: ${bestMock}% · Practice 15m Mini or 60m Full Exams!`
                : "Try the 15-min Mini Mock or full 60-min 100-mark digital exam."
            }
          </div>
        </div>
      </button>
    </section>

    <!-- Calm 3-Week Path Snapshot -->
    <section class="card">
      <div class="card-head" style="margin-bottom:14px;">
        <h2 class="h2">Your 24-Week Path</h2>
        <button type="button" class="link-btn" data-tab="plan">View Full Roadmap →</button>
      </div>
      <div class="grid-3">
        ${previewWeeks
          .map((w) => {
            const wTasks = state.tasks.filter((t) => t.weekId === w.id && t.track === "theory");
            const wDone = wTasks.filter(isTheoryTaskComplete).length;
            const pct = wTasks.length ? Math.round((wDone / wTasks.length) * 100) : w.isBreakWeek ? 100 : 0;
            const isComplete = wTasks.length > 0 && wDone === wTasks.length;
            const isCurrent = w.id === currentWeek?.id;
            return `
              <div class="card-soft" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px; ${isCurrent ? "border-color:var(--green);" : ""}">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                    <span class="pill pill-dark">Week ${w.weekNumber}</span>
                    ${
                      isComplete
                        ? `<span class="pill pill-done">✓ Done</span>`
                        : isCurrent
                        ? `<span class="pill pill-on_track">Now</span>`
                        : `<span class="muted" style="font-size:0.8rem; font-weight:800;">${wDone}/${wTasks.length}</span>`
                    }
                  </div>
                  <div style="font-weight:900; font-size:0.96rem;">${escapeHtml(w.title)}</div>
                  <div class="bar-track" style="margin-top:8px;">
                    <div class="bar-fill" style="width:${pct}%"></div>
                  </div>
                </div>
                <button type="button" class="${isComplete ? "btn-chess-stone" : "btn-chess-green"} btn-sm" data-open-week="${w.id}">
                  ${isComplete ? "Review" : wDone > 0 ? "Continue" : "Open Week"}
                </button>
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

// ---------- VIEW 2: ROADMAP (PATH LIST -> FOCUSED SINGLE-WEEK VIEW) ----------
function renderPlanView() {
  const el = document.getElementById("view-plan");
  const today = todayISO();
  const pace = computePaceStatus(state, today);

  // Layer 3: Guided Interactive Lesson Player
  if (activeLessonSession) {
    renderLessonPlayer(el, activeLessonSession, state);
    return;
  }

  // Layer 2: Focused Single-Week Mission View
  if (activeWeekId) {
    const weekIdx = state.weeks.findIndex((w) => w.id === activeWeekId);
    const week = state.weeks[weekIdx];
    if (!week) {
      activeWeekId = null;
      renderPlanView();
      return;
    }

    const range = getWeekDateRange(state.settings.startDate, weekIdx);
    const wTasks = state.tasks.filter((t) => t.weekId === week.id && t.track === "theory");
    const wDone = wTasks.filter(isTheoryTaskComplete).length;
    const pct = wTasks.length ? Math.round((wDone / wTasks.length) * 100) : 100;
    const allDone = wTasks.length > 0 && wDone === wTasks.length;

    const prevWeek = weekIdx > 0 ? state.weeks[weekIdx - 1] : null;
    const nextWeek = weekIdx < state.weeks.length - 1 ? state.weeks[weekIdx + 1] : null;
    const weekLesson = getLessonForWeek(week.id);
    const lessonSaved = state.gamification.lessonProgress?.[week.id];

    el.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-chess-stone btn-sm" id="back-to-roadmap-btn">← Roadmap</button>
            <span class="pill pill-dark">Week ${week.weekNumber} of ${state.weeks.length}</span>
            <span class="muted" style="font-weight:800;">${range.label}</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            ${
              parentEditMode
                ? `<button type="button" class="btn-chess-green btn-sm" id="add-task-for-week-btn" data-week="${week.id}">+ Add Task</button>`
                : ""
            }
            <span class="pill ${allDone ? "pill-done" : "pill-stone"}">${wDone}/${wTasks.length} Done</span>
          </div>
        </div>

        <h1 class="h1" style="margin:12px 0 10px;">${escapeHtml(week.title)}</h1>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%"></div>
        </div>

        ${
          week.focusTip
            ? `<div class="trick-note" style="margin-top:14px;">🎯 <strong>Week Tip:</strong> ${escapeHtml(week.focusTip)}</div>`
            : ""
        }
      </div>

      ${
        allDone
          ? `<div class="celebrate-box">🎉 Week ${week.weekNumber} Complete! Great work — take a break or jump to the next week.</div>`
          : ""
      }

      ${
        weekLesson
          ? `
            <div class="card" style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;">
              <div>
                <div class="kicker">${escapeHtml(weekLesson.levelTag)} · Built-In Interactive Lesson</div>
                <div class="h2" style="margin-top:2px;">🎓 ${escapeHtml(weekLesson.title)}</div>
                <div class="muted" style="margin-top:2px;">
                  ${
                    lessonSaved?.completed
                      ? `Completed · Best Diagnostic: ${lessonSaved.diagnosticBestPct || 0}%`
                      : `${weekLesson.steps.length} quick interactive steps (~8 min) + Diagnostic Skip`
                  }
                </div>
              </div>
              <button type="button" class="btn-chess-green" data-start-lesson="${week.id}">
                ${lessonSaved?.completed ? "↻ Review Lesson" : "▶ Start Guided Lesson"}
              </button>
            </div>
          `
          : ""
      }

      <div class="card">
        <div class="task-list">
          ${
            wTasks.length > 0
              ? wTasks.map((t) => renderTaskRow(t, { allowEditControls: parentEditMode, weekIndex: weekIdx })).join("")
              : `<div class="muted">This is a Break / Catch-Up week — no tasks scheduled.</div>`
          }
        </div>
        ${
          week.isBreakWeek && wTasks.length === 0 && parentEditMode
            ? `<div style="margin-top:14px;"><button type="button" class="btn-chess-danger btn-sm" data-action="remove-break" data-week="${week.id}">Remove Empty Break Week</button></div>`
            : ""
        }
      </div>

      <div style="display:flex; justify-content:space-between; gap:10px;">
        <button type="button" class="btn-chess-stone" ${prevWeek ? `data-open-week="${prevWeek.id}"` : "disabled"}>
          ← ${prevWeek ? `Week ${prevWeek.weekNumber}` : "Start"}
        </button>
        <button type="button" class="btn-chess-green" ${nextWeek ? `data-open-week="${nextWeek.id}"` : "disabled"}>
          ${nextWeek ? `Next: Week ${nextWeek.weekNumber} →` : "End of Plan"}
        </button>
      </div>
    `;
    return;
  }

  // Layer 1: Calm Roadmap List
  const currentPhaseId = state.weeks[pace.currentWeekIndex]?.phaseId || "p1";
  const overdueSet = new Set(pace.overdueTaskIds);

  const headerHtml = `
    <div class="card">
      <div class="card-head">
        <div>
          <h1 class="h1">Roadmap</h1>
          <div class="muted">
            ${
              planTrackView === "theory"
                ? `24-Week Level 6 Theory Plan · ${pace.completedTasks}/${pace.totalTasks} tasks done (${pace.overallPct}%)`
                : `12-Month Four Star Sight-Reading & Playback · ${pace.srProgress.completed}/${pace.srProgress.total} sets done`
            }
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          ${parentEditMode ? `<span class="pill pill-amber">Edit Mode ON</span>` : ""}
          <button type="button" class="btn-chess-stone btn-sm" id="roadmap-parents-btn">🛠️ Parent Tools</button>
        </div>
      </div>

      <div class="seg-row" style="margin-top:14px;">
        <button type="button" class="seg-pill ${planTrackView === "theory" ? "active" : ""}" data-track-view="theory">📘 6-Mo Theory (${state.weeks.length} Wks)</button>
        <button type="button" class="seg-pill ${planTrackView === "sr" ? "active" : ""}" data-track-view="sr">🎹 12-Mo Sight-Reading</button>
      </div>

      ${
        planTrackView === "theory"
          ? `
            <div class="seg-row" style="margin-top:10px;">
              <button type="button" class="seg-pill ${selectedMonthFilter === "current" ? "active" : ""}" data-month-filter="current">Current Month</button>
              ${PHASES.map(
                (p, i) =>
                  `<button type="button" class="seg-pill ${selectedMonthFilter === p.id ? "active" : ""}" data-month-filter="${p.id}">M${i + 1}</button>`
              ).join("")}
              <button type="button" class="seg-pill ${selectedMonthFilter === "all" ? "active" : ""}" data-month-filter="all">All (${state.weeks.length})</button>
            </div>
          `
          : ""
      }
    </div>
  `;

  if (planTrackView === "sr") {
    const srHtml = state.srTrack
      .map(
        (item) => `
          <div class="task-row ${item.status === "done" ? "is-complete" : ""}">
            <button type="button" class="check-btn" data-action="toggle-sr" data-sr="${item.id}" aria-label="Toggle Four Star set">
              ${item.status === "done" ? "✓" : ""}
            </button>
            <div class="task-body">
              <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <span class="task-title">${escapeHtml(item.title)}</span>
                <span class="pill pill-stone">${escapeHtml(item.period)}</span>
              </div>
              <div class="where-tag">📖 ${escapeHtml(item.resourcePointer)}</div>
              <div class="muted" style="margin-top:5px;">${escapeHtml(item.focus)}</div>
            </div>
          </div>
        `
      )
      .join("");

    el.innerHTML = `${headerHtml}<div class="card"><div class="task-list">${srHtml}</div></div>`;
    return;
  }

  const targetPhase = selectedMonthFilter === "current" ? currentPhaseId : selectedMonthFilter;
  const visibleWeeks = state.weeks
    .map((w, idx) => ({ w, idx }))
    .filter(({ w }) => targetPhase === "all" || w.phaseId === targetPhase);

  const cardsHtml = visibleWeeks
    .map(({ w, idx }) => {
      const range = getWeekDateRange(state.settings.startDate, idx);
      const wTasks = state.tasks.filter((t) => t.weekId === w.id && t.track === "theory");
      const wDone = wTasks.filter(isTheoryTaskComplete).length;
      const pct = wTasks.length ? Math.round((wDone / wTasks.length) * 100) : w.isBreakWeek ? 100 : 0;
      const isComplete = wTasks.length > 0 && wDone === wTasks.length;
      const hasOverdue = wTasks.some((t) => overdueSet.has(t.id));
      const isCurrent = idx === pace.currentWeekIndex;

      let pill = `<span class="pill pill-stone">${wDone}/${wTasks.length}</span>`;
      if (w.isBreakWeek) pill = `<span class="pill pill-amber">🏖️ Break</span>`;
      else if (isComplete) pill = `<span class="pill pill-done">✓ Done</span>`;
      else if (hasOverdue) pill = `<span class="pill pill-overdue">Overdue</span>`;
      else if (isCurrent) pill = `<span class="pill pill-on_track">This Week</span>`;

      const hasLesson = Boolean(getLessonForWeek(w.id));
      const lessonDone = Boolean(state.gamification.lessonProgress?.[w.id]?.completed);

      return `
        <div class="card-soft" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px; ${isCurrent ? "border-color:var(--green);" : ""}">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="pill pill-dark">Week ${w.weekNumber}</span>
              ${pill}
            </div>
            <div style="font-weight:900; font-size:1.02rem; margin-top:8px;">${escapeHtml(w.title)}</div>
            <div class="muted" style="font-size:0.82rem; margin-top:2px;">
              ${range.label}${hasLesson ? ` · ${lessonDone ? "🎓 Lesson ✓" : "🎓 Interactive Lesson"}` : ""}
            </div>
            <div class="bar-track" style="margin-top:10px;">
              <div class="bar-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${
              hasLesson
                ? `<button type="button" class="${lessonDone ? "btn-chess-stone" : "btn-chess-green"} btn-sm" style="flex:1;" data-start-lesson="${w.id}">${lessonDone ? "Review Lesson" : "▶ Start Lesson"}</button>`
                : ""
            }
            <button type="button" class="${hasLesson ? "btn-chess-stone" : isComplete ? "btn-chess-stone" : "btn-chess-green"} btn-sm" style="${hasLesson ? "" : "flex:1;"}" data-open-week="${w.id}">
              ${hasLesson ? `Checklist (${wDone}/${wTasks.length})` : isComplete ? "Review Week →" : wDone > 0 ? "Continue Week →" : "Open Week →"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  el.innerHTML = `${headerHtml}<div class="grid-2">${cardsHtml}</div>`;
}

// ---------- VIEW 3: PLAY (CHESS.COM PUZZLES-STYLE ARCADE) ----------
function playQuestionAudio(q) {
  if (!q || !q.audioAction) return;
  unlockAudio();
  const act = q.audioAction;
  if (act.type === "interval") {
    playInterval(act.midis[0], act.midis[1], "melodic_then_harmonic");
  } else if (act.type === "chord") {
    playChord(act.midis, "broken_then_blocked");
  } else if (act.type === "cadence") {
    playCadence(act.chords);
  } else if (act.type === "echo") {
    playChord(act.tonicChord, "blocked");
    setTimeout(() => playMelody(act.notes, 96), 950);
  }
}

function getArcadeCallbacks() {
  return {
    onExit: () => {
      cleanupArcadeTimers();
      arcadeSession = null;
      renderArcadeView();
    },
    onReplay: (gameId, levelMode) => {
      startArcadeGame(gameId, levelMode);
    },
    onSwitchLevel: (gameId, newLevel) => {
      selectedLevelMode = newLevel;
      startArcadeGame(gameId, newLevel);
    },
    onSwitchDirection: (newDir) => {
      startArcadeGame("interval_ear_dojo", selectedLevelMode, { directionMode: newDir });
    },
    onOutOfHearts: () => {
      completeArcadeSession("out_of_hearts");
    },
    onComplete: () => {
      completeArcadeSession("complete");
    },
  };
}

function completeArcadeSession(reason = "complete") {
  if (!arcadeSession || arcadeSession.finished) return;
  const { nextState, newlyUnlocked } = finalizeArcadeSession(arcadeSession, state, reason);
  if (arcadeSession.xpEarned > 0) playChime("levelup");
  commitState(nextState);
  newlyUnlocked.forEach((b) => showToast(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
}

function startArcadeGame(gameId, levelMode = selectedLevelMode, extra = {}) {
  unlockAudio();
  quizSession = null;
  const prevBest = EAR_GAME_IDS.has(gameId)
    ? state.gamification.arcadeStats?.[gameId]?.bestPct || 0
    : state.gamification.arcadeStats?.[gameId]?.bestScore || 0;
  arcadeSession = createArcadeSession(gameId, levelMode, prevBest, extra);
  renderArcadeView();

  if (typeof arcadeSession.timeLeft === "number") {
    startArcadeTimers(arcadeSession, {
      onExpire: () => completeArcadeSession("time_up"),
    });
  } else if (EAR_GAME_IDS.has(arcadeSession.gameId)) {
    playArcadeRoundAudio(arcadeSession);
  }
}

function renderArcadeView() {
  const el = document.getElementById("view-arcade");

  if (arcadeSession) {
    renderArcadeGame(el, arcadeSession, getArcadeCallbacks());
    return;
  }

  if (!quizSession) {
    const vaultCount = (state.gamification.mistakeVault || []).length;
    const wofDone = Boolean(state.gamification.lessonProgress?.wheel_of_fifths?.completed);
    el.innerHTML = `
      <div class="special-banner">
        <div>
          <div class="kicker">Interactive Toy &amp; Mini-Game · +50 XP</div>
          <div class="h2" style="margin-top:2px;">🎡 Wheel of Fifths Masterclass</div>
          <div class="muted" style="margin-top:2px;">Spin the 12-hour music clock, hear Major &amp; Minor twins, and beat 5 Wheel Quests!</div>
        </div>
        <button type="button" class="${wofDone ? "btn-chess-stone" : "btn-chess-green"}" data-tab="wheel">
          ${wofDone ? "↻ Open Wheel Tab ✓" : "▶ Open Wheel Tab →"}
        </button>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h1 class="h1">🔥 Arcade Games</h1>
            <div class="muted">Pick L3–L5, Level 6, or Level 7 for speed sprints, intervals, rhythms &amp; ear playback!</div>
          </div>
          <div class="seg-row">
            ${[
              { id: "All", label: "All Levels" },
              { id: "L3-L5", label: "L3–L5" },
              { id: "L6", label: "Level 6" },
              { id: "L7", label: "Level 7" },
            ]
              .map(
                (lvl) =>
                  `<button type="button" class="seg-pill ${selectedLevelMode === lvl.id ? "active" : ""}" data-quiz-level="${lvl.id}">${lvl.label}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="grid-3" style="margin-top:14px;">
          ${ARCADE_GAMES.map((g) => {
            const stat = state.gamification.arcadeStats?.[g.id];
            const bestLabel = EAR_GAME_IDS.has(g.id)
              ? stat
                ? `Best ${stat.bestPct}%`
                : ""
              : stat
              ? `Best ${stat.bestScore}`
              : "";
            return `
              <div class="card-soft" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
                <div>
                  <div style="display:flex; justify-content:space-between; gap:6px; align-items:center; flex-wrap:wrap;">
                    <span class="pill pill-planned">${escapeHtml(g.badge)}</span>
                    ${bestLabel ? `<span class="pill pill-done">${bestLabel}</span>` : ""}
                  </div>
                  <div class="h2" style="margin-top:8px;">${g.icon} ${escapeHtml(g.title)}</div>
                  <div class="muted" style="font-size:0.86rem; margin-top:4px;">${escapeHtml(g.desc)}</div>
                </div>
                <button type="button" class="btn-chess-green" data-start-arcade="${g.id}">Play Arcade →</button>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <div class="h2">Play Topic Quizzes</div>
            <div class="muted">Short 8-question bursts — pick a level and jump in!</div>
          </div>
        </div>

        ${
          vaultCount > 0
            ? `
              <div class="card-soft" style="margin-top:14px; background:var(--amber-soft); border-color:#fcd34d; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
                <div>
                  <div style="font-weight:900;">✨ Mistake Vault (${vaultCount} to clear)</div>
                  <div class="muted" style="font-size:0.86rem;">Replay questions you missed and clear them to zero!</div>
                </div>
                <button type="button" class="btn-chess-amber btn-sm" id="start-vault-btn">Clear Vault →</button>
              </div>
            `
            : ""
        }
      </div>

      <div class="grid-2">
        ${QUIZ_GAMES.map((g) => {
          const stat = state.gamification.quizStats?.[g.id];
          return `
            <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
              <div style="display:flex; gap:14px; align-items:flex-start;">
                <div class="doorway-icon">${g.icon}</div>
                <div style="flex:1; min-width:0;">
                  <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; flex-wrap:wrap;">
                    <div class="h2">${escapeHtml(g.title)}</div>
                    ${stat ? `<span class="pill pill-done">Best ${stat.bestPct}%</span>` : ""}
                  </div>
                  <div class="muted" style="margin-top:4px;">${escapeHtml(g.desc)}</div>
                </div>
              </div>
              <button type="button" class="btn-chess-green" data-start-game="${g.id}">Play</button>
            </div>
          `;
        }).join("")}
      </div>
    `;
    return;
  }

  // Finished Summary
  if (quizSession.finished) {
    const pct = Math.round((quizSession.correct / quizSession.questions.length) * 100);
    el.innerHTML = `
      <div class="card" style="text-align:center; padding:34px 20px;">
        <div style="font-size:3.2rem;">${pct >= 80 ? "🏆" : "🌟"}</div>
        <h1 class="h1" style="margin:8px 0;">${escapeHtml(quizSession.title)} Complete!</h1>
        <div style="font-size:1.5rem; font-weight:900; color:var(--green-edge);">${quizSession.correct} / ${quizSession.questions.length} (${pct}%)</div>
        <div class="muted" style="margin:6px 0 20px;">+${quizSession.bonusXp} XP earned · Best streak: ${quizSession.bestCombo} 🔥</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="quiz-replay-btn">Play Again</button>
          <button type="button" class="btn-chess-stone" id="quiz-exit-btn">Back to Play</button>
        </div>
      </div>
    `;
    return;
  }

  // Two-Pane Active Quiz Runner
  const q = quizSession.questions[quizSession.index];
  const progressPct = Math.round(((quizSession.index + (quizSession.answered ? 1 : 0)) / quizSession.questions.length) * 100);
  const isEcho = q.gameId === "echo_piano";

  el.innerHTML = `
    <div class="card" style="padding:14px 18px;">
      <div class="card-head" style="margin-bottom:10px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <button type="button" class="btn-chess-stone btn-sm" id="quiz-exit-btn">← Exit</button>
          <span style="font-weight:900;">${escapeHtml(quizSession.title)} · Q${quizSession.index + 1}/${quizSession.questions.length}</span>
        </div>
        <div style="display:flex; gap:8px;">
          <span class="pill pill-amber">🔥 ${quizSession.combo}</span>
          <span class="pill pill-done">Score ${quizSession.correct}</span>
        </div>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${progressPct}%"></div>
      </div>
    </div>

    <div class="quiz-two-pane">
      <!-- Left Board: Visual / Piano / Audio -->
      <div class="quiz-board">
        ${q.visualHtml || ""}
        ${
          isEcho
            ? `
              <div class="muted" style="text-align:center;">
                Your notes (${quizSession.echoInput.length}/${q.echoConfig.expectedMidis.length}):
                <strong>${quizSession.echoInputNames.join(" – ") || "Tap keys below"}</strong>
              </div>
              <div id="echo-piano-mount" style="width:100%;"></div>
            `
            : ""
        }
        ${
          q.audioAction
            ? `<button type="button" class="btn-chess-stone" id="quiz-play-audio-btn">🔊 Play Sound</button>`
            : ""
        }
      </div>

      <!-- Right Panel: Prompt, Answers & Coach -->
      <div class="quiz-coach">
        <div class="h2">${escapeHtml(q.prompt)}</div>

        ${
          isEcho
            ? !quizSession.answered
              ? `
                <div style="display:flex; flex-direction:column; gap:8px;">
                  <button type="button" class="btn-chess-stone" id="echo-clear-btn">Clear Input</button>
                  <button type="button" class="btn-chess-green" id="echo-reveal-btn">Played on Real Piano → Reveal</button>
                </div>
              `
              : ""
            : `
              <div class="quiz-options">
                ${q.options
                  .map((opt, idx) => {
                    let cls = "option-btn";
                    if (quizSession.answered) {
                      if (idx === q.answerIndex) cls += " correct";
                      else if (idx === quizSession.chosenIndex) cls += " wrong";
                    }
                    return `<button type="button" class="${cls}" data-quiz-option="${idx}" ${quizSession.answered ? "disabled" : ""}>${escapeHtml(opt)}</button>`;
                  })
                  .join("")}
              </div>
            `
        }

        <div>
          <button type="button" class="btn-chess-stone btn-sm" id="quiz-toggle-hint-btn">${quizSession.showHint ? "Hide Trick" : "💡 Show Trick"}</button>
          ${quizSession.showHint && q.hint ? `<div class="trick-note">💡 ${escapeHtml(q.hint)}</div>` : ""}
        </div>

        ${
          quizSession.answered
            ? `
              <div class="trick-note" style="background:${quizSession.lastCorrect ? "var(--green-soft)" : "var(--red-soft)"}; border-color:${quizSession.lastCorrect ? "#86efac" : "#fca5a5"}; color:${quizSession.lastCorrect ? "var(--green-ink)" : "#991b1b"};">
                <strong>${quizSession.lastCorrect ? "✅ Nice!" : "❌ Not quite:"}</strong> ${escapeHtml(q.explanation)}
              </div>
              <button type="button" class="btn-chess-green" id="quiz-next-btn">
                ${quizSession.index + 1 >= quizSession.questions.length ? "See Results →" : "Next Question →"}
              </button>
            `
            : ""
        }
      </div>
    </div>
  `;

  if (isEcho) {
    const mount = document.getElementById("echo-piano-mount");
    renderInteractivePiano(mount, {
      startMidi: 60,
      endMidi: 76,
      highlightMidis: [q.echoConfig.startMidi],
      onKeyPress: (midi) => {
        unlockAudio();
        playNote(midi, 0.55);
        if (quizSession.answered) return;
        const pcNames = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
        quizSession.echoInput.push(midi);
        quizSession.echoInputNames.push(pcNames[((midi % 12) + 12) % 12]);

        if (quizSession.echoInput.length >= q.echoConfig.expectedMidis.length) {
          const allMatch = q.echoConfig.expectedMidis.every(
            (expected, idx) => expected === quizSession.echoInput[idx]
          );
          finishQuestionAnswer(allMatch ? 0 : -1, allMatch);
        } else {
          renderArcadeView();
        }
      },
    });
  }
}

function startQuiz(gameId, levelMode = selectedLevelMode) {
  unlockAudio();
  if (gameId === "mistake_vault" && (state.gamification.mistakeVault || []).length === 0) {
    showToast("Mistake Vault is already empty!");
    return;
  }
  const questions = generateQuizSet(
    gameId,
    levelMode,
    8,
    state.gamification.mistakeVault || []
  );
  if (questions.length === 0) return;

  const gameMeta = QUIZ_GAMES.find((g) => g.id === gameId);
  quizSession = {
    gameId,
    levelMode,
    title: gameId === "mistake_vault" ? "Mistake Vault Clear" : gameMeta ? gameMeta.title : "Quiz",
    questions,
    index: 0,
    correct: 0,
    combo: 0,
    bestCombo: 0,
    answered: false,
    chosenIndex: -1,
    lastCorrect: false,
    showHint: false,
    echoInput: [],
    echoInputNames: [],
    finished: false,
    bonusXp: 0,
  };
  switchTab("arcade");
  if (questions[0].audioAction) {
    setTimeout(() => playQuestionAudio(questions[0]), 250);
  }
}

function finishQuestionAnswer(chosenIndex, overrideCorrect = null) {
  if (!quizSession || quizSession.answered) return;
  const q = quizSession.questions[quizSession.index];
  const isCorrect = overrideCorrect !== null ? overrideCorrect : chosenIndex === q.answerIndex;

  quizSession.answered = true;
  quizSession.chosenIndex = chosenIndex;
  quizSession.lastCorrect = isCorrect;

  if (isCorrect) {
    quizSession.correct++;
    quizSession.combo++;
    quizSession.bestCombo = Math.max(quizSession.bestCombo, quizSession.combo);
    playChime("correct");
    if (quizSession.gameId === "mistake_vault") {
      state = removeMistakeFromVault(state, q.signature);
      commitState(state);
    }
  } else {
    quizSession.combo = 0;
    playChime("wrong");
    state = addMistakeToVault(state, q);
    commitState(state);
  }
  renderArcadeView();
}

function advanceQuizQuestion() {
  if (!quizSession) return;
  if (quizSession.index + 1 < quizSession.questions.length) {
    quizSession.index++;
    quizSession.answered = false;
    quizSession.chosenIndex = -1;
    quizSession.showHint = false;
    quizSession.echoInput = [];
    quizSession.echoInputNames = [];
    renderArcadeView();
    const nextQ = quizSession.questions[quizSession.index];
    if (nextQ.audioAction) {
      setTimeout(() => playQuestionAudio(nextQ), 200);
    }
  } else {
    quizSession.finished = true;
    const res = recordQuizResult(state, quizSession.gameId, quizSession.correct, quizSession.questions.length);
    quizSession.bonusXp = res.bonusXp;
    const evalRes = evaluateBadges(res.state);
    commitState(evalRes.state);
    playChime("levelup");
    evalRes.newlyUnlocked.forEach((b) => showToast(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
  }
}

// ---------- VIEW 4: PROGRESS ----------
function renderStatusView() {
  const el = document.getElementById("view-status");
  const pace = computePaceStatus(state, todayISO());
  const levelInfo = getPlayerLevel(state.gamification.xp || 0);
  const elo = state.gamification.elo || 800;
  const eloPeak = state.gamification.eloPeak || elo;
  const eloRank = getEloTitle(elo);
  const earnedSet = new Set(state.gamification.badges || []);

  el.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="kicker">Theory Rating (Chess.com Elo)</div>
        <div class="h1" style="margin-top:4px;">${eloRank.icon} ${elo}</div>
        <div class="muted">${escapeHtml(eloRank.title)} · Peak ${eloPeak} · 🔥 ${state.gamification.dailyStreak || 0}-day daily streak</div>
      </div>

      <div class="card">
        <div class="kicker">Current Rank</div>
        <div class="h2" style="margin-top:6px;">${levelInfo.current.badge} ${escapeHtml(levelInfo.current.title)}</div>
        <div class="muted">${state.gamification.xp || 0} XP total</div>
      </div>

      <div class="card">
        <div class="kicker">6-Mo Theory</div>
        <div class="h1" style="margin-top:4px;">${pace.overallPct}%</div>
        <div class="muted">${pace.completedTasks}/${pace.totalTasks} tasks done</div>
      </div>

      <div class="card">
        <div class="kicker">12-Mo Sight-Reading</div>
        <div class="h1" style="margin-top:4px;">${pace.srProgress.pct}%</div>
        <div class="muted">${pace.srProgress.completed}/${pace.srProgress.total} Four Star sets</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head" style="margin-bottom:10px;">
        <h2 class="h2">📝 RCM L6 Online Mock Exams</h2>
        <button type="button" class="link-btn" data-tab="exam">Open Mock Exams →</button>
      </div>
      ${
        (state.gamification.mockExamHistory || []).length > 0
          ? `<div style="display:flex; flex-direction:column; gap:8px;">
              ${[...state.gamification.mockExamHistory]
                .reverse()
                .slice(0, 4)
                .map(
                  (m) => `
                    <div class="card-soft" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                      <span><strong>${escapeHtml(m.title)}</strong> <span class="muted" style="font-size:0.82rem;">(${escapeHtml(m.dateISO || "")})</span></span>
                      <span><span class="pill ${m.pct >= 80 ? "pill-done" : "pill-planned"}">${m.earned}/${m.total} (${m.pct}%)</span> <span class="muted" style="font-size:0.82rem; font-weight:800;">${escapeHtml(m.standing)}</span></span>
                    </div>
                  `
                )
                .join("")}
            </div>`
          : `<div class="muted">No mock exams completed yet — try the 15-min Mini Mock in the <strong>📝 Mock Exam</strong> tab!</div>`
      }
    </div>

    <div class="card">
      <h2 class="h2" style="margin-bottom:6px;">📈 How Score &amp; Rating Work (All Levels)</h2>
      <div class="muted" style="margin-bottom:14px;">
        <strong>Score (★ XP)</strong> rewards effort — every completed lesson, quiz, or game adds XP and never goes down.
        <strong>Rating (♟️ Elo)</strong> is your Chess.com-style skill rating starting at <strong>800</strong> — solving Daily Tactics, Mock Exams, and scoring 80%+ in Arcade/Labs boosts your chess title!
      </div>
      <div class="grid-2">
        <div>
          <div class="kicker" style="margin-bottom:8px;">★ Score (XP) Levels</div>
          <div class="rank-ladder-list">
            ${PLAYER_LEVELS.map((lvl) => {
              const isCur = lvl.title === levelInfo.current.title;
              const unlocked = (state.gamification.xp || 0) >= lvl.minXp;
              return `
                <div class="rank-row ${isCur ? "is-current" : unlocked ? "is-unlocked" : ""}">
                  <span>${lvl.badge} ${escapeHtml(lvl.title)}</span>
                  <span class="muted">${lvl.minXp}+ XP</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
        <div>
          <div class="kicker" style="margin-bottom:8px;">♟️ Theory Rating (Elo) Chess Titles</div>
          <div class="rank-ladder-list">
            ${ELO_RANKS.map((r) => {
              const isCur = r.title === eloRank.title;
              const unlocked = elo >= r.minElo;
              return `
                <div class="rank-row ${isCur ? "is-current" : unlocked ? "is-unlocked" : ""}">
                  <span>${r.icon} ${escapeHtml(r.title)}</span>
                  <span class="muted">${r.minElo === 0 ? "Under 900" : `${r.minElo}+ Elo`}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 class="h2" style="margin-bottom:12px;">Monthly Theory Progress</h2>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${pace.phaseProgress
          .map(
            (p) => `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:800; margin-bottom:4px;">
                  <span>${escapeHtml(p.name)}</span>
                  <span>${p.completed}/${p.total} (${p.pct}%)</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${p.pct}%;"></div>
                </div>
              </div>
            `
          )
          .join("")}
      </div>
    </div>

    <div class="card">
      <h2 class="h2" style="margin-bottom:12px;">Quiz Accuracy</h2>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${QUIZ_GAMES.map((g) => {
          const st = state.gamification.quizStats?.[g.id];
          const avg = st && st.total ? Math.round((st.correct / st.total) * 100) : 0;
          return `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:800; margin-bottom:4px;">
                <span>${g.icon} ${escapeHtml(g.title)}</span>
                <span>${st ? `${avg}% avg · Best ${st.bestPct}%` : "Not played yet"}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${avg}%;"></div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>

    <div class="card">
      <h2 class="h2" style="margin-bottom:12px;">Trophy Badges (${earnedSet.size}/${BADGE_DEFS.length})</h2>
      <div class="badges-grid">
        ${BADGE_DEFS.map((b) => {
          const ok = earnedSet.has(b.id);
          return `
            <div class="badge-card ${ok ? "unlocked" : "locked"}">
              <div style="font-size:1.9rem;">${b.icon}</div>
              <div style="font-weight:900; font-size:0.9rem; margin-top:4px;">${escapeHtml(b.name)}</div>
              <div class="muted" style="font-size:0.78rem;">${escapeHtml(b.desc)}</div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

// ---------- PARENT MODAL & SUB-MODALS ----------
function openModal(html) {
  const backdrop = document.getElementById("modal-backdrop");
  const card = document.getElementById("modal-card");
  card.innerHTML = html;
  backdrop.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-backdrop").classList.add("hidden");
}

function openParentsModal() {
  const pace = computePaceStatus(state, todayISO());
  openModal(`
    <div class="modal-header">
      <div>
        <div style="font-weight:900; font-size:1.15rem;">🛠️ Parent Plan &amp; Settings</div>
        <div style="font-size:0.8rem; color:#c3c2bf;">Velocity: ${pace.currentVelocity} tasks/wk (need ${pace.tasksPerWeekNeeded}/wk) · ${pace.overdueCount} overdue</div>
      </div>
      <button type="button" class="btn-chess-stone btn-sm" id="modal-cancel-btn">Close</button>
    </div>
    <div class="modal-body">
      <div class="card-soft">
        <div style="font-weight:900; margin-bottom:10px;">Adjust Schedule</div>
        <div class="grid-2" style="margin-bottom:10px;">
          <label class="field">
            Start Date
            <input type="date" class="input" id="plan-start-date" value="${state.settings.startDate}"/>
          </label>
          <label class="field">
            L6 Exam Target Date
            <input type="date" class="input" id="plan-exam-date" value="${state.settings.targetExamDate}"/>
          </label>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="shift-minus-btn">⏪ Shift -1 Wk</button>
          <button type="button" class="btn-chess-stone btn-sm" id="shift-plus-btn">⏩ Shift +1 Wk</button>
          <button type="button" class="btn-chess-green btn-sm" id="rebalance-btn">⚡ Auto-Rebalance</button>
          <button type="button" class="btn-chess-amber btn-sm" id="add-break-btn">🏖️ + Break Week</button>
          <button type="button" class="btn-chess-stone btn-sm" id="add-task-btn">+ Add Custom Task</button>
        </div>
      </div>

      <div class="card-soft" style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
        <div>
          <div style="font-weight:900;">Inline Task Edit Mode</div>
          <div class="muted" style="font-size:0.82rem;">Show Move ↑/↓, Edit &amp; Delete buttons inside Week checklists.</div>
        </div>
        <button type="button" class="${parentEditMode ? "btn-chess-green" : "btn-chess-stone"} btn-sm" id="toggle-edit-mode-btn">
          ${parentEditMode ? "ON" : "OFF"}
        </button>
      </div>

      <div class="card-soft">
        <div style="font-weight:900; margin-bottom:10px;">Quest Name, Backup &amp; Print</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <input type="text" class="input" style="flex:1; min-width:180px;" id="setting-name-input" value="${escapeHtml(state.settings.studentName)}"/>
          <button type="button" class="btn-chess-green btn-sm" id="save-name-btn">Save Name</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="print-plan-btn">🖨️ Print Checklist</button>
          <button type="button" class="btn-chess-stone btn-sm" id="export-json-btn">⬇️ Export JSON</button>
          <label class="btn-chess-stone btn-sm" style="cursor:pointer;">
            ⬆️ Import JSON
            <input type="file" id="import-json-input" accept=".json,application/json" style="display:none;"/>
          </label>
          <button type="button" class="btn-chess-danger btn-sm" id="reset-plan-btn">↺ Reset Plan</button>
        </div>
      </div>

      <div class="trick-note">
        📱 <strong>iPad App Tip:</strong> Open this URL in iPad Safari → tap <strong>Share → Add to Home Screen</strong>. Progress saves automatically in Safari.
      </div>
    </div>
  `);
}

function openTaskModal(existingTask = null, presetWeekId = null) {
  const defaultWeekId = presetWeekId || activeWeekId || state.weeks[getCurrentWeekIndex(state, todayISO())]?.id || state.weeks[0]?.id;
  const weekOptions = state.weeks
    .map(
      (w) =>
        `<option value="${w.id}" ${(existingTask ? existingTask.weekId : defaultWeekId) === w.id ? "selected" : ""}>Week ${w.weekNumber}: ${escapeHtml(w.title)}</option>`
    )
    .join("");

  openModal(`
    <div class="modal-header">
      <div style="font-weight:900;">${existingTask ? "Edit Task" : "Add Custom Theory Task"}</div>
      <button type="button" class="btn-chess-stone btn-sm" id="modal-cancel-btn">Close</button>
    </div>
    <div class="modal-body">
      <label class="field">
        Week
        <select class="input" id="modal-task-week">${weekOptions}</select>
      </label>
      <label class="field">
        Task Title
        <input type="text" class="input" id="modal-task-title" value="${escapeHtml(existingTask?.title || "")}" placeholder="e.g., Practice 5 transposition questions"/>
      </label>
      <label class="field">
        Where to Find It (Book / Page / App)
        <input type="text" class="input" id="modal-task-resource" value="${escapeHtml(existingTask?.resourcePointer || "")}" placeholder="e.g., Celebrate Theory L6 · p. 48"/>
      </label>
      <label class="field">
        Optional Shortcut / Trick Hint
        <input type="text" class="input" id="modal-task-trick" value="${escapeHtml(existingTask?.trickHint || "")}" placeholder="Optional 1-line memory trick"/>
      </label>
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button type="button" class="btn-chess-stone" id="modal-cancel-btn">Cancel</button>
        <button type="button" class="btn-chess-green" id="modal-save-task-btn" data-edit-id="${existingTask?.id || ""}">Save</button>
      </div>
    </div>
  `);
}

function openBreakWeekModal() {
  const currIdx = getCurrentWeekIndex(state, todayISO());
  const options = state.weeks
    .map(
      (w, idx) =>
        `<option value="${idx}" ${idx === currIdx + 1 ? "selected" : ""}>Before Week ${w.weekNumber} (${escapeHtml(w.title)})</option>`
    )
    .join("");

  openModal(`
    <div class="modal-header">
      <div style="font-weight:900;">🏖️ Insert Break / Catch-Up Week</div>
      <button type="button" class="btn-chess-stone btn-sm" id="modal-cancel-btn">Close</button>
    </div>
    <div class="modal-body">
      <div class="muted">Inserts a 0-task week and pushes later weeks &amp; target date forward by 7 days.</div>
      <label class="field">
        Where to insert?
        <select class="input" id="modal-break-index">${options}<option value="${state.weeks.length}">At the end</option></select>
      </label>
      <label class="field">
        Label
        <input type="text" class="input" id="modal-break-label" value="Break / Catch-Up Week"/>
      </label>
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button type="button" class="btn-chess-stone" id="modal-cancel-btn">Cancel</button>
        <button type="button" class="btn-chess-green" id="modal-save-break-btn">Insert Week</button>
      </div>
    </div>
  `);
}

// ---------- FOCUS TIMER ----------
function updateTimerDisplay() {
  const disp = document.getElementById("sidebar-timer-display");
  if (!disp) return;
  const mins = String(Math.floor(timerSecondsLeft / 60)).padStart(2, "0");
  const secs = String(timerSecondsLeft % 60).padStart(2, "0");
  disp.textContent = `${mins}:${secs}`;
}

function toggleFocusTimer() {
  unlockAudio();
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    renderSidebarDailyPractice();
    return;
  }
  if (timerSecondsLeft <= 0) timerSecondsLeft = timerInitialSeconds;
  timerIntervalId = setInterval(() => {
    timerSecondsLeft--;
    updateTimerDisplay();
    if (timerSecondsLeft <= 0) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
      playChime("timer");
      showToast("⏰ Focus timer complete!");
      renderSidebarDailyPractice();
    }
  }, 1000);
  renderSidebarDailyPractice();
}

function renderWheelTabView() {
  const el = document.getElementById("view-wheel");
  if (!el) return;
  if (!wheelSession) {
    const lesson = getLessonForWeek("wheel_of_fifths");
    const saved = state.gamification.lessonProgress?.wheel_of_fifths || null;
    if (!lesson) return;
    wheelSession = createLessonSession(lesson, null, saved);
  }
  renderLessonPlayer(el, wheelSession, state);
}

function renderExamTabView() {
  const el = document.getElementById("view-exam");
  if (!el) return;
  if (!mockExamSession) {
    mockExamSession = createMockExamSession(null, "exam");
  }
  renderMockExam(el, mockExamSession, state);
}

function getLabCallbacks() {
  return {
    onExit: () => {
      activeLabSession = null;
      renderLabTabView();
    },
    onReplay: (labId) => {
      activeLabSession = createLabSession(labId, state);
      renderLabTabView();
    },
    onUpdateState: (nextState, opts = {}) => {
      commitState(nextState, { render: opts.render !== false });
    },
    onRender: () => {
      renderLabTabView();
    },
    onToast: showToast,
  };
}

function renderLabTabView() {
  const el = document.getElementById("view-lab");
  if (!el) return;
  renderLabView(el, activeLabSession, state, getLabCallbacks());
}

// ---------- RENDER & EVENTS ----------
function renderApp() {
  if (!state) return;
  setMuted(Boolean(state.settings.muted));
  updateChrome();
  if (activeTab === "today") renderTodayView();
  else if (activeTab === "plan") renderPlanView();
  else if (activeTab === "arcade") renderArcadeView();
  else if (activeTab === "wheel") renderWheelTabView();
  else if (activeTab === "lab") renderLabTabView();
  else if (activeTab === "exam") renderExamTabView();
  else if (activeTab === "status") renderStatusView();
}

function handleActionClick(e) {
  const tabBtn = e.target.closest("[data-tab]");
  if (tabBtn) {
    switchTab(tabBtn.dataset.tab);
    return;
  }

  if (activeTab === "plan" && activeLessonSession) {
    const planEl = document.getElementById("view-plan");
    const handled = handleLessonPlayerClick(e, {
      session: activeLessonSession,
      state,
      containerEl: planEl,
      onUpdateState: (nextState, opts = {}) => {
        state = saveState(nextState);
        updateChrome();
        if (opts.render) renderPlanView();
      },
      onExitLesson: () => {
        const retTab = lessonReturnTab;
        activeLessonSession = null;
        if (retTab === "arcade") {
          switchTab("arcade");
        } else {
          renderApp();
        }
      },
      onToast: showToast,
    });
    if (handled) return;
  }

  if (activeTab === "arcade" && arcadeSession) {
    const arcadeEl = document.getElementById("view-arcade");
    const handled = handleArcadeGameClick(e.target, arcadeEl, arcadeSession, getArcadeCallbacks());
    if (handled) return;
  }

  if (activeTab === "today" && dailySession) {
    const handled = handleDailyClick(e.target, dailySession, state, {
      onUpdateState: (nextState, opts = {}) => {
        if (opts.render === false) {
          state = saveState(nextState);
          updateChrome();
        } else {
          commitState(nextState);
        }
      },
      onRender: () => renderTodayView(),
      onExit: () => {
        dailySession = null;
        renderTodayView();
      },
      onToast: showToast,
    });
    if (handled) return;
  }

  if (e.target.id === "start-daily-tactics-btn") {
    unlockAudio();
    dailySession = createDailySession(todayISO(), state.gamification.elo || 800);
    renderTodayView();
    if (dailySession.puzzles?.[0]?.audio) playDailyAudio(dailySession.puzzles[0]);
    return;
  }

  if (activeTab === "wheel" && wheelSession) {
    const wheelEl = document.getElementById("view-wheel");
    const handled = handleLessonPlayerClick(e, {
      session: wheelSession,
      state,
      containerEl: wheelEl,
      onUpdateState: (nextState, opts = {}) => {
        state = saveState(nextState);
        updateChrome();
        if (opts.render) renderWheelTabView();
      },
      onExitLesson: () => {
        wheelSession = null;
        switchTab("today");
      },
      onToast: showToast,
    });
    if (handled) return;
  }

  if (activeTab === "exam" && mockExamSession) {
    const examEl = document.getElementById("view-exam");
    const handled = handleMockExamClick(e.target, examEl, mockExamSession, state, {
      onUpdateState: (nextState, opts = {}) => {
        commitState(nextState, { render: opts.render !== false });
      },
      onToast: showToast,
    });
    if (handled) return;
  }

  if (activeTab === "lab" && activeLabSession) {
    const labEl = document.getElementById("view-lab");
    const handled = handleLabClick(e.target, labEl, activeLabSession, state, getLabCallbacks());
    if (handled) return;
  }

  const startLabBtn = e.target.closest("[data-start-lab]");
  if (startLabBtn) {
    unlockAudio();
    activeLabSession = createLabSession(startLabBtn.dataset.startLab, state);
    renderLabTabView();
    return;
  }

  const startLessonBtn = e.target.closest("[data-start-lesson]");
  if (startLessonBtn && !startLessonBtn.disabled) {
    unlockAudio();
    startWeekLesson(startLessonBtn.dataset.startLesson, startLessonBtn.dataset.returnTab || null);
    return;
  }

  const openWeekBtn = e.target.closest("[data-open-week]");
  if (openWeekBtn && !openWeekBtn.disabled) {
    openWeekMission(openWeekBtn.dataset.openWeek);
    return;
  }

  if (e.target.id === "home-open-sr-btn") {
    planTrackView = "sr";
    activeWeekId = null;
    switchTab("plan");
    return;
  }

  if (e.target.id === "back-to-roadmap-btn") {
    activeWeekId = null;
    renderPlanView();
    return;
  }

  if (e.target.closest("#open-parents-btn") || e.target.closest("#mobile-parents-btn") || e.target.id === "roadmap-parents-btn") {
    openParentsModal();
    return;
  }

  if (e.target.closest("#mute-btn") || e.target.id === "mobile-mute-btn") {
    unlockAudio();
    const next = JSON.parse(JSON.stringify(state));
    next.settings.muted = !next.settings.muted;
    commitState(next);
    return;
  }

  // Modal controls
  if (e.target.id === "modal-cancel-btn" || e.target.id === "modal-backdrop") {
    closeModal();
    return;
  }
  if (e.target.id === "toggle-edit-mode-btn") {
    parentEditMode = !parentEditMode;
    openParentsModal();
    renderApp();
    return;
  }
  if (e.target.id === "modal-save-task-btn") {
    const title = document.getElementById("modal-task-title")?.value.trim();
    const resourcePointer = document.getElementById("modal-task-resource")?.value.trim();
    const trickHint = document.getElementById("modal-task-trick")?.value.trim();
    const weekId = document.getElementById("modal-task-week")?.value;
    if (!title) return;
    const editId = e.target.dataset.editId;
    const next = editId
      ? updateTask(state, editId, { weekId, title, resourcePointer, trickHint })
      : addCustomTask(state, { weekId, title, resourcePointer, trickHint });
    closeModal();
    commitState(next);
    return;
  }
  if (e.target.id === "modal-save-break-btn") {
    const idx = Number(document.getElementById("modal-break-index")?.value || 0);
    const label = document.getElementById("modal-break-label")?.value.trim() || "Break / Catch-Up Week";
    closeModal();
    commitState(insertBreakWeek(state, idx, label));
    showToast("🏖️ Inserted Break Week & adjusted target date.");
    return;
  }

  // Timer controls
  const timerSetBtn = e.target.closest("[data-timer-set]");
  if (timerSetBtn) {
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
    timerInitialSeconds = Number(timerSetBtn.dataset.timerSet);
    timerSecondsLeft = timerInitialSeconds;
    renderSidebarDailyPractice();
    return;
  }
  if (e.target.id === "timer-toggle-btn") {
    toggleFocusTimer();
    return;
  }
  if (e.target.id === "timer-reset-btn") {
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
    timerSecondsLeft = timerInitialSeconds;
    renderSidebarDailyPractice();
    return;
  }

  // Parent Plan Adjustments
  if (e.target.id === "shift-minus-btn") {
    commitState(shiftScheduleDays(state, -7));
    openParentsModal();
    showToast("⏪ Shifted schedule 1 week earlier.");
    return;
  }
  if (e.target.id === "shift-plus-btn") {
    commitState(shiftScheduleDays(state, 7));
    openParentsModal();
    showToast("⏩ Shifted schedule 1 week later.");
    return;
  }
  if (e.target.id === "rebalance-btn" || e.target.id === "today-rebalance-btn") {
    const res = rebalancePlanToTargetDate(state, todayISO());
    commitState(res.state);
    if (e.target.id === "rebalance-btn") openParentsModal();
    if (res.summary.needsLaterExamDate) {
      showToast(`⚡ Rebalanced! Heavy load — consider moving Exam Date to ${res.summary.suggestedExamDate}.`);
    } else {
      showToast(`⚡ Plan rebalanced! Overdue tasks moved to Week ${res.summary.pulledOverdueToWeek}.`);
    }
    return;
  }
  if (e.target.id === "add-break-btn") {
    openBreakWeekModal();
    return;
  }
  if (e.target.id === "add-task-btn" || e.target.id === "add-task-for-week-btn") {
    openTaskModal(null, e.target.dataset.week || null);
    return;
  }

  const trackViewBtn = e.target.closest("[data-track-view]");
  if (trackViewBtn) {
    planTrackView = trackViewBtn.dataset.trackView;
    renderPlanView();
    return;
  }

  const monthBtn = e.target.closest("[data-month-filter]");
  if (monthBtn) {
    selectedMonthFilter = monthBtn.dataset.monthFilter;
    renderPlanView();
    return;
  }

  // Quiz Arcade controls
  const lvlBtn = e.target.closest("[data-quiz-level]");
  if (lvlBtn) {
    selectedLevelMode = lvlBtn.dataset.quizLevel;
    renderArcadeView();
    return;
  }
  const startArcadeBtn = e.target.closest("[data-start-arcade]");
  if (startArcadeBtn) {
    startArcadeGame(startArcadeBtn.dataset.startArcade, selectedLevelMode);
    return;
  }
  const startGameBtn = e.target.closest("[data-start-game]");
  if (startGameBtn) {
    startQuiz(startGameBtn.dataset.startGame, selectedLevelMode);
    return;
  }
  if (e.target.id === "start-vault-btn") {
    startQuiz("mistake_vault", "All");
    return;
  }
  if (e.target.id === "quiz-exit-btn") {
    quizSession = null;
    renderArcadeView();
    return;
  }
  if (e.target.id === "quiz-replay-btn" && quizSession) {
    startQuiz(quizSession.gameId, quizSession.levelMode);
    return;
  }
  if (e.target.id === "quiz-play-audio-btn" && quizSession) {
    playQuestionAudio(quizSession.questions[quizSession.index]);
    return;
  }
  if (e.target.id === "quiz-toggle-hint-btn" && quizSession) {
    quizSession.showHint = !quizSession.showHint;
    renderArcadeView();
    return;
  }
  const optBtn = e.target.closest("[data-quiz-option]");
  if (optBtn && quizSession) {
    unlockAudio();
    finishQuestionAnswer(Number(optBtn.dataset.quizOption));
    return;
  }
  if (e.target.id === "echo-clear-btn" && quizSession) {
    quizSession.echoInput = [];
    quizSession.echoInputNames = [];
    renderArcadeView();
    return;
  }
  if (e.target.id === "echo-reveal-btn" && quizSession) {
    finishQuestionAnswer(0, true);
    return;
  }
  if (e.target.id === "quiz-next-btn" && quizSession) {
    advanceQuizQuestion();
    return;
  }

  // Settings inside Parents Modal
  if (e.target.id === "save-name-btn") {
    const val = document.getElementById("setting-name-input")?.value.trim();
    if (val) {
      const next = JSON.parse(JSON.stringify(state));
      next.settings.studentName = val;
      commitState(next);
      showToast("Saved student name!");
    }
    return;
  }
  if (e.target.id === "print-plan-btn") {
    closeModal();
    activeWeekId = null;
    selectedMonthFilter = "all";
    switchTab("plan");
    setTimeout(() => window.print(), 120);
    return;
  }
  if (e.target.id === "export-json-btn") {
    exportStateJSON(state);
    return;
  }
  if (e.target.id === "reset-plan-btn") {
    if (window.confirm("Reset all checkboxes, XP, and custom dates back to a fresh 24-week plan?")) {
      const fresh = createDefaultState(getNextMondayISO());
      cleanupArcadeTimers();
      cleanupLabTimers();
      cleanupMockExamTimers();
      quizSession = null;
      arcadeSession = null;
      activeLabSession = null;
      wheelSession = null;
      mockExamSession = null;
      activeWeekId = null;
      closeModal();
      commitState(fresh, { immediate: true });
      showToast("Plan reset to fresh 24-week schedule.");
    }
    return;
  }

  // Generic data-action handlers
  const actionEl = e.target.closest("[data-action]");
  if (!actionEl) return;

  const action = actionEl.dataset.action;
  const taskId = actionEl.dataset.task;
  const weekId = actionEl.dataset.week;
  const srId = actionEl.dataset.sr;

  if (action === "toggle-task" && taskId) {
    unlockAudio();
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextStatus = task.status === "done" ? "todo" : "done";
    const res = setTaskStatus(state, taskId, nextStatus);
    if (nextStatus === "done") playChime("correct");
    commitState(res.state);
    res.newlyUnlocked.forEach((b) => showToast(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
  } else if (action === "skip-task" && taskId) {
    const res = setTaskStatus(state, taskId, "skipped");
    commitState(res.state);
    showToast("Marked as mastered / skipped!");
  } else if (action === "toggle-trick" && taskId) {
    if (openTrickIds.has(taskId)) openTrickIds.delete(taskId);
    else openTrickIds.add(taskId);
    renderApp();
  } else if (action === "launch-quiz") {
    const spec = actionEl.dataset.quiz || "key_sprint:All";
    const [gid, lvl] = spec.split(":");
    selectedLevelMode = lvl || "All";
    startQuiz(gid, selectedLevelMode);
  } else if (action === "toggle-sr" && srId) {
    unlockAudio();
    const res = toggleSrItem(state, srId);
    playChime("correct");
    commitState(res.state);
    res.newlyUnlocked.forEach((b) => showToast(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
  } else if (action === "move-up" && taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    const idx = state.weeks.findIndex((w) => w.id === task?.weekId);
    if (idx > 0) {
      commitState(moveTaskToWeek(state, taskId, state.weeks[idx - 1].id));
    }
  } else if (action === "move-down" && taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    const idx = state.weeks.findIndex((w) => w.id === task?.weekId);
    if (idx >= 0 && idx < state.weeks.length - 1) {
      commitState(moveTaskToWeek(state, taskId, state.weeks[idx + 1].id));
    }
  } else if (action === "edit-task" && taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (task) openTaskModal(task);
  } else if (action === "delete-task" && taskId) {
    if (window.confirm("Delete this task from the plan?")) {
      commitState(deleteTask(state, taskId));
    }
  } else if (action === "remove-break" && weekId) {
    const next = removeBreakWeek(state, weekId);
    activeWeekId = null;
    commitState(next);
  }
}

function handleInputChange(e) {
  if (activeTab === "exam" && mockExamSession) {
    const examEl = document.getElementById("view-exam");
    const handled = handleMockExamChange(e.target, examEl, mockExamSession, state);
    if (handled) return;
  }
  if (activeTab === "lab" && activeLabSession) {
    const labEl = document.getElementById("view-lab");
    const handled = handleLabChange(e.target, labEl, activeLabSession, state);
    if (handled) return;
  }
  if (e.target.id === "plan-start-date" && e.target.value) {
    const next = JSON.parse(JSON.stringify(state));
    next.settings.startDate = e.target.value;
    commitState(next);
  } else if (e.target.id === "plan-exam-date" && e.target.value) {
    const next = JSON.parse(JSON.stringify(state));
    next.settings.targetExamDate = e.target.value;
    commitState(next);
  } else if (e.target.id === "import-json-input" && e.target.files?.[0]) {
    importStateFile(e.target.files[0])
      .then((imported) => {
        closeModal();
        commitState(imported, { immediate: true });
        showToast("Backup restored successfully!");
      })
      .catch((err) => showToast(err.message));
  }
}

async function init() {
  onSyncStatusChange((status) => {
    const badge = document.getElementById("sync-badge");
    if (!badge) return;
    badge.className = "sync-dot-label" + (status === "synced" ? " synced" : "");
    badge.textContent = status === "synced" ? "● Wi-Fi Synced" : status === "syncing" ? "Saving..." : "● Local Save";
  });

  state = await loadState();
  document.addEventListener("click", handleActionClick);
  document.addEventListener("change", handleInputChange);
  renderApp();
}

if (typeof window !== "undefined" && typeof document !== "undefined" && !globalThis.__RCM_SKIP_AUTO_INIT__) {
  init();
}

export { switchTab, startWeekLesson, renderApp };
export function __setAppStateForTest(mockState) {
  state = mockState;
}
