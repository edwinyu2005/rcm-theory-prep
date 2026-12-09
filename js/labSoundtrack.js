import { unlockAudio, playChord, playProgression, playChime } from "./audio.js";
import { recordLabResult } from "./planner.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const SOUNDTRACK_KEYS = [
  { id: "C", label: "C Major", root: 60 },
  { id: "G", label: "G Major", root: 67 },
  { id: "F", label: "F Major", root: 65 },
  { id: "D", label: "D Major", root: 62 },
];

export const MOOD_PADS = [
  { id: "I", name: "Hero Home", roman: "I", icon: "☀️", offsets: [0, 4, 7], desc: "Bright, settled home base" },
  { id: "IV", name: "Journey Lift", roman: "IV", icon: "🌿", offsets: [5, 9, 12], desc: "Open adventure & warm 'Amen'" },
  { id: "vi", name: "Mystery", roman: "vi", icon: "🌙", offsets: [9, 12, 16], desc: "Minor shadow & plot twists" },
  { id: "V7", name: "Cliffhanger", roman: "V7", icon: "⚡", offsets: [7, 11, 14, 17], desc: "Exciting tension pulling to I" },
  { id: "dim7", name: "Villain Sneak", roman: "vii°7", icon: "👻", offsets: [11, 14, 17, 20], desc: "Spooky L7 mystery chord!" },
];

export const MOVIE_MISSIONS = [
  {
    id: "st_victory",
    title: "Hero's Victory (Authentic Cadence)",
    scenePrompt: "Scene 1 starts Home (I) and Scenes 3→4 finish with a bold Authentic Cadence (V7 → I)!",
    check: (s) => s[0] === "I" && s[2] === "V7" && s[3] === "I",
  },
  {
    id: "st_twist",
    title: "Plot Twist Ending (Deceptive Cadence)",
    scenePrompt: "Trick the audience! Build tension on V7 (Scene 3) then dodge into Mystery vi (Scene 4)!",
    check: (s) => s[2] === "V7" && s[3] === "vi",
  },
  {
    id: "st_amen",
    title: "Peaceful Sunset (Plagal 'Amen' Cadence)",
    scenePrompt: "Finish calmly on Scene 3→4 with IV → I (warm Plagal Cadence)!",
    check: (s) => s[2] === "IV" && s[3] === "I",
  },
  {
    id: "st_villain",
    title: "Haunted Cliffhanger (Dim7 + Half Cadence)",
    scenePrompt: "Include a spooky Villain chord (vii°7) anywhere and leave Scene 4 hanging on V7!",
    check: (s) => s.includes("dim7") && s[3] === "V7",
  },
  {
    id: "st_pop",
    title: "Classic Pop / Game Theme (I–V7–vi–IV)",
    scenePrompt: "Compose the world's most famous 4-chord progression: I → V7 → vi → IV!",
    check: (s) => s[0] === "I" && s[1] === "V7" && s[2] === "vi" && s[3] === "IV",
  },
];

let soundtrackTimers = [];

export function clearSoundtrackTimers() {
  soundtrackTimers.forEach((id) => clearTimeout(id));
  soundtrackTimers = [];
}

export function detectEndingCadence(slots) {
  const c3 = slots[2];
  const c4 = slots[3];
  if (c3 === "V7" && c4 === "I") return "Authentic Cadence (V7 → I) · Period Victory!";
  if (c3 === "IV" && c4 === "I") return "Plagal Cadence (IV → I) · Warm 'Amen' Sunset!";
  if (c3 === "V7" && c4 === "vi") return "Deceptive Cadence (V7 → vi) · Plot Twist!";
  if (c4 === "V7") return "Half Cadence (→ V7) · Musical Comma Cliffhanger!";
  if (c4 === "dim7") return "Diminished Mystery Fade (→ vii°7) · Spooky Ending!";
  return "Custom 4-Chord Film Score";
}

export function createSoundtrackSession() {
  clearSoundtrackTimers();
  return {
    labId: "soundtrack_builder",
    title: "Movie Soundtrack Builder",
    icon: "🎬",
    mode: "missions", // "missions" | "studio"
    keyId: "C",
    slots: ["I", "IV", "V7", "I"],
    activeSlot: 0,
    missionIdx: 0,
    completedIds: [],
    feedback: null,
    finished: false,
    xpEarned: 0,
    eloDelta: 0,
  };
}

function getChordMidis(padId, keyId) {
  const key = SOUNDTRACK_KEYS.find((k) => k.id === keyId) || SOUNDTRACK_KEYS[0];
  const pad = MOOD_PADS.find((p) => p.id === padId) || MOOD_PADS[0];
  return pad.offsets.map((off) => key.root + off);
}

