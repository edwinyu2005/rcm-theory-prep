import { PHASES, BADGE_DEFS, createDefaultState, getNextMondayISO } from "./planData.js";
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
} from "./planner.js";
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

let state = null;
let activeTab = "today";
let planTrackView = "theory"; // "theory" | "sr"
let planFilter = "all"; // "all" | "remaining" | "overdue" | "done"
const expandedWeeks = new Set();
const openTrickIds = new Set();

// Focus Timer state
let timerSecondsLeft = 600;
let timerInitialSeconds = 600;
let timerIntervalId = null;

// Active Quiz Runner state
let quizSession = null;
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
  const label = map[day] || "Theory or Sight-Reading";
  const isSrDay = day === "Tue" || day === "Thu";
  return { day, label, isSrDay };
}

// ---------- TOPBAR & TAB SWITCHING ----------
function updateTopbar() {
  const subtitle = document.getElementById("topbar-subtitle");
  const xpChip = document.getElementById("topbar-xp");
  const muteBtn = document.getElementById("mute-btn");
  const levelInfo = getPlayerLevel(state.gamification.xp || 0);

  if (subtitle) {
    subtitle.textContent = `${state.settings.studentName} · Level 6 Theory`;
  }
  if (xpChip) {
    xpChip.textContent = `${levelInfo.current.badge} ${state.gamification.xp || 0} XP`;
  }
  if (muteBtn) {
    muteBtn.textContent = state.settings.muted ? "🔇" : "🔊";
  }
}

function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === `view-${tabName}`);
  });
  renderApp();
}

// ---------- RENDER TASK ROW ----------
function renderTaskRow(task, { showWeekControls = false, weekIndex = 0 } = {}) {
  const complete = task.status === "done";
  const skipped = task.status === "skipped";
  const isTrickOpen = openTrickIds.has(task.id);
  const checkSymbol = complete ? "✓" : skipped ? "↷" : "";

  const moveButtons = showWeekControls
    ? `
      <button type="button" class="btn btn-sm" data-action="move-up" data-task="${task.id}" ${weekIndex <= 0 ? "disabled" : ""} title="Move to previous week">↑ Wk</button>
      <button type="button" class="btn btn-sm" data-action="move-down" data-task="${task.id}" ${weekIndex >= state.weeks.length - 1 ? "disabled" : ""} title="Move to next week">↓ Wk</button>
      <button type="button" class="btn btn-sm" data-action="edit-task" data-task="${task.id}">Edit</button>
      <button type="button" class="btn btn-sm btn-danger" data-action="delete-task" data-task="${task.id}">Del</button>
    `
    : "";

  return `
    <div class="task-row ${complete ? "is-complete" : ""} ${skipped ? "is-skipped" : ""}">
      <button type="button" class="check-btn" data-action="toggle-task" data-task="${task.id}" aria-label="Toggle task complete">
        ${checkSymbol}
      </button>
      <div class="task-body">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="resource-pointer">📍 ${escapeHtml(task.resourcePointer)}</div>
        <div class="task-actions">
          ${
            task.trickHint
              ? `<button type="button" class="btn btn-sm btn-amber" data-action="toggle-trick" data-task="${task.id}">${isTrickOpen ? "Hide Trick" : "💡 Trick"}</button>`
              : ""
          }
          ${
            task.skippable && task.status === "todo"
              ? `<button type="button" class="btn btn-sm" data-action="skip-task" data-task="${task.id}">Skip (Mastered)</button>`
              : ""
          }
          ${
            task.quizTopicId
              ? `<button type="button" class="btn btn-sm btn-primary" data-action="launch-quiz" data-quiz="${escapeHtml(task.quizTopicId)}">Play Quiz →</button>`
              : ""
          }
          ${moveButtons}
        </div>
        ${
          isTrickOpen && task.trickHint
            ? `<div class="trick-box">💡 <strong>Shortcut:</strong> ${escapeHtml(task.trickHint)}</div>`
            : ""
        }
      </div>
    </div>
  `;
}

