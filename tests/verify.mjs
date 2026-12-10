import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { PHASES, createDefaultState, addDaysISO } from "../js/planData.js";
import {
  computePaceStatus,
  shiftScheduleDays,
  insertBreakWeek,
  removeBreakWeek,
  rebalancePlanToTargetDate,
  setTaskStatus,
  moveTaskToWeek,
  addCustomTask,
  deleteTask,
  toggleSrItem,
  recordLessonStep,
  completeWeekLesson,
  recordArcadeResult,
  recordDailyTacticsResult,
  recordLabResult,
  recordMockExamResult,
  getEloTitle,
} from "../js/planner.js";
import {
  EXAM_SECTIONS,
  MOCK_EXAMS,
  gradeMockExam,
} from "../js/mockExamData.js";
import {
  renderInteractiveStaffSVG,
  createMockExamSession,
  submitMockExamSession,
} from "../js/mockExamRunner.js";
import {
  generateDailyTactics,
  createDailySession,
} from "../js/dailyTactics.js";
import { LAB_MODULES } from "../js/musicLab.js";
import { RHYTHM_DOCTOR_PUZZLES, createRhythmDoctorSession } from "../js/labRhythmDoctor.js";
import { SCALE_MISSIONS, createScaleStepperSession } from "../js/labScaleStepper.js";
import {
  MOVIE_MISSIONS,
  detectEndingCadence,
  createSoundtrackSession,
} from "../js/labSoundtrack.js";
import {
  TIME_MACHINE_ROUNDS,
  createTimeMachineSession,
} from "../js/labTimeMachine.js";
import {
  ARCADE_GAMES,
  generateNoteSpeedQuestion,
  generateEarBattleSet,
  generateIntervalDojoSet,
  generateRhythmClapbackSet,
  generateMelodyPlaybackSet,
  createArcadeSession,
  finalizeArcadeSession,
} from "../js/arcadeGames.js";
import { BATCH1_LESSONS, ALL_LESSONS, getLessonForWeek } from "../js/lessonsData.js";
import { BATCH2_LESSONS } from "../js/lessonsDataBatch2.js";
import { WHEEL_SLICES, renderWheelSVG } from "../js/wheelOfFifths.js";
import { getMasterpiecesForKey, getMasterpieceById } from "../js/keyMasterpieces.js";
import {
  QUIZ_GAMES,
  generateQuizSet,
  addMistakeToVault,
  removeMistakeFromVault,
} from "../js/quizzes.js";
import {
  renderKeySignatureSVG,
  renderNotesSVG,
  renderKeySigAndNotesSVG,
} from "../js/notation.js";
import { createAppServer } from "../server.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

async function testSyntax() {
  const files = [
    "server.mjs",
    "js/planData.js",
    "js/planner.js",
    "js/audio.js",
    "js/notation.js",
    "js/quizzes.js",
    "js/storage.js",
    "js/lessonsData.js",
    "js/lessonsDataBatch2.js",
    "js/wheelOfFifths.js",
    "js/keyMasterpieces.js",
    "js/lessonPlayer.js",
    "js/dailyTactics.js",
    "js/labRhythmDoctor.js",
    "js/labScaleStepper.js",
    "js/labSoundtrack.js",
    "js/labTimeMachine.js",
    "js/mockExamData.js",
    "js/mockExamRunner.js",
    "js/musicLab.js",
    "js/earGamesData.js",
    "js/arcadeGames.js",
    "js/app.js",
    "scripts/stamp-dist.mjs",
  ];
  for (const rel of files) {
    execFileSync(process.execPath, ["--check", path.join(ROOT, rel)], { stdio: "pipe" });
  }
  console.log("✓ Syntax checks passed for server.mjs and all js/*.js");
}

function testDefaultState() {
  const state = createDefaultState("2026-12-07");
  assert.equal(state.weeks.length, 24, "Expected 24 theory weeks");
  const validPhaseIds = new Set(PHASES.map((p) => p.id));
  for (const w of state.weeks) {
    assert.ok(validPhaseIds.has(w.phaseId), `Invalid phaseId ${w.phaseId}`);
  }
  assert.ok(state.tasks.length >= 50, "Expected rich task list across 24 weeks");
  for (const t of state.tasks) {
    assert.ok(t.resourcePointer && t.resourcePointer.length > 3, `Missing resourcePointer on ${t.id}`);
    assert.ok(!t.resourcePointer.includes("RCM Theory Practice App"), `Old external app reference on ${t.id}`);
    assert.equal(t.track, "theory");
  }
  assert.equal(state.srTrack.length, 18, "Expected 18 Four Star L6/L7 checkpoints");
  console.log("✓ Default 24-week plan & 12-month Sight-Reading data validated");
}