function setPlayingSceneHighlight(slotIdx = -1) {
  if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
  document.querySelectorAll("[data-scene-slot]").forEach((el) => {
    const idx = Number(el.dataset?.sceneSlot);
    el.classList?.toggle("is-playing", idx === slotIdx);
  });
}

export function playMovieTrailer(session) {
  if (!session) return;
  clearSoundtrackTimers();
  unlockAudio();
  const chords = session.slots.map((id) => getChordMidis(id, session.keyId));
  playProgression(chords, 0.9);
  chords.forEach((_, idx) => {
    soundtrackTimers.push(setTimeout(() => setPlayingSceneHighlight(idx), idx * 900));
  });
  soundtrackTimers.push(setTimeout(() => setPlayingSceneHighlight(-1), chords.length * 900));
}

export function renderSoundtrack(containerEl, session) {
  if (!containerEl || !session) return;

  if (session.finished) {
    const count = session.completedIds.length;
    containerEl.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 20px;">
        <div style="font-size:3rem;">🎬</div>
        <h1 class="h1" style="margin:8px 0;">Soundtrack Director Wrap!</h1>
        <div style="font-size:1.4rem; font-weight:900; color:var(--green-edge);">${count} / ${MOVIE_MISSIONS.length} Movie Cues Scored</div>
        <div class="muted" style="margin:8px 0 20px;">+${session.xpEarned} XP · +${session.eloDelta} Rating</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="st-replay-btn">Compose Again</button>
          <button type="button" class="btn-chess-stone" id="lab-exit-btn">← Back to Music Lab</button>
        </div>
      </div>
    `;
    return;
  }

  const m = MOVIE_MISSIONS[session.missionIdx] || MOVIE_MISSIONS[0];
  const isMissionMode = session.mode === "missions";
  const completedSet = new Set(session.completedIds);

  const slotsHtml = session.slots
    .map((padId, idx) => {
      const pad = MOOD_PADS.find((p) => p.id === padId) || MOOD_PADS[0];
      const active = idx === session.activeSlot;
      return `
        <button type="button" class="scene-slot ${active ? "is-active" : ""}" data-scene-slot="${idx}">
          <div class="kicker">Scene ${idx + 1}</div>
          <div style="font-size:1.7rem; margin:4px 0;">${pad.icon}</div>
          <div style="font-weight:900; font-size:0.98rem;">${escapeHtml(pad.roman)}</div>
          <div class="muted" style="font-size:0.74rem;">${escapeHtml(pad.name)}</div>
        </button>
      `;
    })
    .join("");

  const padsHtml = MOOD_PADS.map(
    (p) => `
      <button type="button" class="mood-pad" data-mood-pad="${p.id}">
        <span style="font-size:1.45rem;">${p.icon}</span>
        <span style="font-weight:900;">${escapeHtml(p.name)} (${escapeHtml(p.roman)})</span>
        <span class="muted" style="font-size:0.72rem;">${escapeHtml(p.desc)}</span>
      </button>
    `
  ).join("");

  containerEl.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="lab-exit-btn">← Exit</button>
          <div class="seg-row">
            <button type="button" class="seg-pill ${isMissionMode ? "active" : ""}" style="min-height:32px; padding:4px 10px; font-size:0.78rem;" data-st-mode="missions">🎬 Missions (${session.completedIds.length}/${MOVIE_MISSIONS.length})</button>
            <button type="button" class="seg-pill ${!isMissionMode ? "active" : ""}" style="min-height:32px; padding:4px 10px; font-size:0.78rem;" data-st-mode="studio">🎹 Free Studio</button>
          </div>
        </div>
        <div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">
          ${SOUNDTRACK_KEYS.map(
            (k) =>
              `<button type="button" class="seg-pill ${session.keyId === k.id ? "active" : ""}" style="min-height:30px; padding:3px 9px; font-size:0.74rem;" data-st-key="${k.id}">${escapeHtml(k.label)}</button>`
          ).join("")}
        </div>
      </div>

      ${
        isMissionMode
          ? `
            <div class="card-soft" style="margin-top:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="pill ${completedSet.has(m.id) ? "pill-done" : "pill-dark"}">${completedSet.has(m.id) ? "✓ Cleared" : `Mission ${session.missionIdx + 1}/${MOVIE_MISSIONS.length}`}</span>
                <div style="display:flex; gap:6px;">
                  ${MOVIE_MISSIONS.map(
                    (item, i) =>
                      `<button type="button" class="lesson-step-pill ${i === session.missionIdx ? "active" : completedSet.has(item.id) ? "done" : ""}" data-st-mission="${i}">${i + 1}</button>`
                  ).join("")}
                </div>
              </div>
              <div class="h2" style="margin-top:6px;">${escapeHtml(m.title)}</div>
              <div class="muted" style="font-size:0.86rem;">${escapeHtml(m.scenePrompt)}</div>
            </div>
          `
          : ""
      }

      <div style="margin-top:14px;">
        <div class="kicker" style="margin-bottom:8px;">Click a Scene (1–4), then tap a Mood Pad below to drop that chord!</div>
        <div class="storyboard-grid">${slotsHtml}</div>
      </div>

      <div class="trick-note" style="margin-top:12px;">
        🎭 <strong>Detected Ending Cadence:</strong> ${escapeHtml(detectEndingCadence(session.slots))}
      </div>

      <div class="mood-pads-grid" style="margin-top:12px;">${padsHtml}</div>

      ${
        session.feedback
          ? `<div class="arcade-flash ${session.feedback.ok ? "is-ok" : "is-bad"}">${escapeHtml(session.feedback.text)}</div>`
          : ""
      }

      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:14px;">
        <button type="button" class="btn-chess-green" id="st-play-trailer-btn">▶ Play Movie Trailer</button>
        ${
          isMissionMode
            ? `<button type="button" class="btn-chess-amber" id="st-check-mission-btn">✅ Check Scene Mission</button>`
            : ""
        }
        <button type="button" class="btn-chess-stone" id="st-finish-btn">Save &amp; Finish ✓</button>
      </div>
    </div>
  `;
}

export function handleSoundtrackClick(target, containerEl, session, state, callbacks = {}) {
  if (!target || !session) return false;

  if (target.id === "st-replay-btn") {
    callbacks.onReplay?.("soundtrack_builder");
    return true;
  }

  const modeBtn = target.closest("[data-st-mode]");
  if (modeBtn) {
    session.mode = modeBtn.dataset.stMode;
    session.feedback = null;
    renderSoundtrack(containerEl, session);
    return true;
  }

  const keyBtn = target.closest("[data-st-key]");
  if (keyBtn) {
    session.keyId = keyBtn.dataset.stKey;
    unlockAudio();
    playChord(getChordMidis(session.slots[session.activeSlot], session.keyId), "blocked");
    renderSoundtrack(containerEl, session);
    return true;
  }

  const missionBtn = target.closest("[data-st-mission]");
  if (missionBtn) {
    session.missionIdx = Number(missionBtn.dataset.stMission);
    session.feedback = null;
    renderSoundtrack(containerEl, session);
    return true;
  }

  const slotBtn = target.closest("[data-scene-slot]");
  if (slotBtn) {
    session.activeSlot = Number(slotBtn.dataset.sceneSlot);
    unlockAudio();
    playChord(getChordMidis(session.slots[session.activeSlot], session.keyId), "blocked");
    renderSoundtrack(containerEl, session);
    return true;
  }

  const padBtn = target.closest("[data-mood-pad]");
  if (padBtn) {
    const padId = padBtn.dataset.moodPad;
    session.slots[session.activeSlot] = padId;
    unlockAudio();
    playChord(getChordMidis(padId, session.keyId), "blocked");
    session.activeSlot = (session.activeSlot + 1) % 4;
    session.feedback = null;
    renderSoundtrack(containerEl, session);
    return true;
  }

  if (target.id === "st-play-trailer-btn") {
    playMovieTrailer(session);
    return true;
  }

  if (target.id === "st-check-mission-btn") {
    const m = MOVIE_MISSIONS[session.missionIdx] || MOVIE_MISSIONS[0];
    const ok = m.check(session.slots);
    if (ok) {
      if (!session.completedIds.includes(m.id)) {
        session.completedIds.push(m.id);
      }
      playChime("correct");
      session.feedback = {
        ok: true,
        text: `🏆 Bravo Director! "${m.title}" nailed! (${detectEndingCadence(session.slots)})`,
      };
      setTimeout(() => playMovieTrailer(session), 220);
      if (session.missionIdx + 1 < MOVIE_MISSIONS.length) {
        session.missionIdx += 1;
      }
    } else {
      playChime("wrong");
      session.feedback = {
        ok: false,
        text: `Not quite! Hint: ${m.scenePrompt}`,
      };
    }
    renderSoundtrack(containerEl, session);
    return true;
  }

  if (target.id === "st-finish-btn") {
    clearSoundtrackTimers();
    session.finished = true;
    const count = session.completedIds.length;
    const pct = Math.round((count / MOVIE_MISSIONS.length) * 100);
    const res = recordLabResult(state, "soundtrack_builder", {
      score: Math.max(1, count),
      total: MOVIE_MISSIONS.length,
      pct: Math.max(pct, 50),
      xpEarned: Math.max(15, count * 15),
      eloDelta: count >= 3 ? 12 : 6,
    });
    session.xpEarned = res.xpEarned;
    session.eloDelta = res.eloDelta;
    playChime("levelup");
    callbacks.onUpdateState?.(res.state, { render: false });
    renderSoundtrack(containerEl, session);
    res.newlyUnlocked.forEach((b) => callbacks.onToast?.(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    return true;
  }

  return false;
}