// ---------- VIEW 1: TODAY ----------
function renderTodayView() {
  const el = document.getElementById("view-today");
  const today = todayISO();
  const pace = computePaceStatus(state, today);
  const levelInfo = getPlayerLevel(state.gamification.xp || 0);
  const currentWeek = state.weeks[pace.currentWeekIndex];
  const weekRange = getWeekDateRange(state.settings.startDate, pace.currentWeekIndex);
  const weekTasks = currentWeek
    ? state.tasks.filter((t) => t.weekId === currentWeek.id && t.track === "theory")
    : [];
  const weekDone = weekTasks.filter(isTheoryTaskComplete).length;
  const allWeekDone = weekTasks.length > 0 && weekDone === weekTasks.length;

  const pacePillClass = `pill-${pace.status}`;
  const paceText =
    pace.status === "ahead"
      ? `🚀 Ahead by ${Math.abs(pace.deltaWeeks)} wk`
      : pace.status === "behind"
      ? `🐢 Behind by ${Math.abs(pace.deltaWeeks)} wk`
      : "✅ On Track";

  const weekdayInfo = getWeekdayFocus();
  const nextSr = state.srTrack.find((s) => s.status !== "done");
  const vaultCount = (state.gamification.mistakeVault || []).length;

  const mins = String(Math.floor(timerSecondsLeft / 60)).padStart(2, "0");
  const secs = String(timerSecondsLeft % 60).padStart(2, "0");

  el.innerHTML = `
    <div class="card hero-banner">
      <div class="hero-top">
        <div>
          <div class="hero-kicker">Level 6 Theory · 6-Month Project</div>
          <div class="hero-heading">${escapeHtml(state.settings.studentName)}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:4px;">
            <span class="pill ${pacePillClass}">${paceText}</span>
            ${
              pace.status === "behind" || pace.overdueCount > 0
                ? `<button type="button" class="btn btn-sm btn-amber" id="today-rebalance-btn">⚡ Auto-Rebalance (${pace.overdueCount} overdue)</button>`
                : ""
            }
          </div>
        </div>
        <div style="text-align:right;">
          <div class="hero-kicker">${levelInfo.current.badge} ${escapeHtml(levelInfo.current.title)}</div>
          <div style="font-size:0.84rem; opacity:0.92;">${state.gamification.xp || 0} XP${levelInfo.next ? ` · Next at ${levelInfo.next.minXp}` : " · Max Level!"}</div>
          <div class="xp-bar-track" style="width:165px;">
            <div class="xp-bar-fill" style="width:${levelInfo.progressPct}%"></div>
          </div>
        </div>
      </div>

      <div class="hero-stats">
        <div class="hero-stat-box">
          <div class="hero-stat-val">${pace.daysToExam >= 0 ? `${pace.daysToExam} days` : "Exam Week!"}</div>
          <div class="hero-stat-lbl">To L6 Exam (${state.settings.targetExamDate})</div>
        </div>
        <div class="hero-stat-box">
          <div class="hero-stat-val">${pace.completedTasks} / ${pace.totalTasks}</div>
          <div class="hero-stat-lbl">Theory Tasks (${pace.overallPct}%)</div>
        </div>
        <div class="hero-stat-box">
          <div class="hero-stat-val">${pace.srProgress.completed} / ${pace.srProgress.total}</div>
          <div class="hero-stat-lbl">Four Star SR Sets (12-mo)</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">📌 Week ${currentWeek ? currentWeek.weekNumber : 1}: ${escapeHtml(currentWeek ? currentWeek.title : "")}</h2>
          <div class="muted">${weekRange.label} · Finish at your own pace during the week</div>
        </div>
        <span class="pill pill-neutral">${weekDone}/${weekTasks.length} Done</span>
      </div>

      ${
        allWeekDone
          ? `<div class="celebrate-banner">🎉 Week ${currentWeek.weekNumber} Mission Complete! Enjoy free days or jump ahead in Project Plan.</div>`
          : ""
      }

      ${
        currentWeek?.focusTip
          ? `<div class="trick-box" style="margin-bottom:12px;">🎯 <strong>Week Tip:</strong> ${escapeHtml(currentWeek.focusTip)}</div>`
          : ""
      }

      <div class="task-list">
        ${
          weekTasks.length > 0
            ? weekTasks.map((t) => renderTaskRow(t)).join("")
            : `<div class="muted">This is a Break / Catch-Up week — rest up or check Project Plan to pull a task early!</div>`
        }
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📅 ${weekdayInfo.day}'s 10-Min Focus</h3>
          <span class="pill pill-neutral">${escapeHtml(weekdayInfo.label)}</span>
        </div>
        ${
          nextSr
            ? `
              <div class="task-row ${nextSr.status === "done" ? "is-complete" : ""}">
                <button type="button" class="check-btn" data-action="toggle-sr" data-sr="${nextSr.id}" aria-label="Check off Four Star set"></button>
                <div class="task-body">
                  <div class="task-title">Sight-Reading &amp; Playback: ${escapeHtml(nextSr.title)}</div>
                  <div class="resource-pointer">📖 ${escapeHtml(nextSr.resourcePointer)}</div>
                  <div class="muted" style="margin-top:5px;">Focus: ${escapeHtml(nextSr.focus)}</div>
                </div>
              </div>
            `
            : `<div class="celebrate-banner">🌟 All Four Star Sight-Reading checkpoints complete!</div>`
        }
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
          <button type="button" class="btn btn-teal" data-action="launch-quiz" data-quiz="echo_piano:All">🎹 Echo Piano (Playback Game)</button>
          ${
            vaultCount > 0
              ? `<button type="button" class="btn btn-amber" data-action="launch-quiz" data-quiz="mistake_vault">✨ Clear Mistake Vault (${vaultCount})</button>`
              : ""
          }
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">⏱️ 10-Min Focus Timer</h3>
        </div>
        <div class="muted">Short burst = zero burnout. Stop when the bell rings!</div>
        <div class="timer-display" id="focus-timer-display">${mins}:${secs}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" data-timer-set="300">5m</button>
          <button type="button" class="btn btn-sm" data-timer-set="600">10m</button>
          <button type="button" class="btn btn-sm" data-timer-set="900">15m</button>
          <button type="button" class="btn btn-sm btn-primary" id="timer-toggle-btn">${timerIntervalId ? "Pause" : "Start"}</button>
          <button type="button" class="btn btn-sm" id="timer-reset-btn">Reset</button>
        </div>
      </div>
    </div>
  `;
}