function testBatch1Lessons() {
  for (let i = 1; i <= 8; i++) {
    const wId = `w${i}`;
    const lesson = getLessonForWeek(wId);
    assert.ok(lesson, `Missing Batch 1 lesson for ${wId}`);
    assert.ok(Array.isArray(lesson.steps) && lesson.steps.length >= 3, `Too few steps in ${wId}`);
    const diag = lesson.steps.find((s) => s.type === "diagnostic");
    assert.ok(diag && diag.questions.length >= 5, `Missing diagnostic questions in ${wId}`);
    for (const q of diag.questions) {
      assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Missing options on ${q.id}`);
      assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length, `Invalid answerIndex on ${q.id}`);
    }
  }
  assert.equal(Object.keys(BATCH1_LESSONS).length, 8);

  let state = createDefaultState("2026-12-07");
  state = recordLessonStep(state, "w1", 2);
  assert.equal(state.gamification.lessonProgress.w1.lastStep, 2);

  const compRes = completeWeekLesson(state, "w1", { diagnosticPct: 100, applyDiagnosticSkip: true });
  assert.equal(compRes.state.gamification.lessonProgress.w1.completed, true);
  assert.equal(compRes.skippedCount, 2, "Expected 2 skippable L3 book tasks to be skipped on 100% score");
  assert.ok(compRes.state.gamification.xp > 35, "Expected XP for lesson + tasks");

  console.log("✓ Batch 1 interactive lessons (Weeks 1–8) & Diagnostic Skip logic passed");

  // Batch 2 checks (Weeks 9–20)
  for (let i = 9; i <= 20; i++) {
    const wId = `w${i}`;
    const lesson = getLessonForWeek(wId);
    assert.ok(lesson, `Missing Batch 2 lesson for ${wId}`);
    assert.equal(lesson.levelTag, "Level 6");
    assert.ok(Array.isArray(lesson.steps) && lesson.steps.length >= 3, `Too few steps in ${wId}`);
    const diag = lesson.steps.find((s) => s.type === "diagnostic");
    assert.ok(diag && diag.questions.length >= 5, `Missing diagnostic questions in ${wId}`);
    for (const q of diag.questions) {
      assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Missing options on ${q.id}`);
      assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length, `Invalid answerIndex on ${q.id}`);
    }
  }
  assert.equal(Object.keys(BATCH2_LESSONS).length, 12);
  assert.equal(Object.keys(ALL_LESSONS).length, 20);

  const w18Builder = getLessonForWeek("w18").steps.find((s) => s.type === "melody_builder");
  assert.ok(w18Builder && w18Builder.questionOptions.length >= 3 && w18Builder.answerOptions.length >= 3);

  const l6Comp = completeWeekLesson(state, "w14", { diagnosticPct: 100, applyDiagnosticSkip: true });
  assert.equal(l6Comp.state.gamification.lessonProgress.w14.completed, true);
  assert.equal(l6Comp.skippedCount, 0, "Core Level 6 book tasks should not be auto-skipped");
  assert.ok(l6Comp.state.gamification.xp >= 35, "Expected XP awarded for L6 lesson completion");

  console.log("✓ Batch 2 Level 6 lessons (Weeks 9–20) & Melody Builder validated");
}

