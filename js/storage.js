import { createDefaultState } from "./planData.js";

const LOCAL_KEY = "rcm_quest_state_v1";
let syncTimer = null;
let syncStatusListener = null;
let remoteApiAvailable = true;

export function onSyncStatusChange(listener) {
  syncStatusListener = listener;
}

function notifySync(status) {
  if (typeof syncStatusListener === "function") {
    syncStatusListener(status);
  }
}

export function isValidState(obj) {
  return Boolean(
    obj &&
      typeof obj === "object" &&
      obj.settings &&
      Array.isArray(obj.weeks) &&
      Array.isArray(obj.tasks) &&
      Array.isArray(obj.srTrack) &&
      obj.gamification
  );
}

function normalizeState(raw) {
  const fallback = createDefaultState();
  if (!isValidState(raw)) return fallback;
  const migratedTasks = raw.tasks.map((t) => {
    const pointer = String(t.resourcePointer || "");
    if (!pointer.includes("RCM Theory Practice App")) return t;
    return {
      ...t,
      title: String(t.title || "").replace("RCM Theory Practice", "Built-in Diagnostic"),
      resourcePointer: pointer.replace("RCM Theory Practice App", "Built-in Guided Lesson"),
    };
  });
  return {
    ...fallback,
    ...raw,
    tasks: migratedTasks,
    settings: { ...fallback.settings, ...raw.settings },
    gamification: {
      ...fallback.gamification,
      ...raw.gamification,
      elo: typeof raw.gamification.elo === "number" ? raw.gamification.elo : 800,
      eloPeak: typeof raw.gamification.eloPeak === "number" ? raw.gamification.eloPeak : Math.max(800, raw.gamification.elo || 800),
      dailyStreak: raw.gamification.dailyStreak || 0,
      lastDailyDate: raw.gamification.lastDailyDate || null,
      dailyBestScore: raw.gamification.dailyBestScore || 0,
      arcadeStats: raw.gamification.arcadeStats || {},
      labStats: raw.gamification.labStats || {},
      mockExamHistory: Array.isArray(raw.gamification.mockExamHistory)
        ? raw.gamification.mockExamHistory
        : [],
      lessonProgress: raw.gamification.lessonProgress || {},
    },
  };
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidState(parsed) ? normalizeState(parsed) : null;
  } catch {
    return null;
  }
}

function writeLocalState(state) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchRemoteState() {
  if (typeof fetch !== "function" || window.location.protocol === "file:") {
    remoteApiAvailable = false;
    return { status: "offline", data: null };
  }
  try {
    const res = await fetch("./api/state", { cache: "no-store" });
    if (res.status === 404 || res.status === 405) {
      remoteApiAvailable = false;
      return { status: "offline", data: null };
    }
    if (res.status === 204) {
      remoteApiAvailable = true;
      return { status: "online_empty", data: null };
    }
    if (!res.ok) {
      return { status: "offline", data: null };
    }
    remoteApiAvailable = true;
    const parsed = await res.json();
    if (!isValidState(parsed)) {
      return { status: "online_empty", data: null };
    }
    return { status: "online", data: normalizeState(parsed) };
  } catch {
    return { status: "offline", data: null };
  }
}

async function pushRemoteState(state) {
  if (!remoteApiAvailable || typeof fetch !== "function" || window.location.protocol === "file:") {
    notifySync("local");
    return false;
  }
  try {
    notifySync("syncing");
    const res = await fetch("./api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    if (res.status === 404 || res.status === 405) {
      remoteApiAvailable = false;
      notifySync("local");
      return false;
    }
    if (res.ok) {
      notifySync("synced");
      return true;
    }
    notifySync("local");
    return false;
  } catch {
    notifySync("local");
    return false;
  }
}

export async function loadState() {
  const local = readLocalState();
  const remote = await fetchRemoteState();

  if (remote.status === "online" && remote.data) {
    if (!local) {
      writeLocalState(remote.data);
      notifySync("synced");
      return remote.data;
    }
    const localTime = Date.parse(local.updatedAt || 0) || 0;
    const remoteTime = Date.parse(remote.data.updatedAt || 0) || 0;
    if (remoteTime >= localTime) {
      writeLocalState(remote.data);
      notifySync("synced");
      return remote.data;
    }
    // Local is newer, push to server
    pushRemoteState(local);
    return local;
  }

  if (local) {
    if (remote.status === "online_empty") {
      pushRemoteState(local);
    } else {
      notifySync("local");
    }
    return local;
  }

  const fresh = createDefaultState();
  writeLocalState(fresh);
  if (remote.status === "online_empty") {
    pushRemoteState(fresh);
  } else {
    notifySync("local");
  }
  return fresh;
}

export function saveState(state, { immediate = false } = {}) {
  const stamped = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  writeLocalState(stamped);

  if (syncTimer) clearTimeout(syncTimer);
  if (immediate) {
    pushRemoteState(stamped);
  } else {
    syncTimer = setTimeout(() => {
      pushRemoteState(stamped);
    }, 350);
  }
  return stamped;
}

export function exportStateJSON(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `rcm-music-quest-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importStateFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!isValidState(parsed)) {
          reject(new Error("This JSON file is not a valid RCM Music Quest backup."));
          return;
        }
        resolve(normalizeState(parsed));
      } catch {
        reject(new Error("Could not parse JSON backup file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsText(file);
  });
}