// ---------- VIEW 2: PROJECT PLAN ----------
function renderPlanView() {
  const el = document.getElementById("view-plan");
  const today = todayISO();
  const pace = computePaceStatus(state, today);

  if (expandedWeeks.size === 0 && state.weeks[pace.currentWeekIndex]) {
    expandedWeeks.add(state.weeks[pace.currentWeekIndex].id);
  }

  const timelineHtml = `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">🗺️ 6-Month Theory Roadmap</h2>
          <div class="muted">Currently in Week ${pace.currentWeekIndex + 1} of ${state.weeks.length} · Velocity: ${pace.currentVelocity} tasks/wk (need ${pace.tasksPerWeekNeeded}/wk)</div>
        </div>
        <span class="pill pill-${pace.status}">${pace.overallPct}% Done</span>
      </div>
      <div class="timeline-bar">
        ${pace.phaseProgress
          .map((p, idx) => {
            const currentPhaseId = state.weeks[pace.currentWeekIndex]?.phaseId;
            return `
              <div class="timeline-seg ${currentPhaseId === p.id ? "is-current" : ""}">
                <div class="timeline-seg-title">${escapeHtml(p.shortName)}</div>
                <div class="muted" style="font-size:0.74rem;">${p.completed}/${p.total} (${p.pct}%)</div>
                <div class="timeline-seg-bar">
                  <div class="timeline-seg-fill" style="width:${p.pct}%; background:${p.color};"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;

  const controlsHtml = `
    <div class="card no-print">
      <div class="card-header">
        <h3 class="card-title">🛠️ Adjust Schedule &amp; Track</h3>
        <div class="filter-row">
          <button type="button" class="seg-btn ${planTrackView === "theory" ? "active" : ""}" data-track-view="theory">6-Mo Theory Plan (${state.weeks.length} Wks)</button>
          <button type="button" class="seg-btn ${planTrackView === "sr" ? "active" : ""}" data-track-view="sr">12-Mo Sight-Reading Track</button>
        </div>
      </div>

      ${
        planTrackView === "theory"
          ? `
            <div class="toolbar">
              <label class="field">
                Start Date
                <input type="date" class="input" id="plan-start-date" value="${state.settings.startDate}"/>
              </label>
              <label class="field">
                Target Exam Date
                <input type="date" class="input" id="plan-exam-date" value="${state.settings.targetExamDate}"/>
              </label>
              <button type="button" class="btn btn-sm" id="shift-minus-btn">⏪ Shift -1 Wk</button>
              <button type="button" class="btn btn-sm" id="shift-plus-btn">⏩ Shift +1 Wk</button>
              <button type="button" class="btn btn-sm btn-primary" id="rebalance-btn">⚡ Auto-Rebalance</button>
              <button type="button" class="btn btn-sm btn-amber" id="add-break-btn">🏖️ + Break Week</button>
              <button type="button" class="btn btn-sm btn-teal" id="add-task-btn">+ Add Task</button>
            </div>
            <div class="filter-row" style="margin-top:12px;">
              ${["all", "remaining", "overdue", "done"]
                .map(
                  (f) => `<button type="button" class="seg-btn ${planFilter === f ? "active" : ""}" data-plan-filter="${f}">${
                    f === "all" ? "All Weeks" : f === "remaining" ? "Remaining" : f === "overdue" ? `Overdue (${pace.overdueCount})` : "Completed / Skipped"
                  }</button>`
                )
                .join("")}
            </div>
          `
          : `<div class="muted">Four Star Sight-Reading &amp; Playback runs on a relaxed 12-month timeline (Tue/Thu, 10 min/day) and stays separate from your 6-month Theory deadline.</div>`
      }
    </div>
  `;

  if (planTrackView === "sr") {
    const srCards = state.srTrack
      .map(
        (item) => `
          <div class="task-row ${item.status === "done" ? "is-complete" : ""}">
            <button type="button" class="check-btn" data-action="toggle-sr" data-sr="${item.id}" aria-label="Toggle sight-reading milestone">
              ${item.status === "done" ? "✓" : ""}
            </button>
            <div class="task-body">
              <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <span class="task-title">${escapeHtml(item.title)}</span>
                <span class="pill pill-neutral">${escapeHtml(item.period)}</span>
              </div>
              <div class="resource-pointer">📖 ${escapeHtml(item.resourcePointer)}</div>
              <div class="muted" style="margin-top:4px;">${escapeHtml(item.focus)}</div>
            </div>
          </div>
        `
      )
      .join("");

    el.innerHTML = `${timelineHtml}${controlsHtml}<div class="card"><div class="task-list">${srCards}</div></div>`;
    return;
  }

  const overdueSet = new Set(pace.overdueTaskIds);
  const weekCardsHtml = state.weeks
    .map((week, idx) => {
      const range = getWeekDateRange(state.settings.startDate, idx);
      const rawTasks = state.tasks.filter((t) => t.weekId === week.id && t.track === "theory");

      const filteredTasks = rawTasks.filter((t) => {
        if (planFilter === "remaining") return !isTheoryTaskComplete(t);
        if (planFilter === "overdue") return overdueSet.has(t.id);
        if (planFilter === "done") return isTheoryTaskComplete(t);
        return true;
      });

      if (planFilter !== "all" && filteredTasks.length === 0) {
        return "";
      }

      const doneCount = rawTasks.filter(isTheoryTaskComplete).length;
      const hasOverdue = rawTasks.some((t) => overdueSet.has(t.id));
      const isCurrent = idx === pace.currentWeekIndex;
      const isExpanded = expandedWeeks.has(week.id) || planFilter !== "all";

      let statusPill = `<span class="pill pill-neutral">${doneCount}/${rawTasks.length}</span>`;
      if (week.isBreakWeek) {
        statusPill = `<span class="pill pill-behind">🏖️ Break Week</span>`;
      } else if (rawTasks.length > 0 && doneCount === rawTasks.length) {
        statusPill = `<span class="pill pill-ahead">✓ Completed</span>`;
      } else if (hasOverdue) {
        statusPill = `<span class="pill pill-overdue">Overdue</span>`;
      } else if (isCurrent) {
        statusPill = `<span class="pill pill-on_track">Current Week</span>`;
      }

      return `
        <div class="week-card ${isCurrent ? "is-current" : ""} ${week.isBreakWeek ? "is-break" : ""}">
          <button type="button" class="week-header" data-action="toggle-week" data-week="${week.id}">
            <div>
              <div style="font-weight:800; font-size:0.96rem;">Week ${week.weekNumber}: ${escapeHtml(week.title)}</div>
              <div class="muted">${range.label}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${statusPill}
              <span class="no-print">${isExpanded ? "▾" : "▸"}</span>
            </div>
          </button>
          ${
            isExpanded
              ? `
                <div class="week-body">
                  ${week.focusTip ? `<div class="trick-box" style="margin:10px 0;">🎯 ${escapeHtml(week.focusTip)}</div>` : ""}
                  <div class="task-list" style="margin-top:8px;">
                    ${
                      filteredTasks.length > 0
                        ? filteredTasks.map((t) => renderTaskRow(t, { showWeekControls: true, weekIndex: idx })).join("")
                        : `<div class="muted">No tasks scheduled in this break week.</div>`
                    }
                  </div>
                  ${
                    week.isBreakWeek && rawTasks.length === 0
                      ? `<div style="margin-top:10px;"><button type="button" class="btn btn-sm btn-danger" data-action="remove-break" data-week="${week.id}">Remove Empty Break Week</button></div>`
                      : ""
                  }
                </div>
              `
              : ""
          }
        </div>
      `;
    })
    .filter(Boolean)
    .join("");

  el.innerHTML = `
    ${timelineHtml}
    ${controlsHtml}
    ${weekCardsHtml || `<div class="card muted">No weeks match the current filter.</div>`}
  `;
}

