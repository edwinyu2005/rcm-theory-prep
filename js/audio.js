let audioCtx = null;
let muted = false;

export function setMuted(val) {
  muted = Boolean(val);
}

export function isMuted() {
  return muted;
}

export function unlockAudio() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function playNote(midi, durationSec = 0.9, delaySec = 0, gainLevel = 0.28) {
  if (muted) return;
  const ctx = unlockAudio();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const freq = midiToFreq(midi);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(2200, now);
  filter.frequency.exponentialRampToValueAtTime(900, now + durationSec);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(gainLevel, now + 0.012);
  master.gain.exponentialRampToValueAtTime(gainLevel * 0.45, now + Math.min(0.25, durationSec * 0.4));
  master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  filter.connect(master);
  master.connect(ctx.destination);

  // Fundamental sine
  const osc1 = ctx.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, now);
  const g1 = ctx.createGain();
  g1.gain.value = 0.72;
  osc1.connect(g1);
  g1.connect(filter);

  // 2nd harmonic triangle for warmth
  const osc2 = ctx.createOscillator();
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(freq * 2, now);
  const g2 = ctx.createGain();
  g2.gain.value = 0.22;
  osc2.connect(g2);
  g2.connect(filter);

  // Soft 3rd harmonic sine
  const osc3 = ctx.createOscillator();
  osc3.type = "sine";
  osc3.frequency.setValueAtTime(freq * 3, now);
  const g3 = ctx.createGain();
  g3.gain.value = 0.08;
  osc3.connect(g3);
  g3.connect(filter);

  osc1.start(now);
  osc2.start(now);
  osc3.start(now);
  osc1.stop(now + durationSec + 0.03);
  osc2.stop(now + durationSec + 0.03);
  osc3.stop(now + durationSec + 0.03);
}

export function playInterval(midi1, midi2, mode = "melodic_then_harmonic") {
  if (muted) return;
  unlockAudio();
  if (mode === "harmonic") {
    playNote(midi1, 1.1, 0, 0.22);
    playNote(midi2, 1.1, 0, 0.22);
    return;
  }
  if (mode === "melodic") {
    playNote(midi1, 0.65, 0, 0.26);
    playNote(midi2, 0.75, 0.55, 0.26);
    return;
  }
  playNote(midi1, 0.55, 0, 0.25);
  playNote(midi2, 0.55, 0.48, 0.25);
  playNote(midi1, 1.0, 1.12, 0.2);
  playNote(midi2, 1.0, 1.12, 0.2);
}

export function playChord(midis, mode = "broken_then_blocked") {
  if (muted || !Array.isArray(midis) || midis.length === 0) return;
  unlockAudio();
  const perNoteGain = Math.min(0.24, 0.55 / midis.length);

  if (mode === "blocked") {
    midis.forEach((m) => playNote(m, 1.1, 0, perNoteGain));
    return;
  }

  if (mode === "broken") {
    midis.forEach((m, idx) => {
      playNote(m, 0.85, idx * 0.2, 0.24);
    });
    return;
  }

  let delay = 0;
  midis.forEach((m) => {
    playNote(m, 0.7, delay, 0.22);
    delay += 0.22;
  });
  const blockDelay = delay + 0.35;
  midis.forEach((m) => {
    playNote(m, 1.1, blockDelay, perNoteGain);
  });
}

export function playCadence(chordMidisArray) {
  if (muted || !Array.isArray(chordMidisArray)) return;
  unlockAudio();
  chordMidisArray.forEach((chord, idx) => {
    const start = idx * 0.95;
    const g = Math.min(0.2, 0.5 / Math.max(1, chord.length));
    chord.forEach((m) => playNote(m, 0.9, start, g));
  });
}

export function playProgression(chordsArray, stepSec = 0.85) {
  if (muted || !Array.isArray(chordsArray) || chordsArray.length === 0) return;
  unlockAudio();
  const noteDur = Math.max(0.55, stepSec * 0.9);
  chordsArray.forEach((chord, idx) => {
    if (!Array.isArray(chord) || chord.length === 0) return;
    const start = idx * stepSec;
    const g = Math.min(0.2, 0.5 / Math.max(1, chord.length));
    chord.forEach((m) => playNote(m, noteDur, start, g));
  });
}

export function playMelody(notesArray, tempoBpm = 100) {
  if (muted || !Array.isArray(notesArray)) return;
  unlockAudio();
  const secPerBeat = 60 / tempoBpm;
  let elapsed = 0;
  notesArray.forEach((n) => {
    const beats = n.beats || 1;
    const dur = Math.max(0.28, beats * secPerBeat * 0.92);
    playNote(n.midi, dur, elapsed, 0.26);
    elapsed += beats * secPerBeat;
  });
}

export function playWoodblock(accent = false, delaySec = 0) {
  if (muted) return;
  const ctx = unlockAudio();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(accent ? 880 : 660, now);
  osc.frequency.exponentialRampToValueAtTime(accent ? 440 : 330, now + 0.065);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(accent ? 0.26 : 0.18, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function playRhythmPattern(
  events,
  tempoBpm = 92,
  countInBeats = 0,
  beatUnit = 1
) {
  if (muted || !Array.isArray(events)) return;
  unlockAudio();
  const secPerBeat = 60 / tempoBpm;
  let elapsed = 0;

  for (let b = 0; b < countInBeats; b++) {
    playWoodblock(b === 0, elapsed);
    elapsed += beatUnit * secPerBeat;
  }

  events.forEach((ev) => {
    const beats = ev.beats || 1;
    const dur = beats * secPerBeat;
    if (!ev.rest) {
      playNote(72, Math.max(0.14, dur * 0.72), elapsed, 0.28);
    }
    elapsed += dur;
  });
}

export function playChime(type = "correct") {
  if (muted) return;
  unlockAudio();
  if (type === "correct") {
    playNote(72, 0.18, 0, 0.18);
    playNote(76, 0.28, 0.09, 0.2);
  } else if (type === "wrong") {
    playNote(55, 0.18, 0, 0.16);
    playNote(54, 0.26, 0.11, 0.16);
  } else if (type === "levelup") {
    playNote(60, 0.2, 0, 0.18);
    playNote(64, 0.2, 0.1, 0.18);
    playNote(67, 0.2, 0.2, 0.18);
    playNote(72, 0.5, 0.3, 0.22);
  } else if (type === "timer") {
    playNote(76, 0.25, 0, 0.2);
    playNote(72, 0.25, 0.22, 0.2);
    playNote(76, 0.4, 0.44, 0.22);
  }
}