function testWheelOfFifths() {
  assert.equal(WHEEL_SLICES.length, 12, "Expected 12 Wheel of Fifths slices");
  const svg = renderWheelSVG({ selectedIdx: 3, selectedRing: "minor", mode: "clock", foundKeys: [] });
  assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
  for (let i = 0; i < 12; i++) {
    assert.ok(svg.includes(`data-wheel-slice="${i}"`), `Missing slice ${i}`);
  }
  assert.ok(svg.includes('data-wheel-ring="major"'), "Expected clickable major ring");
  assert.ok(svg.includes('data-wheel-ring="minor"'), "Expected clickable minor ring");

  for (const s of WHEEL_SLICES) {
    assert.equal(s.majorTonic.treble.length, 4, `${s.major} treble tonic should have 4 notes`);
    assert.equal(s.majorTonic.bass.length, 4, `${s.major} bass tonic should have 4 notes`);
    assert.equal(s.minorTonic.treble.length, 4, `${s.minor} treble tonic should have 4 notes`);
    assert.equal(s.minorTonic.bass.length, 4, `${s.minor} bass tonic should have 4 notes`);
  }

  // Verify 6 sharps & 6 flats + key sig + 4 notes SVG render cleanly
  assert.ok(renderKeySignatureSVG({ clef: "treble", sharps: 6 }).includes("<svg"));
  assert.ok(renderKeySignatureSVG({ clef: "bass", flats: 6 }).includes("<svg"));
  const combinedSvg = renderKeySigAndNotesSVG({
    clef: "treble",
    sharps: 3,
    notes: WHEEL_SLICES[3].minorTonic.treble,
  });
  assert.ok(combinedSvg.startsWith("<svg") && combinedSvg.includes('data-staff-note="0"') && combinedSvg.includes('data-staff-note="3"'));

  const wof = getLessonForWeek("wheel_of_fifths");
  assert.ok(wof && wof.steps.length === 6);
  const challengeStep = wof.steps.find((s) => s.type === "wheel_lab" && s.mode === "challenge");
  assert.ok(challengeStep);
  assert.ok(challengeStep.challenges.some((c) => c.targetRing === "major"));
  assert.ok(challengeStep.challenges.some((c) => c.targetRing === "minor"));
  const diag = wof.steps.find((s) => s.type === "diagnostic");
  assert.ok(diag && diag.questions.length === 6);
  for (const q of diag.questions) {
    assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length);
  }

  const state = createDefaultState("2026-12-07");
  const doneRes = completeWeekLesson(state, "wheel_of_fifths", { diagnosticPct: 100 });
  assert.equal(doneRes.state.gamification.lessonProgress.wheel_of_fifths.completed, true);
  assert.equal(doneRes.state.gamification.xp, 50, "Expected +50 XP for Wheel of Fifths");
  assert.ok(doneRes.state.gamification.badges.includes("wheel_wizard"), "Expected wheel_wizard badge");

  // Validate all 24 keys (12 Major + 12 Minor) have >= 2 masterpieces with valid links & motifs
  for (let i = 0; i < 12; i++) {
    for (const ring of ["major", "minor"]) {
      const list = getMasterpiecesForKey(i, ring);
      assert.ok(list.length >= 2, `Missing masterpieces for ${i}:${ring}`);
      for (const p of list) {
        assert.ok(p.title && p.composer && p.story);
        assert.ok(p.youtubeUrl.startsWith("https://"));
        assert.ok(p.storyUrl.startsWith("https://"));
        assert.ok(Array.isArray(p.motif) && p.motif.length >= 6);
        assert.equal(getMasterpieceById(p.id).title, p.title);
      }
    }
  }
  const aMinorPieces = getMasterpiecesForKey(0, "minor");
  assert.ok(aMinorPieces.some((p) => p.composer.includes("Mozart") && p.title.includes("310")));

  console.log("✓ Wheel of Fifths SVG, 24-key Piano Masterpieces, 6-step masterclass, and Wheel Wizard badge passed");
}