// ---------- VIEW 3: QUIZ ARCADE ----------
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
    // Play tonic chord briefly, then melody after 0.9s
    playChord(act.tonicChord, "blocked");
    setTimeout(() => playMelody(act.notes, 96), 950);
  }
}

function renderArcadeView() {
  const el = document.getElementById("view-arcade");

  if (!quizSession) {
    const vaultCount = (state.gamification.mistakeVault || []).length;
    el.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🎮 Quiz Arcade</h2>
            <div class="muted">5–10 minute game bursts — build speed &amp; clear mistakes!</div>
          </div>
          <div class="filter-row">
            ${["All", "L3-L5", "L6"]
              .map(
                (lvl) =>
                  `<button type="button" class="seg-btn ${selectedLevelMode === lvl ? "active" : ""}" data-quiz-level="${lvl}">${lvl === "All" ? "All Levels" : lvl}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="task-row" style="background:var(--amber-soft); border-color:#fde68a; margin-bottom:14px; align-items:center;">
          <div style="font-size:1.6rem;">✨</div>
          <div class="task-body">
            <div class="task-title">Mistake Vault (${vaultCount} to clear)</div>
            <div class="muted">Any missed quiz questions collect here. Clear them to zero for bonus XP!</div>
          </div>
          <button type="button" class="btn btn-amber" id="start-vault-btn" ${vaultCount === 0 ? "disabled" : ""}>
            ${vaultCount === 0 ? "Vault Empty ✓" : "Clear Vault →"}
          </button>
        </div>

        <div class="arcade-grid">
          ${QUIZ_GAMES.map((g) => {
            const stat = state.gamification.quizStats?.[g.id];
            return `
              <div class="game-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span class="game-icon">${g.icon}</span>
                  ${stat ? `<span class="pill pill-neutral">Best: ${stat.bestPct}%</span>` : ""}
                </div>
                <div style="font-weight:800; font-size:1rem;">${escapeHtml(g.title)}</div>
                <div class="muted">${escapeHtml(g.desc)}</div>
                <div class="trick-box" style="margin-top:auto;">💡 ${escapeHtml(g.trick)}</div>
                <button type="button" class="btn btn-primary" data-start-game="${g.id}">Play 8-Question Sprint</button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
    return;
  }

  // Session Finished Summary
  if (quizSession.finished) {
    const pct = Math.round((quizSession.correct / quizSession.questions.length) * 100);
    el.innerHTML = `
      <div class="card" style="text-align:center; padding:28px 18px;">
        <div style="font-size:3rem;">${pct >= 80 ? "🏆" : "🌟"}</div>
        <h2 style="margin:8px 0;">${escapeHtml(quizSession.title)} Complete!</h2>
        <div style="font-size:1.4rem; font-weight:800; color:var(--primary);">${quizSession.correct} / ${quizSession.questions.length} (${pct}%)</div>
        <div class="muted" style="margin:6px 0 16px;">+${quizSession.bonusXp} XP earned · Best streak: ${quizSession.bestCombo} 🔥</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="quiz-replay-btn">Play Again</button>
          <button type="button" class="btn" id="quiz-exit-btn">Back to Arcade</button>
        </div>
      </div>
    `;
    return;
  }

  // Active Question
  const q = quizSession.questions[quizSession.index];
  const progressPct = Math.round(((quizSession.index + (quizSession.answered ? 1 : 0)) / quizSession.questions.length) * 100);
  const isEcho = q.gameId === "echo_piano";

  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <div style="font-weight:800;">${escapeHtml(quizSession.title)} · Q${quizSession.index + 1}/${quizSession.questions.length}</div>
          <div class="muted">Combo: ${quizSession.combo} 🔥 · Score: ${quizSession.correct}</div>
        </div>
        <button type="button" class="btn btn-sm" id="quiz-exit-btn">Exit</button>
      </div>
      <div class="progress-bar" style="margin-bottom:14px;">
        <div class="progress-fill" style="width:${progressPct}%; background:var(--primary);"></div>
      </div>

      <div class="quiz-stage">
        <div style="font-weight:800; font-size:1.06rem; text-align:center;">${escapeHtml(q.prompt)}</div>
        ${q.visualHtml || ""}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          ${
            q.audioAction
              ? `<button type="button" class="btn btn-teal" id="quiz-play-audio-btn">🔊 Play Sound</button>`
              : ""
          }
          <button type="button" class="btn btn-amber" id="quiz-toggle-hint-btn">${quizSession.showHint ? "Hide Trick" : "💡 Show Trick"}</button>
        </div>
        ${
          quizSession.showHint && q.hint
            ? `<div class="trick-box">💡 ${escapeHtml(q.hint)}</div>`
            : ""
        }
      </div>

      ${
        isEcho
          ? `
            <div style="text-align:center; margin:6px 0;">
              <div class="muted">Your notes (${quizSession.echoInput.length}/${q.echoConfig.expectedMidis.length}): <strong>${quizSession.echoInputNames.join(" – ") || "Tap keys below (or play on your real piano!)"}</strong></div>
              <div id="echo-piano-mount"></div>
              ${
                !quizSession.answered
                  ? `
                    <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:8px;">
                      <button type="button" class="btn btn-sm" id="echo-clear-btn">Clear Input</button>
                      <button type="button" class="btn btn-sm btn-primary" id="echo-reveal-btn">Played on Real Piano → Reveal Answer</button>
                    </div>
                  `
                  : ""
              }
            </div>
          `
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

      ${
        quizSession.answered
          ? `
            <div class="trick-box" style="margin-top:14px; background:${quizSession.lastCorrect ? "var(--green-soft)" : "var(--red-soft)"}; border-color:${quizSession.lastCorrect ? "#a7f3d0" : "#fecaca"}; color:${quizSession.lastCorrect ? "#065f46" : "#991b1b"};">
              <strong>${quizSession.lastCorrect ? "✅ Nice!" : "❌ Not quite:"}</strong> ${escapeHtml(q.explanation)}
            </div>
            <div style="margin-top:12px; text-align:right;">
              <button type="button" class="btn btn-primary" id="quiz-next-btn">${quizSession.index + 1 >= quizSession.questions.length ? "See Results →" : "Next Question →"}</button>
            </div>
          `
          : ""
      }
    </div>
  `;

  if (isEcho) {
    const mount = document.getElementById("echo-piano-mount");
    renderInteractivePiano(mount, {
      startMidi: 60,
      endMidi: 76,
      highlightMidis: [q.echoConfig.startMidi],
      onKeyPress: (midi, keyBtn) => {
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

// ---------- VIEW 4: STATUS & SETTINGS ----------
function renderStatusView() {
  const el = document.getElementById("view-status");
  const pace = computePaceStatus(state, todayISO());
  const earnedSet = new Set(state.gamification.badges || []);

  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">📊 Progress Breakdown</h2>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${pace.phaseProgress
          .map(
            (p) => `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:700; margin-bottom:4px;">
                  <span>${escapeHtml(p.name)}</span>
                  <span>${p.completed}/${p.total} (${p.pct}%)</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${p.pct}%; background:${p.color};"></div>
                </div>
              </div>
            `
          )
          .join("")}
        <div style="margin-top:6px; padding-top:10px; border-top:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:700; margin-bottom:4px;">
            <span>🎹 Four Star Sight-Reading &amp; Playback (12-Month Track)</span>
            <span>${pace.srProgress.completed}/${pace.srProgress.total} (${pace.srProgress.pct}%)</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pace.srProgress.pct}%; background:var(--teal);"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🎮 Quiz Accuracy by Topic</h3>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${QUIZ_GAMES.map((g) => {
          const st = state.gamification.quizStats?.[g.id];
          const avg = st && st.total ? Math.round((st.correct / st.total) * 100) : 0;
          return `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:700; margin-bottom:4px;">
                <span>${g.icon} ${escapeHtml(g.title)}</span>
                <span>${st ? `${avg}% avg · Best ${st.bestPct}% (${st.attempts} plays)` : "Not played yet"}</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${avg}%; background:${g.color};"></div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🏆 Trophy Badges (${earnedSet.size}/${BADGE_DEFS.length})</h3>
      </div>
      <div class="badges-grid">
        ${BADGE_DEFS.map((b) => {
          const ok = earnedSet.has(b.id);
          return `
            <div class="badge-card ${ok ? "unlocked" : "locked"}">
              <div style="font-size:1.9rem;">${b.icon}</div>
              <div style="font-weight:800; font-size:0.9rem; margin-top:4px;">${escapeHtml(b.name)}</div>
              <div class="muted" style="font-size:0.76rem;">${escapeHtml(b.desc)}</div>
            </div>
          `;
        }).join("")}
      </div>
    </div>

    <div class="card no-print">
      <div class="card-header">
        <h3 class="card-title">⚙️ Settings &amp; Sync</h3>
      </div>
      <div class="toolbar">
        <label class="field" style="flex:1; min-width:200px;">
          Student / Quest Name
          <input type="text" class="input" id="setting-name-input" value="${escapeHtml(state.settings.studentName)}"/>
        </label>
        <button type="button" class="btn btn-primary" id="save-name-btn">Save Name</button>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
        <button type="button" class="btn" id="print-plan-btn">🖨️ Print Weekly Checklist</button>
        <button type="button" class="btn" id="export-json-btn">⬇️ Export JSON Backup</button>
        <label class="btn" style="cursor:pointer;">
          ⬆️ Import JSON Backup
          <input type="file" id="import-json-input" accept=".json,application/json" style="display:none;"/>
        </label>
        <button type="button" class="btn btn-danger" id="reset-plan-btn">↺ Reset Plan</button>
      </div>

      <div class="trick-box" style="margin-top:14px;">
        📱 <strong>iPad "Add to Home Screen":</strong> Open this app URL in iPad Safari → tap the <strong>Share</strong> icon → choose <strong>Add to Home Screen</strong>. While running on your home Wi-Fi, Mac &amp; iPad sync automatically!
      </div>
    </div>
  `;
}

// ---------- MODALS ----------
function openModal(html) {
  const backdrop = document.getElementById("modal-backdrop");
  const card = document.getElementById("modal-card");
  card.innerHTML = html;
  backdrop.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-backdrop").classList.add("hidden");
}

function openTaskModal(existingTask = null) {
  const defaultWeekId = state.weeks[getCurrentWeekIndex(state, todayISO())]?.id || state.weeks[0]?.id;
  const weekOptions = state.weeks
    .map(
      (w) =>
        `<option value="${w.id}" ${(existingTask ? existingTask.weekId : defaultWeekId) === w.id ? "selected" : ""}>Week ${w.weekNumber}: ${escapeHtml(w.title)}</option>`
    )
    .join("");

  openModal(`
    <h3 style="margin:0;">${existingTask ? "Edit Task" : "Add Custom Theory Task"}</h3>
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
    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
      <button type="button" class="btn" id="modal-cancel-btn">Cancel</button>
      <button type="button" class="btn btn-primary" id="modal-save-task-btn" data-edit-id="${existingTask?.id || ""}">Save</button>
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
    <h3 style="margin:0;">🏖️ Insert Break / Catch-Up Week</h3>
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
      <button type="button" class="btn" id="modal-cancel-btn">Cancel</button>
      <button type="button" class="btn btn-primary" id="modal-save-break-btn">Insert Week</button>
    </div>
  `);
}

// ---------- FOCUS TIMER ----------
function updateTimerDisplay() {
  const disp = document.getElementById("focus-timer-display");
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
    renderTodayView();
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
      showToast("⏰ 10-minute focus session complete!");
      renderTodayView();
    }
  }, 1000);
  renderTodayView();
}

// ---------- MAIN RENDER & EVENT DELEGATION ----------
function renderApp() {
  if (!state) return;
  setMuted(Boolean(state.settings.muted));
  updateTopbar();
  if (activeTab === "today") renderTodayView();
  else if (activeTab === "plan") renderPlanView();
  else if (activeTab === "arcade") renderArcadeView();
  else if (activeTab === "status") renderStatusView();
}

function handleActionClick(e) {
  const tabBtn = e.target.closest(".tab-btn");
  if (tabBtn) {
    switchTab(tabBtn.dataset.tab);
    return;
  }

  if (e.target.id === "mute-btn") {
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
    renderTodayView();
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
    renderTodayView();
    return;
  }

  // Plan Toolbar buttons
  if (e.target.id === "shift-minus-btn") {
    commitState(shiftScheduleDays(state, -7));
    showToast("⏪ Shifted schedule 1 week earlier.");
    return;
  }
  if (e.target.id === "shift-plus-btn") {
    commitState(shiftScheduleDays(state, 7));
    showToast("⏩ Shifted schedule 1 week later.");
    return;
  }
  if (e.target.id === "rebalance-btn" || e.target.id === "today-rebalance-btn") {
    const res = rebalancePlanToTargetDate(state, todayISO());
    commitState(res.state);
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
  if (e.target.id === "add-task-btn") {
    openTaskModal();
    return;
  }

  const trackViewBtn = e.target.closest("[data-track-view]");
  if (trackViewBtn) {
    planTrackView = trackViewBtn.dataset.trackView;
    renderPlanView();
    return;
  }

  const filterBtn = e.target.closest("[data-plan-filter]");
  if (filterBtn) {
    planFilter = filterBtn.dataset.planFilter;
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

  // Status & Settings actions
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
    switchTab("plan");
    setTimeout(() => window.print(), 100);
    return;
  }
  if (e.target.id === "export-json-btn") {
    exportStateJSON(state);
    return;
  }
  if (e.target.id === "reset-plan-btn") {
    if (window.confirm("Reset all checkboxes, XP, and custom dates back to a fresh 24-week plan?")) {
      const fresh = createDefaultState(getNextMondayISO());
      quizSession = null;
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
  } else if (action === "toggle-week" && weekId) {
    if (expandedWeeks.has(weekId)) expandedWeeks.delete(weekId);
    else expandedWeeks.add(weekId);
    renderPlanView();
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
    commitState(removeBreakWeek(state, weekId));
  }
}

function handleInputChange(e) {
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
    badge.className = "sync-badge" + (status === "synced" ? " synced" : "");
    badge.textContent = status === "synced" ? "Synced" : status === "syncing" ? "Saving..." : "Local";
  });

  state = await loadState();
  document.addEventListener("click", handleActionClick);
  document.addEventListener("change", handleInputChange);
  renderApp();
}

init();
