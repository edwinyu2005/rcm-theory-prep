import { PHASES, BADGE_DEFS, PLAYER_LEVELS, addDaysISO } from "./planData.js";

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function diffDaysISO(fromISO, toISO) {
  const [y1, m1, d1] = fromISO.split("-").map(Number);
  const [y2, m2, d2] = toISO.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

export function formatShortDate(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function getWeekDateRange(startDateISO, weekIndex) {
  const start = addDaysISO(startDateISO, weekIndex * 7);
  const end = addDaysISO(start, 6);
  return {
    start,
    end,
    label: `${formatShortDate(start)} – ${formatShortDate(end)}`,
  };
}

export function getCurrentWeekIndex(state, todayISO = new Date().toISOString().slice(0, 10)) {
  const totalWeeks = state.weeks.length;
  if (totalWeeks === 0) return 0;
  const elapsedDays = diffDaysISO(state.settings.startDate, todayISO);
  if (elapsedDays < 0) return 0;
  const rawIdx = Math.floor(elapsedDays / 7);
  return Math.max(0, Math.min(totalWeeks - 1, rawIdx));
}

export function isTheoryTaskComplete(task) {
  return task.status === "done" || task.status === "skipped";
}

export function getPlayerLevel(xp) {
  let current = PLAYER_LEVELS[0];
  let next = PLAYER_LEVELS[1] || null;
  for (let i = 0; i < PLAYER_LEVELS.length; i++) {
    if (xp >= PLAYER_LEVELS[i].minXp) {
      current = PLAYER_LEVELS[i];
      next = PLAYER_LEVELS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

export function computePaceStatus(state, todayISO = new Date().toISOString().slice(0, 10)) {
  const theoryTasks = state.tasks.filter((t) => t.track === "theory");
  const totalTasks = theoryTasks.length;
  const completedTasks = theoryTasks.filter(isTheoryTaskComplete).length;
  const remainingTasks = totalTasks - completedTasks;

  const daysSinceStart = diffDaysISO(state.settings.startDate, todayISO);
  const daysToExam = diffDaysISO(todayISO, state.settings.targetExamDate);
  const currentWeekIndex = getCurrentWeekIndex(state, todayISO);

  // Tasks expected to be completed through the current week (or before start = 0)
  let expectedTasks = 0;
  if (daysSinceStart >= 0) {
    const activeWeekIds = new Set(
      state.weeks.slice(0, currentWeekIndex + 1).map((w) => w.id)
    );
    expectedTasks = theoryTasks.filter((t) => activeWeekIds.has(t.weekId)).length;
  }

  const avgTasksPerWeek = Math.max(1, totalTasks / Math.max(1, state.weeks.length));
  const deltaTasks = completedTasks - expectedTasks;
  const deltaWeeks = Number((deltaTasks / avgTasksPerWeek).toFixed(1));

  let status = "on_track";
  if (daysSinceStart < 0 && completedTasks === 0) {
    status = "on_track";
  } else if (deltaWeeks >= 0.4) {
    status = "ahead";
  } else if (deltaWeeks <= -0.4) {
    status = "behind";
  }

  const weeksRemaining = Math.max(1, Math.ceil(Math.max(1, daysToExam) / 7));
  const tasksPerWeekNeeded = Number((remainingTasks / weeksRemaining).toFixed(1));
  const elapsedWeeks = Math.max(1, (daysSinceStart + 1) / 7);
  const currentVelocity = Number((completedTasks / elapsedWeeks).toFixed(1));

  const overdueTaskIds = [];
  if (daysSinceStart >= 7) {
    const pastWeekIds = new Set(state.weeks.slice(0, currentWeekIndex).map((w) => w.id));
    for (const t of theoryTasks) {
      if (pastWeekIds.has(t.weekId) && !isTheoryTaskComplete(t)) {
        overdueTaskIds.push(t.id);
      }
    }
  }

  const phaseProgress = PHASES.map((phase) => {
    const phaseWeekIds = new Set(
      state.weeks.filter((w) => w.phaseId === phase.id).map((w) => w.id)
    );
    const pTasks = theoryTasks.filter((t) => phaseWeekIds.has(t.weekId));
    const pDone = pTasks.filter(isTheoryTaskComplete).length;
    return {
      ...phase,
      total: pTasks.length,
      completed: pDone,
      pct: pTasks.length ? Math.round((pDone / pTasks.length) * 100) : 0,
    };
  });

  const srTotal = state.srTrack.length;
  const srDone = state.srTrack.filter((s) => s.status === "done").length;

  return {
    totalTasks,
    completedTasks,
    remainingTasks,
    expectedTasks,
    deltaTasks,
    deltaWeeks,
    status,
    daysSinceStart,
    daysToExam,
    currentWeekIndex,
    weeksRemaining,
    tasksPerWeekNeeded,
    currentVelocity,
    overdueCount: overdueTaskIds.length,
    overdueTaskIds,
    overallPct: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
    phaseProgress,
    srProgress: {
      total: srTotal,
      completed: srDone,
      pct: srTotal ? Math.round((srDone / srTotal) * 100) : 0,
    },
  };
}

export function evaluateBadges(state) {
  const next = cloneState(state);
  const earned = new Set(next.gamification.badges || []);
  const theoryTasks = next.tasks.filter((t) => t.track === "theory");
  const doneCount = theoryTasks.filter(isTheoryTaskComplete).length;

  if (doneCount >= 1) earned.add("first_mission");

  // Any week fully completed
  for (const w of next.weeks) {
    if (w.isBreakWeek) continue;
    const wTasks = theoryTasks.filter((t) => t.weekId === w.id);
    if (wTasks.length > 0 && wTasks.every(isTheoryTaskComplete)) {
      earned.add("week_champion");
      break;
    }
  }

  // Month 1-2 foundation clear (p1 & p2)
  const foundationWeeks = new Set(
    next.weeks.filter((w) => w.phaseId === "p1" || w.phaseId === "p2").map((w) => w.id)
  );
  const foundationTasks = theoryTasks.filter((t) => foundationWeeks.has(t.weekId));
  if (foundationTasks.length > 0 && foundationTasks.every(isTheoryTaskComplete)) {
    earned.add("foundation_clear");
  }

  // Halfway hero
  if (theoryTasks.length > 0 && doneCount / theoryTasks.length >= 0.5) {
    earned.add("halfway_hero");
  }

  // Baroque & Classical listening
  const listeningTasks = theoryTasks.filter((t) => t.category === "listening");
  if (listeningTasks.length >= 2 && listeningTasks.every(isTheoryTaskComplete)) {
    earned.add("baroque_listener");
  }

  // Exam ready (all 3 mock exams in Month 6 p6)
  const p6Weeks = new Set(next.weeks.filter((w) => w.phaseId === "p6").map((w) => w.id));
  const p6Mocks = theoryTasks.filter((t) => p6Weeks.has(t.weekId) && t.category === "mock");
  if (p6Mocks.length >= 3 && p6Mocks.every(isTheoryTaskComplete)) {
    earned.add("exam_ready");
  }

  // Quiz stats badges
  const stats = next.gamification.quizStats || {};
  if ((stats.interval_ninja?.bestPct || 0) >= 80) earned.add("rule_of_9");
  if ((stats.chord_cadence?.bestPct || 0) >= 80) earned.add("cadence_detective");
  if ((next.gamification.vaultClearedCount || 0) >= 3) earned.add("mistake_zero");

  // Sight-reading starter
  const srDone = next.srTrack.filter((s) => s.status === "done").length;
  if (srDone >= 4) earned.add("sightreading_starter");

  if (next.gamification.lessonProgress?.wheel_of_fifths?.completed) {
    earned.add("wheel_wizard");
  }

  const arcadeStats = next.gamification.arcadeStats || {};
  if ((arcadeStats.puzzle_rush?.bestScore || 0) >= 10 || (arcadeStats.note_speed_run?.bestScore || 0) >= 12) {
    earned.add("rush_legend");
  }
  if ((arcadeStats.ear_battle?.bestPct || 0) >= 80 || (arcadeStats.interval_ear_dojo?.bestPct || 0) >= 80) {
    earned.add("golden_ears");
  }
  if ((arcadeStats.rhythm_clapback?.bestPct || 0) >= 80 || (arcadeStats.melody_playback?.bestPct || 0) >= 80) {
    earned.add("rhythm_pro");
  }

  const elo = next.gamification.elo || 800;
  const eloPeak = next.gamification.eloPeak || elo;
  if (Math.max(elo, eloPeak) >= 1000) earned.add("elo_1000");
  if ((next.gamification.dailyStreak || 0) >= 3 || (next.gamification.dailyBestScore || 0) >= 3) {
    earned.add("daily_streak_3");
  }
  const labStats = next.gamification.labStats || {};
  if ((labStats.rhythm_doctor?.bestPct || 0) >= 80) earned.add("rhythm_doctor");
  if ((labStats.scale_stepper?.bestScore || 0) >= 4) earned.add("scale_climber");
  if ((labStats.time_machine?.bestPct || 0) >= 80) earned.add("time_traveler");
  if ((next.gamification.mockExamHistory || []).some((m) => (m.pct || 0) >= 80)) {
    earned.add("mock_honours");
  }

  const newlyUnlocked = BADGE_DEFS.filter(
    (b) => earned.has(b.id) && !(state.gamification.badges || []).includes(b.id)
  );
  next.gamification.badges = Array.from(earned);
  return { state: next, newlyUnlocked };
}

export function setTaskStatus(state, taskId, newStatus) {
  const next = cloneState(state);
  const task = next.tasks.find((t) => t.id === taskId);
  if (!task) return { state: next, newlyUnlocked: [], xpDelta: 0 };

  const wasComplete = isTheoryTaskComplete(task);
  const willComplete = newStatus === "done" || newStatus === "skipped";
  const xpValue = newStatus === "skipped" ? Math.round((task.xp || 25) * 0.5) : task.xp || 25;
  const oldXpValue = task.status === "skipped" ? Math.round((task.xp || 25) * 0.5) : task.status === "done" ? task.xp || 25 : 0;

  task.status = newStatus;
  task.completedAt = willComplete ? new Date().toISOString() : null;

  const xpDelta = xpValue - oldXpValue;
  next.gamification.xp = Math.max(0, (next.gamification.xp || 0) + xpDelta);

  const evaluated = evaluateBadges(next);
  return {
    state: evaluated.state,
    newlyUnlocked: evaluated.newlyUnlocked,
    xpDelta: wasComplete === willComplete ? xpDelta : xpDelta,
  };
}

export function toggleSrItem(state, itemId) {
  const next = cloneState(state);
  const item = next.srTrack.find((s) => s.id === itemId);
  if (!item) return { state: next, newlyUnlocked: [] };

  if (item.status === "done") {
    item.status = "todo";
    item.completedAt = null;
    next.gamification.xp = Math.max(0, (next.gamification.xp || 0) - (item.xp || 30));
  } else {
    item.status = "done";
    item.completedAt = new Date().toISOString();
    next.gamification.xp = (next.gamification.xp || 0) + (item.xp || 30);
  }
  return evaluateBadges(next);
}

export function shiftScheduleDays(state, days) {
  const next = cloneState(state);
  next.settings.startDate = addDaysISO(next.settings.startDate, days);
  next.settings.targetExamDate = addDaysISO(next.settings.targetExamDate, days);
  next.settings.sightReadingTargetDate = addDaysISO(next.settings.sightReadingTargetDate, days);
  return next;
}

export function renumberWeeks(weeks) {
  return weeks.map((w, idx) => ({
    ...w,
    weekNumber: idx + 1,
  }));
}

export function insertBreakWeek(state, atWeekIndex, label = "Break / Catch-Up Week") {
  const next = cloneState(state);
  const safeIndex = Math.max(0, Math.min(next.weeks.length, atWeekIndex));
  const refWeek = next.weeks[Math.min(safeIndex, next.weeks.length - 1)] || { phaseId: "p1" };
  const newId = `w_brk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;

  next.weeks.splice(safeIndex, 0, {
    id: newId,
    weekNumber: safeIndex + 1,
    phaseId: refWeek.phaseId,
    title: label,
    focusTip: "Rest, catch up on unfinished boxes, or play games for fun!",
    isBreakWeek: true,
  });
  next.weeks = renumberWeeks(next.weeks);
  next.settings.targetExamDate = addDaysISO(next.settings.targetExamDate, 7);
  return next;
}

export function removeBreakWeek(state, weekId) {
  const next = cloneState(state);
  const week = next.weeks.find((w) => w.id === weekId);
  if (!week || !week.isBreakWeek) return next;
  const hasTasks = next.tasks.some((t) => t.weekId === weekId);
  if (hasTasks) return next;

  next.weeks = renumberWeeks(next.weeks.filter((w) => w.id !== weekId));
  next.settings.targetExamDate = addDaysISO(next.settings.targetExamDate, -7);
  return next;
}

export function moveTaskToWeek(state, taskId, targetWeekId) {
  const next = cloneState(state);
  const task = next.tasks.find((t) => t.id === taskId);
  const targetWeek = next.weeks.find((w) => w.id === targetWeekId);
  if (!task || !targetWeek) return next;
  task.weekId = targetWeekId;
  return next;
}

export function addCustomTask(state, { weekId, title, resourcePointer, trickHint = "", category = "book", xp = 25 }) {
  const next = cloneState(state);
  const targetWeek = next.weeks.find((w) => w.id === weekId) || next.weeks[0];
  if (!targetWeek) return next;
  const id = `t_custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  next.tasks.push({
    id,
    weekId: targetWeek.id,
    track: "theory",
    category,
    title: title.trim(),
    resourcePointer: resourcePointer.trim() || "Custom Resource",
    trickHint: trickHint.trim(),
    quizTopicId: null,
    skippable: false,
    status: "todo",
    completedAt: null,
    xp: Number(xp) || 25,
    isCustom: true,
  });
  return next;
}

export function updateTask(state, taskId, patch) {
  const next = cloneState(state);
  const task = next.tasks.find((t) => t.id === taskId);
  if (!task) return next;
  if (typeof patch.title === "string") task.title = patch.title;
  if (typeof patch.resourcePointer === "string") task.resourcePointer = patch.resourcePointer;
  if (typeof patch.trickHint === "string") task.trickHint = patch.trickHint;
  if (typeof patch.weekId === "string" && next.weeks.some((w) => w.id === patch.weekId)) {
    task.weekId = patch.weekId;
  }
  return next;
}

export function deleteTask(state, taskId) {
  const next = cloneState(state);
  next.tasks = next.tasks.filter((t) => t.id !== taskId);
  return evaluateBadges(next).state;
}

export function rebalancePlanToTargetDate(state, todayISO = new Date().toISOString().slice(0, 10)) {
  const next = cloneState(state);
  const currentIdx = getCurrentWeekIndex(next, todayISO);
  const daysToExam = diffDaysISO(todayISO, next.settings.targetExamDate);
  const weeksUntilExam = Math.max(1, Math.ceil(Math.max(1, daysToExam) / 7));

  // 1. Collect all incomplete theory tasks in past weeks and pull them into current week
  const currentWeek = next.weeks[currentIdx];
  if (currentWeek) {
    const pastWeekIds = new Set(next.weeks.slice(0, currentIdx).map((w) => w.id));
    for (const t of next.tasks) {
      if (t.track === "theory" && pastWeekIds.has(t.weekId) && !isTheoryTaskComplete(t)) {
        t.weekId = currentWeek.id;
      }
    }
  }

  // 2. Remove future empty break weeks if we need to compress to meet targetExamDate
  const futureWeeks = next.weeks.slice(currentIdx);
  const remainingFutureCount = futureWeeks.length;
  let condensed = false;

  if (remainingFutureCount > weeksUntilExam) {
    // First drop empty break weeks from currentIdx onward
    const keepWeeks = [];
    for (let i = 0; i < next.weeks.length; i++) {
      const w = next.weeks[i];
      if (i >= currentIdx && w.isBreakWeek && !next.tasks.some((t) => t.weekId === w.id)) {
        continue;
      }
      keepWeeks.push(w);
    }
    next.weeks = renumberWeeks(keepWeeks);
  }

  // 3. Collect all incomplete tasks from currentIdx onward and redistribute evenly if still > weeksUntilExam
  const newCurrentIdx = Math.min(currentIdx, Math.max(0, next.weeks.length - 1));
  const activeWeeksAfter = next.weeks.slice(newCurrentIdx);
  let needsLaterExamDate = false;
  let suggestedExamDate = null;

  if (activeWeeksAfter.length > weeksUntilExam) {
    // Compress remaining incomplete tasks evenly across the available `weeksUntilExam` slots
    const keepTargetWeeks = activeWeeksAfter.slice(0, weeksUntilExam);
    const keepTargetIds = new Set(keepTargetWeeks.map((w) => w.id));
    const droppedWeeks = activeWeeksAfter.slice(weeksUntilExam);
    const droppedIds = new Set(droppedWeeks.map((w) => w.id));

    const tasksToSpread = next.tasks.filter(
      (t) => t.track === "theory" && !isTheoryTaskComplete(t) && (keepTargetIds.has(t.weekId) || droppedIds.has(t.weekId))
    );

    if (tasksToSpread.length > 0 && keepTargetWeeks.length > 0) {
      tasksToSpread.forEach((t, idx) => {
        const slot = Math.min(
          keepTargetWeeks.length - 1,
          Math.floor((idx * keepTargetWeeks.length) / tasksToSpread.length)
        );
        t.weekId = keepTargetWeeks[slot].id;
      });
      condensed = true;
    }

    // Remove dropped weeks that now have no completed tasks
    next.weeks = renumberWeeks(
      next.weeks.filter(
        (w) => !droppedIds.has(w.id) || next.tasks.some((t) => t.weekId === w.id)
      )
    );

    const maxTasksInAWeek = Math.max(
      0,
      ...keepTargetWeeks.map(
        (w) => next.tasks.filter((t) => t.weekId === w.id && !isTheoryTaskComplete(t)).length
      )
    );
    if (maxTasksInAWeek > 5) {
      needsLaterExamDate = true;
      const idealWeeks = Math.ceil(tasksToSpread.length / 3);
      suggestedExamDate = addDaysISO(todayISO, idealWeeks * 7);
    }
  }

  return {
    state: next,
    summary: {
      pulledOverdueToWeek: currentWeek ? currentWeek.weekNumber : 1,
      condensed,
      weeksUntilExam,
      needsLaterExamDate,
      suggestedExamDate,
    },
  };
}

export function recordLessonStep(state, weekId, stepIndex) {
  const next = cloneState(state);
  if (!next.gamification.lessonProgress) next.gamification.lessonProgress = {};
  const prev = next.gamification.lessonProgress[weekId] || {
    lastStep: 0,
    maxStep: 0,
    completed: false,
    diagnosticBestPct: 0,
  };
  next.gamification.lessonProgress[weekId] = {
    ...prev,
    lastStep: stepIndex,
    maxStep: Math.max(prev.maxStep || 0, stepIndex),
  };
  return next;
}

export function completeWeekLesson(
  state,
  weekId,
  { diagnosticPct = 0, applyDiagnosticSkip = false } = {}
) {
  let next = cloneState(state);
  if (!next.gamification.lessonProgress) next.gamification.lessonProgress = {};
  const prev = next.gamification.lessonProgress[weekId] || {
    lastStep: 0,
    maxStep: 0,
    completed: false,
    diagnosticBestPct: 0,
  };

  const firstCompletion = !prev.completed;
  next.gamification.lessonProgress[weekId] = {
    ...prev,
    completed: true,
    diagnosticBestPct: Math.max(prev.diagnosticBestPct || 0, Math.round(diagnosticPct)),
    completedAt: prev.completedAt || new Date().toISOString(),
  };

  if (firstCompletion) {
    const bonus = weekId === "wheel_of_fifths" ? 50 : 35;
    next.gamification.xp = (next.gamification.xp || 0) + bonus;
  }

  // Mark built-in lesson/diagnostic tasks in this week as done
  const weekTasks = next.tasks.filter((t) => t.weekId === weekId && t.track === "theory");
  for (const t of weekTasks) {
    const isLessonOrDiag =
      t.category === "app" ||
      (weekId === "w8" && t.category === "mock") ||
      String(t.resourcePointer || "").includes("Guided Lesson");
    if (isLessonOrDiag && t.status === "todo") {
      next = setTaskStatus(next, t.id, "done").state;
    }
  }

  // Apply Diagnostic Skip to skippable book tasks if score >= 80%
  let skippedCount = 0;
  if (applyDiagnosticSkip && diagnosticPct >= 80) {
    for (const t of weekTasks) {
      if (t.skippable && t.status === "todo") {
        next = setTaskStatus(next, t.id, "skipped").state;
        skippedCount++;
      }
    }
  }

  const evalRes = evaluateBadges(next);
  return {
    state: evalRes.state,
    newlyUnlocked: evalRes.newlyUnlocked,
    skippedCount,
    firstCompletion,
  };
}

export function recordArcadeResult(
  state,
  gameId,
  { score = 0, total = 0, pct = 0, xpEarned = 0 } = {}
) {
  const next = JSON.parse(JSON.stringify(state));
  next.gamification.arcadeStats = next.gamification.arcadeStats || {};
  const prev = next.gamification.arcadeStats[gameId] || {
    attempts: 0,
    bestScore: 0,
    bestPct: 0,
    lastScore: 0,
  };

  const normalizedPct =
    pct > 0 ? pct : total > 0 ? Math.round((score / total) * 100) : 0;
  const isNewBest = score > (prev.bestScore || 0);

  next.gamification.arcadeStats[gameId] = {
    attempts: prev.attempts + 1,
    bestScore: Math.max(prev.bestScore || 0, score),
    bestPct: Math.max(prev.bestPct || 0, normalizedPct),
    lastScore: score,
    lastPlayedAt: new Date().toISOString(),
  };

  next.gamification.xp = (next.gamification.xp || 0) + Math.max(0, xpEarned);
  const eloDelta = normalizedPct >= 80 || score >= 10 ? 12 : score > 0 ? 4 : 0;
  next.gamification.elo = Math.max(600, Math.min(2200, (next.gamification.elo || 800) + eloDelta));
  next.gamification.eloPeak = Math.max(next.gamification.eloPeak || 800, next.gamification.elo);
  const evalRes = evaluateBadges(next);

  return {
    state: evalRes.state,
    newlyUnlocked: evalRes.newlyUnlocked,
    isNewBest,
    prevBestScore: prev.bestScore || 0,
    xpEarned: Math.max(0, xpEarned),
    eloDelta,
  };
}

export const ELO_RANKS = [
  { minElo: 0, title: "Pawn Pianist", icon: "♟️", desc: "Starting rank (600–899)" },
  { minElo: 900, title: "Knight Pianist", icon: "♞", desc: "Jumping into L3–L5 mastery (900–1049)" },
  { minElo: 1050, title: "Bishop Scholar", icon: "♝", desc: "Sharp eyes on intervals & keys (1050–1199)" },
  { minElo: 1200, title: "Rook Tactician", icon: "♜", desc: "Strong Level 6 readiness (1200–1349)" },
  { minElo: 1350, title: "Grand Queen", icon: "♛", desc: "High Honours L6 & L7 ear command (1350–1499)" },
  { minElo: 1500, title: "Theory GM", icon: "👑", desc: "Grandmaster of L6 Theory & L7 Ear (1500+)" },
];

export function getEloTitle(elo = 800) {
  let matched = ELO_RANKS[0];
  for (const r of ELO_RANKS) {
    if (elo >= r.minElo) matched = r;
  }
  return { title: matched.title, icon: matched.icon, minElo: matched.minElo };
}

export function applyEloDelta(state, delta = 0) {
  const next = cloneState(state);
  const cur = typeof next.gamification.elo === "number" ? next.gamification.elo : 800;
  const updated = Math.max(600, Math.min(2200, cur + delta));
  next.gamification.elo = updated;
  next.gamification.eloPeak = Math.max(next.gamification.eloPeak || 800, updated);
  return evaluateBadges(next);
}

export function recordDailyTacticsResult(state, { dateISO, correct = 0, total = 3 } = {}) {
  const next = cloneState(state);
  const alreadyToday = dateISO && next.gamification.lastDailyDate === dateISO;
  if (!alreadyToday) {
    const yesterday = dateISO ? addDaysISO(dateISO, -1) : null;
    if (yesterday && next.gamification.lastDailyDate === yesterday) {
      next.gamification.dailyStreak = (next.gamification.dailyStreak || 0) + 1;
    } else {
      next.gamification.dailyStreak = 1;
    }
    if (dateISO) next.gamification.lastDailyDate = dateISO;
  }

  next.gamification.dailyBestScore = Math.max(next.gamification.dailyBestScore || 0, correct);
  const xpEarned = alreadyToday ? 5 : correct * 10 + (correct === total ? 15 : 0);
  const eloDelta = alreadyToday ? 2 : correct >= 3 ? 18 : correct === 2 ? 10 : correct === 1 ? 4 : -4;
  next.gamification.xp = (next.gamification.xp || 0) + xpEarned;

  const eloRes = applyEloDelta(next, eloDelta);
  return {
    state: eloRes.state,
    newlyUnlocked: eloRes.newlyUnlocked,
    xpEarned,
    eloDelta,
    alreadyToday,
  };
}

export function recordLabResult(
  state,
  labId,
  { score = 0, total = 0, pct = 0, xpEarned = 0, eloDelta = 0 } = {}
) {
  const next = cloneState(state);
  next.gamification.labStats = next.gamification.labStats || {};
  const prev = next.gamification.labStats[labId] || {
    attempts: 0,
    bestScore: 0,
    bestPct: 0,
    lastScore: 0,
  };
  const normalizedPct =
    pct > 0 ? pct : total > 0 ? Math.round((score / total) * 100) : 0;

  next.gamification.labStats[labId] = {
    attempts: prev.attempts + 1,
    bestScore: Math.max(prev.bestScore || 0, score),
    bestPct: Math.max(prev.bestPct || 0, normalizedPct),
    lastScore: score,
    lastPlayedAt: new Date().toISOString(),
  };

  next.gamification.xp = (next.gamification.xp || 0) + Math.max(0, xpEarned);
  const actualEloDelta = eloDelta || (normalizedPct >= 80 || score >= 4 ? 12 : 5);
  const eloRes = applyEloDelta(next, actualEloDelta);

  return {
    state: eloRes.state,
    newlyUnlocked: eloRes.newlyUnlocked,
    xpEarned: Math.max(0, xpEarned),
    eloDelta: actualEloDelta,
  };
}

export function getRcmStanding(pct = 0) {
  if (pct >= 90) return "First Class Honours with Distinction";
  if (pct >= 80) return "First Class Honours";
  if (pct >= 70) return "Honours";
  if (pct >= 60) return "Pass";
  return "Keep Practicing";
}

export function recordMockExamResult(
  state,
  { examId, title, earned = 0, total = 100, pct = 0, sectionBreakdown = [], dateISO } = {}
) {
  const next = cloneState(state);
  const standing = getRcmStanding(pct);
  const history = Array.isArray(next.gamification.mockExamHistory)
    ? next.gamification.mockExamHistory
    : [];

  next.gamification.mockExamHistory = [
    ...history,
    {
      examId,
      title,
      earned,
      total,
      pct,
      standing,
      sectionBreakdown,
      dateISO: dateISO || new Date().toISOString().slice(0, 10),
      completedAt: new Date().toISOString(),
    },
  ].slice(-20);

  const xpEarned = Math.round(pct * 0.8) + (total >= 100 ? 30 : 10);
  const eloDelta = pct >= 80 ? 20 : pct >= 60 ? 10 : 4;
  next.gamification.xp = (next.gamification.xp || 0) + xpEarned;

  const eloRes = applyEloDelta(next, eloDelta);
  return {
    state: eloRes.state,
    newlyUnlocked: eloRes.newlyUnlocked,
    xpEarned,
    eloDelta,
    standing,
  };
}