async function testAppViewsSmoke() {
  const appSrc = await fs.readFile(path.join(ROOT, "js/app.js"), "utf8");
  const arcadeSlice = appSrc.slice(appSrc.indexOf("function renderArcadeView"), appSrc.indexOf("function startQuiz"));
  const statusSlice = appSrc.slice(appSrc.indexOf("function renderStatusView"), appSrc.indexOf("// ---------- PARENT MODAL"));
  assert.ok(!arcadeSlice.includes("weekLesson"), "renderArcadeView must not reference weekLesson");
  assert.ok(!statusSlice.includes("weekLesson"), "renderStatusView must not reference weekLesson");

  // Lightweight DOM stub so we can execute all 4 tabs + Wheel of Fifths render without ReferenceErrors
  const elements = new Map();
  const makeEl = (id) => {
    const el = {
      id,
      innerHTML: "",
      textContent: "",
      className: "",
      dataset: {},
      classList: { toggle() {}, add() {}, remove() {} },
    };
    elements.set(id, el);
    return el;
  };
  ["view-today", "view-plan", "view-arcade", "view-wheel", "view-lab", "view-exam", "view-status", "sidebar-subtitle", "sidebar-daily-practice", "nav-roadmap-badge", "nav-vault-badge", "sidebar-xp", "sidebar-elo", "mobile-xp", "mute-ico", "mute-label", "mobile-mute-btn", "sync-badge"].forEach(makeEl);

  globalThis.__RCM_SKIP_AUTO_INIT__ = true;
  globalThis.window = { scrollTo() {}, location: { protocol: "http:" } };
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.document = {
    getElementById: (id) => elements.get(id) || makeEl(id),
    querySelectorAll: () => [],
    addEventListener() {},
  };

  const appMod = await import("../js/app.js");
  appMod.__setAppStateForTest(createDefaultState("2026-12-07"));

  appMod.switchTab("today");
  const todayHtml = elements.get("view-today").innerHTML;
  assert.ok(todayHtml.includes("Start Week 1 Lesson"), "Today view failed to render");
  assert.ok(todayHtml.includes("Daily 3-Puzzle Tactics"), "Daily Tactics banner missing");
  assert.ok(!todayHtml.includes("focus-timer-display"), "Focus timer should be in left sidebar, not Home");
  assert.ok(!todayHtml.includes("Sight-Reading &amp; Playback"), "Sight-reading should be in left sidebar, not Home");

  const sidebarDailyHtml = elements.get("sidebar-daily-practice").innerHTML;
  assert.ok(sidebarDailyHtml.includes("sidebar-timer-display"), "Sidebar timer missing");
  assert.ok(sidebarDailyHtml.includes("Sight-Reading"), "Sidebar Sight-Reading card missing");

  appMod.switchTab("wheel");
  const wheelTabHtml = elements.get("view-wheel").innerHTML;
  assert.ok(wheelTabHtml.includes("wheel-svg"), "Dedicated Wheel tab failed to render");
  assert.ok(wheelTabHtml.includes("Famous Piano Masterpieces"), "Masterpieces missing on Wheel tab");

  appMod.switchTab("exam");
  const examTabHtml = elements.get("view-exam").innerHTML;
  assert.ok(examTabHtml.includes("RCM Level 6 Online Mock Exams"), "Dedicated Mock Exam tab failed to render");

  appMod.switchTab("lab");
  const labHtml = elements.get("view-lab").innerHTML;
  assert.ok(labHtml.includes("Music Lab"), "Music Lab view failed to render");
  assert.ok(!labHtml.includes("RCM Level 6 Online Mock Exams"), "Mock Exams banner should only live in Exam tab");
  assert.ok(labHtml.includes("Rhythm Doctor"), "Lab modules missing");

  appMod.switchTab("plan");
  const planHtml = elements.get("view-plan").innerHTML;
  assert.ok(planHtml.includes("Roadmap"), "Roadmap view failed to render");
  assert.ok(!planHtml.includes("The Wheel of Fifths"), "Wheel of Fifths should not appear inside Roadmap");

  appMod.switchTab("arcade");
  const arcadeHtml = elements.get("view-arcade").innerHTML;
  assert.ok(arcadeHtml.includes("Wheel of Fifths"), "Play tab should retain Wheel of Fifths link");
  assert.ok(arcadeHtml.includes("Arcade Games"), "Play Arcade Games section missing");
  assert.ok(arcadeHtml.includes("Level 6"), "Level 6 selector missing");
  assert.ok(arcadeHtml.includes("Level 7"), "Level 7 selector missing");
  assert.ok(arcadeHtml.includes("Theory Rush"), "Theory Rush card missing");
  assert.ok(arcadeHtml.includes("Note Speed Run"), "Note Speed Run card missing");
  assert.ok(arcadeHtml.includes("Ear Battle"), "Ear Battle card missing");
  assert.ok(arcadeHtml.includes("Interval Ear Dojo"), "Interval Ear Dojo card missing");
  assert.ok(arcadeHtml.includes("Rhythm Clapback"), "Rhythm Clapback card missing");
  assert.ok(arcadeHtml.includes("Melody Playback Lab"), "Melody Playback Lab card missing");
  assert.ok(arcadeHtml.includes("Play Topic Quizzes"), "Play Topic Quizzes header missing");
  assert.ok(arcadeHtml.includes("Key Signature Sprint"), "Play games missing");

  appMod.switchTab("status");
  const statusHtml = elements.get("view-status").innerHTML;
  assert.ok(statusHtml.includes("Monthly Theory Progress"), "Progress view failed to render");
  assert.ok(statusHtml.includes("Wheel Wizard"), "Progress badges missing");
  assert.ok(statusHtml.includes("How Score &amp; Rating Work"), "Score & Rating guide missing on Progress");
  assert.ok(statusHtml.includes("Pawn Pianist") && statusHtml.includes("Theory GM"), "Elo ladder missing on Progress");

  appMod.startWeekLesson("wheel_of_fifths", "arcade");
  const wofHtml = elements.get("view-plan").innerHTML;
  assert.ok(wofHtml.includes("wheel-svg"), "Wheel of Fifths lab failed to render");
  assert.ok(wofHtml.includes("Famous Piano Masterpieces"), "Masterpieces section missing in Wheel lab");
  assert.ok(wofHtml.includes("data-play-masterpiece"), "Masterpiece audio button missing");

  console.log("✓ 4-Tab DOM Render Smoke Test (Home, Roadmap, Play, Progress, Wheel Lab) passed");
}

function testPlannerEngine() {
  let state = createDefaultState("2026-12-07");

  // 1. On track at Week 1 before completing anything (if day 0) -> wait, week 1 expects w1 tasks
  // Complete all Week 1 tasks -> should be on_track on Week 1 day 0, and ahead if also Week 2 done
  const w1Tasks = state.tasks.filter((t) => t.weekId === "w1");
  for (const t of w1Tasks) {
    state = setTaskStatus(state, t.id, "done").state;
  }
  const paceW1 = computePaceStatus(state, "2026-12-08");
  assert.equal(paceW1.status, "on_track", `Expected on_track, got ${paceW1.status}`);
  assert.ok(state.gamification.badges.includes("first_mission"));
  assert.ok(state.gamification.badges.includes("week_champion"));

  // Complete Week 2 & Week 3 tasks while still in Week 1 -> ahead
  for (const t of state.tasks.filter((x) => x.weekId === "w2" || x.weekId === "w3")) {
    state = setTaskStatus(state, t.id, "done").state;
  }
  const paceAhead = computePaceStatus(state, "2026-12-08");
  assert.equal(paceAhead.status, "ahead", `Expected ahead, got ${paceAhead.status}`);

  // Simulate Week 6 while only Weeks 1-3 done -> behind
  const paceBehind = computePaceStatus(state, addDaysISO("2026-12-07", 36));
  assert.equal(paceBehind.status, "behind", `Expected behind, got ${paceBehind.status}`);
  assert.ok(paceBehind.overdueCount > 0, "Expected overdue tasks when behind");

  // Shift +7 and -7
  const shifted = shiftScheduleDays(state, 7);
  assert.equal(shifted.settings.startDate, "2026-12-14");
  const shiftedBack = shiftScheduleDays(shifted, -7);
  assert.equal(shiftedBack.settings.startDate, "2026-12-07");

  // Insert & remove break week
  const withBreak = insertBreakWeek(state, 2, "Holiday Break");
  assert.equal(withBreak.weeks.length, 25);
  assert.equal(withBreak.weeks[2].isBreakWeek, true);
  assert.equal(withBreak.weeks[3].weekNumber, 4);
  const removedBreak = removeBreakWeek(withBreak, withBreak.weeks[2].id);
  assert.equal(removedBreak.weeks.length, 24);

  // Rebalance overdue tasks forward into current week
  const rebalanced = rebalancePlanToTargetDate(state, addDaysISO("2026-12-07", 36));
  const paceAfterRebalance = computePaceStatus(rebalanced.state, addDaysISO("2026-12-07", 36));
  assert.equal(paceAfterRebalance.overdueCount, 0, "Overdue count should be 0 after rebalance");

  // Move, add, delete task & toggle SR item
  const firstW4 = state.tasks.find((t) => t.weekId === "w4");
  const moved = moveTaskToWeek(state, firstW4.id, "w5");
  assert.equal(moved.tasks.find((t) => t.id === firstW4.id).weekId, "w5");

  const added = addCustomTask(state, {
    weekId: "w4",
    title: "Extra Triad Drill",
    resourcePointer: "Celebrate Theory L4 · p. 22",
  });
  assert.equal(added.tasks.length, state.tasks.length + 1);
  const customTask = added.tasks[added.tasks.length - 1];
  const deleted = deleteTask(added, customTask.id);
  assert.equal(deleted.tasks.length, state.tasks.length);

  const srRes = toggleSrItem(state, "sr1");
  assert.equal(srRes.state.srTrack[0].status, "done");
  assert.ok(srRes.state.gamification.xp > state.gamification.xp);

  console.log("✓ Planner engine (pace, shift, break week, rebalance, task CRUD, SR track) passed");
}

function testQuizzesAndVault() {
  for (const g of QUIZ_GAMES) {
    for (const lvl of ["L3-L5", "L6"]) {
      const set = generateQuizSet(g.id, lvl, 6, []);
      assert.ok(set.length >= 1, `No questions generated for ${g.id} (${lvl})`);
      for (const q of set) {
        assert.ok(q.prompt && q.prompt.length > 0);
        if (g.id !== "echo_piano") {
          assert.ok(q.options.length >= 2, `Missing options in ${g.id}`);
          assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length, `Invalid answerIndex in ${g.id}`);
        } else {
          assert.ok(q.echoConfig && q.echoConfig.expectedMidis.length >= 3);
        }
      }
    }
  }

  let state = createDefaultState("2026-12-07");
  const sampleQ = generateQuizSet("key_sprint", "L6", 1)[0];
  state = addMistakeToVault(state, sampleQ);
  assert.equal(state.gamification.mistakeVault.length, 1);
  const vaultSet = generateQuizSet("mistake_vault", "All", 5, state.gamification.mistakeVault);
  assert.equal(vaultSet.length, 1);
  state = removeMistakeFromVault(state, sampleQ.signature);
  assert.equal(state.gamification.mistakeVault.length, 0);
  assert.equal(state.gamification.vaultClearedCount, 1);

  console.log("✓ All 6 Quiz Arcade generators & Mistake Vault passed");
}

function testNotationSVG() {
  for (const clef of ["treble", "bass"]) {
    for (let s = 0; s <= 5; s++) {
      const svg = renderKeySignatureSVG({ clef, sharps: s, flats: 0 });
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
    }
    for (let f = 1; f <= 5; f++) {
      const svg = renderKeySignatureSVG({ clef, sharps: 0, flats: f });
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
    }
  }

  // Ledger lines (C4 in treble) + adjacent 2nd harmonic interval
  const notesSvg = renderNotesSVG({
    clef: "treble",
    harmonic: true,
    notes: [
      { letter: "C", octave: 4, midi: 60 },
      { letter: "D", octave: 4, midi: 62 },
    ],
  });
  assert.ok(notesSvg.includes("<ellipse") && notesSvg.includes("<line"));
  console.log("✓ SVG notation renderer (key signatures 0-5♯/♭, ledger lines, 2nds) passed");
}

async function testLiveServer() {
  const statePath = path.join(ROOT, "progress.json");
  let hadExistingState = false;
  let existingBackup = null;
  try {
    existingBackup = await fs.readFile(statePath, "utf8");
    hadExistingState = true;
  } catch {
    hadExistingState = false;
  }

  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes("RCM Music Quest"));

    const jsRes = await fetch(`${baseUrl}/js/app.js`);
    assert.equal(jsRes.status, 200);
    assert.ok(jsRes.headers.get("content-type").includes("text/javascript"));

    const sampleState = createDefaultState("2026-12-07");
    sampleState.settings.studentName = "Test Pianist";
    const putRes = await fetch(`${baseUrl}/api/state`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sampleState),
    });
    assert.equal(putRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/state`);
    assert.equal(getRes.status, 200);
    const loaded = await getRes.json();
    assert.equal(loaded.settings.studentName, "Test Pianist");

    console.log("✓ Live LAN server static & /api/state round-trip passed");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (hadExistingState && existingBackup !== null) {
      await fs.writeFile(statePath, existingBackup, "utf8");
    } else {
      await fs.rm(statePath, { force: true });
    }
  }
}

async function testNewArcadeGames() {
  assert.equal(ARCADE_GAMES.length, 6);
  assert.deepEqual(
    ARCADE_GAMES.map((g) => g.id),
    [
      "puzzle_rush",
      "note_speed_run",
      "ear_battle",
      "interval_ear_dojo",
      "rhythm_clapback",
      "melody_playback",
    ]
  );

  for (let i = 0; i < 20; i++) {
    const nq = generateNoteSpeedQuestion("L6");
    assert.ok(nq.clef === "treble" || nq.clef === "bass");
    assert.ok(nq.pitchClass >= 0 && nq.pitchClass < 12);
    assert.ok(nq.svg.includes("<svg"));
  }

  // Verify L6 excludes Dim7 while L7 includes Dim7 & L7 progressions
  const earL6 = generateEarBattleSet("L6", 12);
  assert.equal(earL6.length, 12);
  for (const eq of earL6) {
    assert.ok(eq.answerIndex >= 0 && eq.answerIndex < eq.options.length);
    assert.ok(Array.isArray(eq.audioPayload) && eq.audioPayload.length >= 2);
    if (eq.kind.includes("Chord Colour")) {
      assert.ok(!eq.options.some((o) => o.includes("Diminished 7th")), "L6 should not include dim7");
    }
  }

  const earL7 = generateEarBattleSet("L7", 12);
  assert.ok(earL7.some((eq) => eq.options.some((o) => o.includes("Diminished 7th"))), "L7 should include dim7");
  assert.ok(earL7.some((eq) => eq.options.some((o) => o.includes("V7"))), "L7 progressions should include V7");

  const dojoDown = generateIntervalDojoSet("L6", "down", 8);
  assert.equal(dojoDown.length, 8);
  for (const dq of dojoDown) {
    assert.equal(dq.direction, "down");
    assert.ok(dq.audioPayload[1] < dq.audioPayload[0], "Descending interval must move down");
  }

  const clapL6 = generateRhythmClapbackSet("L6", 6);
  assert.equal(clapL6.length, 6);
  assert.ok(clapL6.some((rq) => rq.timeSig === "6/8"), "L6 Rhythm Clapback must include 6/8 compound meter");
  for (const rq of clapL6) {
    assert.equal(rq.choices.length, 4);
    assert.ok(rq.answerIndex >= 0 && rq.answerIndex < 4);
  }

  const pbL7 = generateMelodyPlaybackSet("L7", 6);
  assert.equal(pbL7.length, 6);
  for (const mq of pbL7) {
    assert.equal(mq.expectedMidis.length, 6);
    for (const midi of mq.expectedMidis) {
      assert.ok(midi >= 55 && midi <= 79, `Melody MIDI ${midi} outside G3-G5 piano bounds`);
    }
  }

  let st = createDefaultState("2026-12-07");
  const rushSession = createArcadeSession("puzzle_rush", "All", 0);
  rushSession.score = 10;
  rushSession.attempts = 13;
  rushSession.bestCombo = 6;
  rushSession.missedQuestions = [rushSession.currentQuestion];
  const rushDone = finalizeArcadeSession(rushSession, st, "out_of_hearts");
  st = rushDone.nextState;
  assert.equal(st.gamification.arcadeStats.puzzle_rush.bestScore, 10);
  assert.ok(st.gamification.badges.includes("rush_legend"), "Expected rush_legend badge");
  assert.equal(st.gamification.mistakeVault.length, 1, "Missed Rush question should enter Mistake Vault");

  const earDone = recordArcadeResult(st, "ear_battle", { score: 7, total: 8, pct: 88, xpEarned: 62 });
  st = earDone.state;
  assert.equal(st.gamification.arcadeStats.ear_battle.bestPct, 88);
  assert.ok(st.gamification.badges.includes("golden_ears"), "Expected golden_ears badge");

  const clapDone = recordArcadeResult(st, "rhythm_clapback", { score: 5, total: 6, pct: 83, xpEarned: 50 });
  st = clapDone.state;
  assert.ok(st.gamification.badges.includes("rhythm_pro"), "Expected rhythm_pro badge");

  console.log("✓ New Arcade Games (All 6 modes, L3-L7 filtering, Interval Dojo, Rhythm Clapback, Melody Playback & badges) passed");
}

async function testDailyTacticsAndElo() {
  assert.equal(LAB_MODULES.length, 4);
  const d1 = generateDailyTactics("2026-12-08", 800);
  const d2 = generateDailyTactics("2026-12-08", 800);
  assert.equal(d1.length, 3);
  assert.equal(d1[0].id, d2[0].id, "Daily tactics must be date-deterministic");
  assert.equal(d1[0].tier, "L3-L5");

  const dL6 = generateDailyTactics("2026-12-08", 1020);
  assert.equal(dL6[0].tier, "L6", "High Elo should unlock L6 Daily Tactics tier");

  let st = createDefaultState("2026-12-07");
  assert.equal(st.gamification.elo, 800);
  assert.equal(getEloTitle(800).title, "Pawn Pianist");
  assert.equal(getEloTitle(1520).title, "Theory GM");

  const session = createDailySession("2026-12-08", 800);
  assert.equal(session.puzzles.length, 3);
  const res = recordDailyTacticsResult(st, { dateISO: "2026-12-08", correct: 3, total: 3 });
  assert.ok(res.state.gamification.elo > 800);
  assert.equal(res.state.gamification.dailyStreak, 1);
  assert.ok(res.state.gamification.badges.includes("daily_streak_3"));

  // Rhythm Doctor beat math & session verification
  assert.equal(RHYTHM_DOCTOR_PUZZLES.length, 12);
  for (const p of RHYTHM_DOCTOR_PUZZLES) {
    const beforeSum = p.beforeEvents.reduce((s, e) => s + e.beats, 0);
    const afterSum = p.afterEvents.reduce((s, e) => s + e.beats, 0);
    assert.equal(beforeSum + p.gapBeats + afterSum, p.totalBeats, `Beat sum mismatch on ${p.id}`);
  }
  const rdSess = createRhythmDoctorSession();
  assert.equal(rdSess.rounds.length, 6);

  // Scale Stepper intervals (Major vs Harmonic Minor) & piano bounds [55..79]
  assert.ok(SCALE_MISSIONS.length >= 10);
  for (const sc of SCALE_MISSIONS) {
    assert.equal(sc.midis.length, 8);
    const diffs = [];
    for (let i = 1; i < sc.midis.length; i++) diffs.push(sc.midis[i] - sc.midis[i - 1]);
    for (const midi of sc.midis) {
      assert.ok(midi >= 55 && midi <= 79, `Scale note ${midi} in ${sc.title} out of G3-G5 piano bounds`);
    }
    assert.deepEqual(
      diffs,
      sc.isHarmonicMinor ? [2, 1, 2, 2, 1, 3, 1] : [2, 2, 1, 2, 2, 2, 1],
      `Wrong scale intervals for ${sc.title}`
    );
  }
  const scSess = createScaleStepperSession();
  assert.equal(scSess.missions.length, SCALE_MISSIONS.length);

  // Movie Soundtrack Builder missions & cadence detection
  assert.equal(MOVIE_MISSIONS.length, 5);
  assert.ok(detectEndingCadence(["I", "IV", "V7", "I"]).includes("Authentic"));
  assert.ok(detectEndingCadence(["I", "V7", "vi", "IV"]).includes("Custom"));
  assert.ok(detectEndingCadence(["I", "IV", "V7", "vi"]).includes("Deceptive"));
  assert.ok(MOVIE_MISSIONS[0].check(["I", "IV", "V7", "I"]));
  const stSess = createSoundtrackSession();
  assert.equal(stSess.slots.length, 4);

  // Time Machine Baroque vs Classical history game & badge
  assert.equal(TIME_MACHINE_ROUNDS.length, 10);
  for (const tm of TIME_MACHINE_ROUNDS) {
    assert.ok(tm.answerIndex >= 0 && tm.answerIndex < tm.options.length);
    assert.ok(Array.isArray(tm.audioPayload) && tm.audioPayload.length >= 3);
  }
  const tmSess = createTimeMachineSession();
  assert.equal(tmSess.rounds.length, 8);

  const labBadgeRes = recordLabResult(st, "time_machine", {
    score: 7,
    total: 8,
    pct: 88,
    xpEarned: 64,
  });
  assert.ok(labBadgeRes.state.gamification.badges.includes("time_traveler"));

  console.log("✓ Theory Rating (Elo), Daily 3-Puzzle Tactics & All 4 Music Labs passed");
}

async function testMockExams() {
  assert.equal(MOCK_EXAMS.length, 3);
  const expectedTotals = { mini_25: 25, full_a_100: 100, full_b_100: 100 };

  for (const exam of MOCK_EXAMS) {
    const sum = exam.questions.reduce((s, q) => s + q.marks, 0);
    assert.equal(sum, expectedTotals[exam.id], `${exam.id} total marks mismatch: ${sum}`);
    assert.equal(sum, exam.totalMarks);

    const sections = new Set(exam.questions.map((q) => q.section));
    for (const sec of EXAM_SECTIONS) {
      assert.ok(sections.has(sec.id), `${exam.id} missing section ${sec.id}`);
    }

    const types = new Set(exam.questions.map((q) => q.type));
    assert.ok(types.has("mcq") && types.has("dropdown") && types.has("matching") && types.has("staff_place"));

    // Build all-correct answers map & verify 100% score
    const perfectAnswers = {};
    for (const q of exam.questions) {
      if (q.type === "mcq") perfectAnswers[q.id] = q.answerIndex;
      else if (q.type === "dropdown") {
        perfectAnswers[q.id] = Object.fromEntries(q.parts.map((p, idx) => [idx, p.answer]));
      } else if (q.type === "matching") {
        perfectAnswers[q.id] = Object.fromEntries(q.pairs.map((p, idx) => [idx, p.right]));
      } else if (q.type === "staff_place") {
        perfectAnswers[q.id] = q.expectedNotes;
      }
    }
    const perfectGrade = gradeMockExam(exam, perfectAnswers);
    assert.equal(perfectGrade.earned, exam.totalMarks, `${exam.id} perfect grading failed`);
    assert.equal(perfectGrade.pct, 100);
    assert.equal(perfectGrade.standing, "First Class Honours with Distinction");

    // Empty answers must yield 0%
    const emptyGrade = gradeMockExam(exam, {});
    assert.equal(emptyGrade.earned, 0);
    assert.equal(emptyGrade.pct, 0);
  }

  // Verify wrong enharmonic spelling is rejected on staff_place (e.g., A#4 instead of Bb4 on fb_11)
  const fullB = MOCK_EXAMS.find((e) => e.id === "full_b_100");
  const badStaffGrade = gradeMockExam(fullB, {
    fb_11: [{ letter: "A", octave: 4, accidental: "#" }],
  });
  const fb11Res = badStaffGrade.questionResults.find((r) => r.id === "fb_11");
  assert.equal(fb11Res.correct, false, "Enharmonic A#4 must not match expected Bb4");

  const staffSvg = renderInteractiveStaffSVG({
    clef: "treble",
    givenNotes: [{ letter: "C", octave: 4, accidental: "" }],
    placedNotes: [{ letter: "A", octave: 4, accidental: "" }],
  });
  assert.ok(staffSvg.startsWith("<svg") && staffSvg.includes("data-staff-step"));

  const st = createDefaultState("2026-12-07");
  const mockSess = createMockExamSession("mini_25", "exam");
  mockSess.answers = Object.fromEntries(
    MOCK_EXAMS[0].questions.map((q) => {
      if (q.type === "mcq") return [q.id, q.answerIndex];
      if (q.type === "dropdown") return [q.id, Object.fromEntries(q.parts.map((p, idx) => [idx, p.answer]))];
      if (q.type === "matching") return [q.id, Object.fromEntries(q.pairs.map((p, idx) => [idx, p.right]))];
      return [q.id, q.expectedNotes];
    })
  );
  const subRes = submitMockExamSession(mockSess, st, "2026-12-09");
  assert.equal(mockSess.result.pct, 100);
  assert.ok(subRes.nextState.gamification.badges.includes("mock_honours"), "Expected mock_honours badge");

  console.log("✓ RCM L6 Online Mock Exams (Mini 25m, Full A & B 100m, interactive staff & honours badge) passed");
}

async function main() {
  await testSyntax();
  testDefaultState();
  testBatch1Lessons();
  testWheelOfFifths();
  await testAppViewsSmoke();
  testPlannerEngine();
  testQuizzesAndVault();
  testNotationSVG();
  await testNewArcadeGames();
  await testDailyTacticsAndElo();
  await testMockExams();
  await testLiveServer();
  console.log("\nALL TESTS PASSED!");
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
