import { renderKeySignatureSVG, renderNotesSVG } from "./notation.js";

export const QUIZ_GAMES = [
  {
    id: "key_sprint",
    title: "Key Signature Sprint",
    icon: "🔑",
    desc: "Spot Major & Relative Minor keys (up to 5♯ / 5♭) in treble & bass.",
    trick: "Last sharp + 1 semitone up = Major. 2nd-to-last flat = Major. Down 3 semitones = Minor!",
    color: "#4f46e5",
  },
  {
    id: "interval_ninja",
    title: "Interval Ninja & Rule of 9",
    icon: "🥷",
    desc: "Written intervals (including Aug/Dim) + Rule of 9 inversions with audio.",
    trick: "Rule of 9: Numbers add to 9! Flip Major↔Minor, Aug↔Dim, Perfect stays Perfect.",
    color: "#0ea5e9",
  },
  {
    id: "chord_cadence",
    title: "Chord & Cadence Detective",
    icon: "🕵️",
    desc: "Triad inversions, Dominant 7ths, Dim7 ear checks & Authentic vs. Half cadences.",
    trick: "Authentic (V→I) = Period (.). Half (?→V) = Comma (,).",
    color: "#ec4899",
  },
  {
    id: "rhythm_blaster",
    title: "Rhythm & Time Blaster",
    icon: "🥁",
    desc: "Note/rest math (up to 32nd notes!), Simple vs. Compound time & bar puzzles.",
    trick: "Top number 6, 9, 12 = Compound (divide by 3 for big dotted beats).",
    color: "#f59e0b",
  },
  {
    id: "terms_history",
    title: "Terms, Degrees & History",
    icon: "🎻",
    desc: "Italian terms, scale-degree names & Bach/Mozart L6 Baroque/Classical facts.",
    trick: "Bach = Baroque (harpsichord, Binary AB). Mozart = Classical (balanced melody).",
    color: "#10b981",
  },
  {
    id: "echo_piano",
    title: "Echo Piano (Playback)",
    icon: "🎹",
    desc: "Listen to the tonic chord + 3–5 note melody and echo it back on the keys!",
    trick: "Sing or hum the melody first! Watch whether notes step or skip.",
    color: "#8b5cf6",
  },
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeOptions(correctValue, pool) {
  const unique = Array.from(new Set(pool.filter((x) => x !== correctValue)));
  const distractors = shuffle(unique).slice(0, 3);
  const combined = shuffle([correctValue, ...distractors]);
  return {
    options: combined,
    answerIndex: combined.indexOf(correctValue),
  };
}

// ---------- 1. KEY SIGNATURE SPRINT ----------
const KEY_SIG_TABLE = [
  { sharps: 0, flats: 0, major: "C Major", minor: "A minor", level: "L3-L5", hint: "Zero sharps or flats = C Major / A minor." },
  { sharps: 1, flats: 0, major: "G Major", minor: "E minor", level: "L3-L5", hint: "1 sharp (F♯): up 1 semitone from F♯ → G Major. Down 3 semitones → E minor." },
  { sharps: 2, flats: 0, major: "D Major", minor: "B minor", level: "L3-L5", hint: "2 sharps (F♯, C♯): up 1 semitone from C♯ → D Major. Down 3 semitones → B minor." },
  { sharps: 3, flats: 0, major: "A Major", minor: "F♯ minor", level: "L3-L5", hint: "3 sharps (F♯, C♯, G♯): up 1 semitone from G♯ → A Major." },
  { sharps: 4, flats: 0, major: "E Major", minor: "C♯ minor", level: "L3-L5", hint: "4 sharps (F♯, C♯, G♯, D♯): up 1 semitone from D♯ → E Major." },
  { sharps: 5, flats: 0, major: "B Major", minor: "G♯ minor", level: "L6", hint: "5 sharps (F♯, C♯, G♯, D♯, A♯): up 1 semitone from A♯ → B Major." },
  { sharps: 0, flats: 1, major: "F Major", minor: "D minor", level: "L3-L5", hint: "1 flat (B♭) is the special one to memorize: F Major / D minor." },
  { sharps: 0, flats: 2, major: "B♭ Major", minor: "G minor", level: "L3-L5", hint: "2nd-to-last flat is B♭ → B♭ Major. Down 3 semitones → G minor." },
  { sharps: 0, flats: 3, major: "E♭ Major", minor: "C minor", level: "L3-L5", hint: "2nd-to-last flat is E♭ → E♭ Major. Down 3 semitones → C minor." },
  { sharps: 0, flats: 4, major: "A♭ Major", minor: "F minor", level: "L3-L5", hint: "2nd-to-last flat is A♭ → A♭ Major. Down 3 semitones → F minor." },
  { sharps: 0, flats: 5, major: "D♭ Major", minor: "B♭ minor", level: "L6", hint: "2nd-to-last flat is D♭ → D♭ Major. Down 3 semitones → B♭ minor." },
];

function genKeySignatureQuestion(levelMode) {
  const candidates =
    levelMode === "L3-L5"
      ? KEY_SIG_TABLE.filter((k) => k.level === "L3-L5")
      : levelMode === "L6"
      ? KEY_SIG_TABLE.filter((k) => k.sharps >= 3 || k.flats >= 3)
      : KEY_SIG_TABLE;

  const item = pick(candidates);
  const clef = Math.random() < 0.5 ? "treble" : "bass";
  const askMinor = Math.random() < 0.45;
  const answer = askMinor ? item.minor : item.major;
  const pool = KEY_SIG_TABLE.map((k) => (askMinor ? k.minor : k.major));
  const { options, answerIndex } = makeOptions(answer, pool);

  return {
    id: `qs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    signature: `key_sprint:${clef}:${item.sharps}s:${item.flats}f:${askMinor ? "m" : "M"}`,
    gameId: "key_sprint",
    level: item.level,
    prompt: askMinor
      ? "Which MINOR key uses this key signature?"
      : "Which MAJOR key uses this key signature?",
    hint: item.hint,
    visualHtml: renderKeySignatureSVG({ clef, sharps: item.sharps, flats: item.flats }),
    audioAction: null,
    options,
    answerIndex,
    explanation: `${item.sharps ? item.sharps + "♯" : item.flats ? item.flats + "♭" : "No ♯/♭"} = ${item.major} / ${item.minor}.`,
  };
}

// ---------- 2. INTERVAL NINJA & RULE OF 9 ----------
const INTERVAL_BANK = [
  // L3-L5 standard intervals
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "C", octave: 4, midi: 60 },
      { letter: "E", octave: 4, midi: 64 },
    ],
    answer: "Major 3rd",
    hint: "C to E is in the C Major scale → Major 3rd (4 semitones).",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "D", octave: 4, midi: 62 },
      { letter: "F", octave: 4, midi: 65 },
    ],
    answer: "Minor 3rd",
    hint: "D Major has F♯, so D–F♮ is 1 semitone smaller → Minor 3rd.",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "G", octave: 4, midi: 67 },
      { letter: "D", octave: 5, midi: 74 },
    ],
    answer: "Perfect 5th",
    hint: "G–A–B–C–D = 5 letters, and D is in G Major → Perfect 5th.",
  },
  {
    level: "L3-L5",
    clef: "bass",
    notes: [
      { letter: "F", octave: 3, midi: 53 },
      { letter: "B", octave: 3, accidental: "b", midi: 58 },
    ],
    answer: "Perfect 4th",
    hint: "B♭ is in the F Major scale (4th note) → Perfect 4th.",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "E", octave: 4, midi: 64 },
      { letter: "C", octave: 5, midi: 72 },
    ],
    answer: "Minor 6th",
    hint: "E Major has C♯, so E–C♮ is 1 semitone smaller → Minor 6th.",
  },
  {
    level: "L3-L5",
    clef: "bass",
    notes: [
      { letter: "C", octave: 3, midi: 48 },
      { letter: "B", octave: 3, accidental: "b", midi: 58 },
    ],
    answer: "Minor 7th",
    hint: "C Major has B♮, so C–B♭ is 1 semitone smaller → Minor 7th.",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "C", octave: 4, midi: 60 },
      { letter: "D", octave: 4, midi: 62 },
    ],
    answer: "Major 2nd",
    hint: "C to D is a whole tone (2 semitones) → Major 2nd.",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "E", octave: 4, midi: 64 },
      { letter: "F", octave: 4, midi: 65 },
    ],
    answer: "Minor 2nd",
    hint: "E to F is a half step (1 semitone) → Minor 2nd.",
  },

  // L6 Augmented / Diminished intervals
  {
    level: "L6",
    clef: "treble",
    notes: [
      { letter: "F", octave: 4, midi: 65 },
      { letter: "B", octave: 4, midi: 71 },
    ],
    answer: "Augmented 4th",
    hint: "F Major has B♭ (P4). B♮ is 1 semitone bigger → Augmented 4th!",
  },
  {
    level: "L6",
    clef: "treble",
    notes: [
      { letter: "C", octave: 4, midi: 60 },
      { letter: "G", octave: 4, accidental: "#", midi: 68 },
    ],
    answer: "Augmented 5th",
    hint: "C–G is Perfect 5th, so C–G♯ is 1 semitone bigger → Augmented 5th.",
  },
  {
    level: "L6",
    clef: "bass",
    notes: [
      { letter: "B", octave: 2, midi: 47 },
      { letter: "F", octave: 3, midi: 53 },
    ],
    answer: "Diminished 5th",
    hint: "B Major has F♯ (P5). F♮ is 1 semitone smaller → Diminished 5th.",
  },
  {
    level: "L6",
    clef: "treble",
    notes: [
      { letter: "C", octave: 4, accidental: "#", midi: 61 },
      { letter: "B", octave: 4, accidental: "b", midi: 70 },
    ],
    answer: "Diminished 7th",
    hint: "C♯–B is minor 7th, so C♯–B♭ is 1 semitone smaller → Diminished 7th!",
  },
  {
    level: "L6",
    clef: "treble",
    notes: [
      { letter: "D", octave: 4, midi: 62 },
      { letter: "E", octave: 4, accidental: "#", midi: 65 },
    ],
    answer: "Augmented 2nd",
    hint: "D–E is Major 2nd; E♯ makes it 1 semitone wider → Augmented 2nd.",
  },
  {
    level: "L6",
    clef: "bass",
    notes: [
      { letter: "G", octave: 3, midi: 55 },
      { letter: "F", octave: 4, accidental: "b", midi: 64 },
    ],
    answer: "Diminished 7th",
    hint: "G–F♮ is minor 7th; F♭ shrinks it by 1 semitone → Diminished 7th.",
  },
];

const INVERSION_BANK = [
  { q: "Major 3rd", a: "Minor 6th", hint: "9 - 3 = 6, Major flips to Minor!" },
  { q: "Minor 6th", a: "Major 3rd", hint: "9 - 6 = 3, Minor flips to Major!" },
  { q: "Perfect 4th", a: "Perfect 5th", hint: "9 - 4 = 5, Perfect stays Perfect!" },
  { q: "Perfect 5th", a: "Perfect 4th", hint: "9 - 5 = 4, Perfect stays Perfect!" },
  { q: "Major 2nd", a: "Minor 7th", hint: "9 - 2 = 7, Major flips to Minor!" },
  { q: "Minor 7th", a: "Major 2nd", hint: "9 - 7 = 2, Minor flips to Major!" },
  { q: "Augmented 4th", a: "Diminished 5th", hint: "9 - 4 = 5, Augmented flips to Diminished!" },
  { q: "Diminished 5th", a: "Augmented 4th", hint: "9 - 5 = 4, Diminished flips to Augmented!" },
  { q: "Augmented 2nd", a: "Diminished 7th", hint: "9 - 2 = 7, Augmented flips to Diminished!" },
  { q: "Diminished 7th", a: "Augmented 2nd", hint: "9 - 7 = 2, Diminished flips to Augmented!" },
  { q: "Augmented 5th", a: "Diminished 4th", hint: "9 - 5 = 4, Augmented flips to Diminished!" },
];

const INTERVAL_NAMES_POOL = [
  "Major 2nd", "Minor 2nd", "Augmented 2nd",
  "Major 3rd", "Minor 3rd",
  "Perfect 4th", "Augmented 4th", "Diminished 4th",
  "Perfect 5th", "Diminished 5th", "Augmented 5th",
  "Major 6th", "Minor 6th",
  "Major 7th", "Minor 7th", "Diminished 7th",
];

function genIntervalQuestion(levelMode) {
  const useInversion = levelMode !== "L3-L5" && Math.random() < 0.35;
  if (useInversion) {
    const inv = pick(INVERSION_BANK);
    const { options, answerIndex } = makeOptions(inv.a, INTERVAL_NAMES_POOL);
    return {
      id: `iv_inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      signature: `interval_inv:${inv.q}`,
      gameId: "interval_ninja",
      level: "L6",
      prompt: `Rule of 9 Blitz: What is the INVERSION of a ${inv.q}?`,
      hint: inv.hint,
      visualHtml: `<div class="rule9-card"><span class="rule9-badge">Rule of 9</span><strong>${inv.q}</strong><span class="rule9-arrow">🔄 Flip upside down!</span></div>`,
      audioAction: null,
      options,
      answerIndex,
      explanation: `${inv.q} inverts to ${inv.a} (numbers add to 9; M↔m, Aug↔Dim, P stays P).`,
    };
  }

  const candidates =
    levelMode === "L3-L5"
      ? INTERVAL_BANK.filter((i) => i.level === "L3-L5")
      : levelMode === "L6"
      ? INTERVAL_BANK.filter((i) => i.level === "L6")
      : INTERVAL_BANK;

  const item = pick(candidates);
  const { options, answerIndex } = makeOptions(item.answer, INTERVAL_NAMES_POOL);

  return {
    id: `iv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    signature: `interval:${item.clef}:${item.answer}:${item.notes[0].midi}:${item.notes[1].midi}`,
    gameId: "interval_ninja",
    level: item.level,
    prompt: "Identify this harmonic interval:",
    hint: item.hint,
    visualHtml: renderNotesSVG({ clef: item.clef, notes: item.notes, harmonic: true }),
    audioAction: { type: "interval", midis: [item.notes[0].midi, item.notes[1].midi] },
    options,
    answerIndex,
    explanation: `${item.answer} — ${item.hint}`,
  };
}

// ---------- 3. CHORD & CADENCE DETECTIVE ----------
const CHORD_VISUAL_BANK = [
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "C", octave: 4, midi: 60 },
      { letter: "E", octave: 4, midi: 64 },
      { letter: "G", octave: 4, midi: 67 },
    ],
    answer: "C Major · Root Position",
    hint: "Snowman stack (line-line-line) = Root position! Bottom note C = C Major.",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "E", octave: 4, midi: 64 },
      { letter: "G", octave: 4, midi: 67 },
      { letter: "C", octave: 5, midi: 72 },
    ],
    answer: "C Major · 1st Inversion",
    hint: "Gap of a 4th is at the TOP (G to C) → 1st inversion; top note C is the root!",
  },
  {
    level: "L3-L5",
    clef: "treble",
    notes: [
      { letter: "G", octave: 4, midi: 67 },
      { letter: "C", octave: 5, midi: 72 },
      { letter: "E", octave: 5, midi: 76 },
    ],
    answer: "C Major · 2nd Inversion",
    hint: "Gap of a 4th is at the BOTTOM (G to C) → 2nd inversion; top note of the 4th (C) is the root!",
  },
  {
    level: "L3-L5",
    clef: "bass",
    notes: [
      { letter: "F", octave: 3, midi: 53 },
      { letter: "A", octave: 3, midi: 57 },
      { letter: "D", octave: 4, midi: 62 },
    ],
    answer: "D minor · 1st Inversion",
    hint: "4th is on top (A to D) → 1st inversion of D minor (D–F–A).",
  },
  {
    level: "L6",
    clef: "treble",
    notes: [
      { letter: "G", octave: 4, midi: 67 },
      { letter: "B", octave: 4, midi: 71 },
      { letter: "D", octave: 5, midi: 74 },
      { letter: "F", octave: 5, midi: 77 },
    ],
    answer: "G Dominant 7th · Root Position",
    hint: "4 notes stacked in 3rds: Major triad (G-B-D) + minor 3rd (F) = Dominant 7th!",
  },
  {
    level: "L6",
    clef: "bass",
    notes: [
      { letter: "F", octave: 3, accidental: "#", midi: 54 },
      { letter: "A", octave: 3, midi: 57 },
      { letter: "C", octave: 4, midi: 60 },
      { letter: "D", octave: 4, midi: 62 },
    ],
    answer: "D Dominant 7th · 1st Inversion",
    hint: "Notice the 2nd at the top (C to D)! The upper note of the 2nd (D) is the root!",
  },
];

const CHORD_VISUAL_POOL = [
  "C Major · Root Position",
  "C Major · 1st Inversion",
  "C Major · 2nd Inversion",
  "D minor · 1st Inversion",
  "G Dominant 7th · Root Position",
  "D Dominant 7th · 1st Inversion",
  "F Major · 2nd Inversion",
  "A minor · Root Position",
];

const AUDIO_CHORDS_L7 = [
  { name: "Major Triad", midis: [60, 64, 67], hint: "Bright, happy, stable 3-note sound." },
  { name: "Minor Triad", midis: [60, 63, 67], hint: "Darker, gentler 3-note sound." },
  { name: "Dominant 7th", midis: [55, 59, 62, 65], hint: "4 notes with an eager pull toward home (Major triad + minor 7th)." },
  { name: "Diminished 7th", midis: [59, 62, 65, 68], hint: "4 notes stacked in minor 3rds — suspenseful, spooky movie chord!" },
];

const AUDIO_CADENCES = [
  {
    name: "Authentic Cadence (V → I)",
    chords: [
      [55, 59, 62, 67],
      [48, 60, 64, 67],
    ],
    hint: "Sounds like a Period (.) — completely finished and home!",
    explanation: "Moves from Dominant (V) to Tonic (I), giving a finished 'period' feeling.",
  },
  {
    name: "Half Cadence (? → V)",
    chords: [
      [48, 60, 64, 67],
      [55, 59, 62, 67],
    ],
    hint: "Sounds like a Comma (,) — stops on V and leaves you hanging!",
    explanation: "Ends on the Dominant (V) chord, sounding unfinished like a comma.",
  },
  {
    name: "Authentic Cadence (V → I)",
    chords: [
      [50, 57, 62, 66],
      [55, 59, 62, 67],
    ],
    hint: "Listen to the end — does it feel resolved (period) or hanging (comma)?",
    explanation: "D7 → G Major (V7 → I): Authentic Cadence!",
  },
  {
    name: "Half Cadence (? → V)",
    chords: [
      [53, 60, 65, 69],
      [48, 60, 64, 67],
    ],
    hint: "In F Major, stopping on C (V) leaves a musical question mark.",
    explanation: "F → C (I → V in F Major): Half Cadence!",
  },
];

function genChordCadenceQuestion(levelMode) {
  const roll = Math.random();
  if (levelMode !== "L3-L5" && roll < 0.35) {
    // Audio Cadence Detective
    const cad = pick(AUDIO_CADENCES);
    const opts = ["Authentic Cadence (V → I)", "Half Cadence (? → V)"];
    return {
      id: `cad_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      signature: `cadence:${cad.name}:${cad.chords[0][0]}`,
      gameId: "chord_cadence",
      level: "L6",
      prompt: "Listen to these two chords: Is this an Authentic or Half Cadence?",
      hint: cad.hint,
      visualHtml: `<div class="audio-stage"><div class="audio-wave">🎧 Cadence Detective</div><p>Tap <strong>Play Sound</strong> and listen: Period (.) or Comma (,)?</p></div>`,
      audioAction: { type: "cadence", chords: cad.chords },
      options: opts,
      answerIndex: opts.indexOf(cad.name),
      explanation: cad.explanation,
    };
  }

  if (levelMode !== "L3-L5" && roll < 0.65) {
    // Audio Chord Quality (L7 Ear Test prep!)
    const transpose = randInt(-3, 4);
    const ch = pick(AUDIO_CHORDS_L7);
    const shifted = ch.midis.map((m) => m + transpose);
    const opts = AUDIO_CHORDS_L7.map((c) => c.name);
    return {
      id: `ach_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      signature: `audio_chord:${ch.name}:${transpose}`,
      gameId: "chord_cadence",
      level: "L6",
      prompt: "Ear Test Warm-Up: Which chord quality do you hear?",
      hint: ch.hint,
      visualHtml: `<div class="audio-stage"><div class="audio-wave">🎹 Chord Ear Test</div><p>Played broken then blocked (just like RCM!)</p></div>`,
      audioAction: { type: "chord", midis: shifted },
      options: opts,
      answerIndex: opts.indexOf(ch.name),
      explanation: `${ch.name}: ${ch.hint}`,
    };
  }

  // Visual Triad / Dom7 Inversion
  const candidates =
    levelMode === "L3-L5"
      ? CHORD_VISUAL_BANK.filter((c) => c.level === "L3-L5")
      : CHORD_VISUAL_BANK;
  const item = pick(candidates);
  const { options, answerIndex } = makeOptions(item.answer, CHORD_VISUAL_POOL);

  return {
    id: `vch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    signature: `vis_chord:${item.answer}`,
    gameId: "chord_cadence",
    level: item.level,
    prompt: "Identify this chord and its position:",
    hint: item.hint,
    visualHtml: renderNotesSVG({ clef: item.clef, notes: item.notes, harmonic: true }),
    audioAction: { type: "chord", midis: item.notes.map((n) => n.midi) },
    options,
    answerIndex,
    explanation: `${item.answer} — ${item.hint}`,
  };
}

// ---------- 4. RHYTHM & TIME SIGNATURE BLASTER ----------
const RHYTHM_BANK = [
  {
    level: "L3-L5",
    prompt: "How many eighth notes equal ONE dotted quarter note?",
    visual: "♩.",
    answer: "3 eighth notes",
    pool: ["2 eighth notes", "3 eighth notes", "4 eighth notes", "6 eighth notes"],
    hint: "A dot adds HALF of the note's value: 2 eighths + 1 eighth = 3!",
    explanation: "Quarter (2 eighths) + dot (1 eighth) = 3 eighth notes.",
  },
  {
    level: "L3-L5",
    prompt: "In 6/8 time, how many DOTTED QUARTER beats are in each measure?",
    visual: "6 / 8",
    answer: "2 beats (Compound Duple)",
    pool: ["2 beats (Compound Duple)", "3 beats (Simple Triple)", "6 beats (Simple)", "4 beats (Compound)"],
    hint: "For compound meters (6, 9, 12 on top), divide the top number by 3!",
    explanation: "6 ÷ 3 = 2 dotted-quarter beats per bar (Compound Duple).",
  },
  {
    level: "L3-L5",
    prompt: "Which time signature is SIMPLE TRIPLE (3 quarter-note beats per bar)?",
    visual: "♩  ♩  ♩",
    answer: "3/4",
    pool: ["3/4", "6/8", "9/8", "2/4"],
    hint: "Simple Triple = top number 3!",
    explanation: "3/4 has 3 quarter-note beats per measure.",
  },
  {
    level: "L3-L5",
    prompt: "In 4/4 time, what single rest fills a measure that already has a half note and a quarter note?",
    visual: "| 𝅗𝅥  ♩  ___ |",
    answer: "Quarter rest (1 beat)",
    pool: ["Quarter rest (1 beat)", "Half rest (2 beats)", "Eighth rest (½ beat)", "Whole rest (4 beats)"],
    hint: "2 + 1 = 3 beats used out of 4.",
    explanation: "4 - 3 = 1 beat remaining → Quarter rest.",
  },
  {
    level: "L6",
    prompt: "How many 32nd notes equal ONE eighth note?",
    visual: "♪ = ? × 32nd",
    answer: "4 thirty-second notes",
    pool: ["2 thirty-second notes", "4 thirty-second notes", "6 thirty-second notes", "8 thirty-second notes"],
    hint: "1 eighth = 2 sixteenths = 4 thirty-seconds!",
    explanation: "Each beam doubles the speed: 8th → 16th (×2) → 32nd (×4).",
  },
  {
    level: "L6",
    prompt: "How many 32nd notes equal ONE quarter note?",
    visual: "♩ = ? × 32nd",
    answer: "8 thirty-second notes",
    pool: ["4 thirty-second notes", "6 thirty-second notes", "8 thirty-second notes", "16 thirty-second notes"],
    hint: "32 ÷ 4 = 8!",
    explanation: "1 quarter = 2 eighths = 4 sixteenths = 8 thirty-second notes.",
  },
  {
    level: "L6",
    prompt: "Which time signature is COMPOUND TRIPLE (3 dotted-quarter beats per bar)?",
    visual: "♩.  ♩.  ♩.",
    answer: "9/8",
    pool: ["3/4", "6/8", "9/8", "12/8"],
    hint: "3 big beats × 3 eighth notes each = 9 on top!",
    explanation: "9/8 = 3 dotted-quarter beats per bar (Compound Triple).",
  },
  {
    level: "L6",
    prompt: "In 12/8 time, what SINGLE rest fills an entire silent measure?",
    visual: "|  ___  | (12/8)",
    answer: "Whole rest",
    pool: ["Whole rest", "Dotted whole rest", "Half rest", "Dotted half rest"],
    hint: "In ANY time signature, a whole rest always means a full silent measure!",
    explanation: "The whole rest represents one full silent bar in any meter (except 4/2).",
  },
  {
    level: "L6",
    prompt: "In 6/8 time, what SINGLE note fills the entire measure?",
    visual: "6/8 = 6 eighth notes",
    answer: "Dotted half note",
    pool: ["Whole note", "Dotted half note", "Half note", "Dotted quarter note"],
    hint: "A half note = 4 eighths; adding a dot (+2 eighths) = 6 eighths!",
    explanation: "Dotted half note = 6 eighth notes = full 6/8 bar.",
  },
];

function genRhythmQuestion(levelMode) {
  const candidates =
    levelMode === "L3-L5"
      ? RHYTHM_BANK.filter((r) => r.level === "L3-L5")
      : levelMode === "L6"
      ? RHYTHM_BANK.filter((r) => r.level === "L6")
      : RHYTHM_BANK;

  const item = pick(candidates);
  const { options, answerIndex } = makeOptions(item.answer, item.pool);

  return {
    id: `rhy_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    signature: `rhythm:${item.prompt}`,
    gameId: "rhythm_blaster",
    level: item.level,
    prompt: item.prompt,
    hint: item.hint,
    visualHtml: `<div class="rhythm-card">${item.visual}</div>`,
    audioAction: null,
    options,
    answerIndex,
    explanation: item.explanation,
  };
}

// ---------- 5. TERMS, SCALE DEGREES & HISTORY ----------
const TERMS_HISTORY_BANK = [
  // L3-L5 terms
  { level: "L3-L5", q: "What does 'Allegretto' mean?", a: "Fairly fast and lively (slower than Allegro)", pool: ["Very slow and broad", "Fairly fast and lively (slower than Allegro)", "Dying away", "Held back / slower"], hint: "'-etto' makes Allegro a little smaller/lighter!" },
  { level: "L3-L5", q: "What does 'Cantabile' mean?", a: "In a singing style", pool: ["In a singing style", "Playfully / joking", "Suddenly loud", "Gradually softer"], hint: "Sounds like 'chant' or 'cantata' (singing)!" },
  { level: "L3-L5", q: "What does 'Dolce' mean?", a: "Sweetly", pool: ["Sweetly", "Lively", "Heavy", "Detached"], hint: "Think of 'dolce' (sweet dessert)!" },
  { level: "L3-L5", q: "What does 'Tenuto' (ten.) mean?", a: "Hold the note for its full value", pool: ["Play very short and detached", "Hold the note for its full value", "Gradually get faster", "Repeat from the beginning"], hint: "Think 'tenacious' — hold onto it!" },
  { level: "L3-L5", q: "What does 'Rallentando' (rall.) mean?", a: "Gradually slowing down", pool: ["Gradually getting louder", "Gradually slowing down", "Return to original speed", "With motion"], hint: "Similar to ritardando!" },
  { level: "L3-L5", q: "What does 'Da Capo' (D.C.) mean?", a: "Go back to the beginning", pool: ["Go back to the sign", "Go back to the beginning", "Jump to the Coda", "Play an octave higher"], hint: "Capo = 'head' (top of the piece)!" },

  // L6 terms, scale degrees & history
  { level: "L6", q: "What is the technical name for Scale Degree IV (4th note)?", a: "Subdominant", pool: ["Supertonic", "Mediant", "Subdominant", "Submediant"], hint: "One step BELOW Dominant (V), or 5 steps down from Tonic!" },
  { level: "L6", q: "What is the technical name for Scale Degree VII (7th note in Major)?", a: "Leading Tone", pool: ["Leading Tone", "Supertonic", "Mediant", "Dominant"], hint: "It 'leads' right up 1 semitone into Tonic (Do)!" },
  { level: "L6", q: "What is the technical name for Scale Degree III (3rd note)?", a: "Mediant", pool: ["Mediant", "Submediant", "Supertonic", "Subdominant"], hint: "Middle note between Tonic (I) and Dominant (V)!" },
  { level: "L6", q: "What does 'Morendo' mean?", a: "Dying away (getting softer and slower)", pool: ["Lively and brisk", "Dying away (getting softer and slower)", "With a sudden accent", "Majestic and stately"], hint: "Think 'mortal' / fading out at the end." },
  { level: "L6", q: "What does 'Rubato' mean?", a: "Flexible tempo (stretching and pulling time expressively)", pool: ["Strict metronome tempo", "Flexible tempo (stretching and pulling time expressively)", "Play two octaves lower", "Very soft"], hint: "Literally 'robbed' time — borrow time here, give it back there!" },
  { level: "L6", q: "What does 'Sforzando' (sfz) mean?", a: "A sudden strong accent", pool: ["Very smooth and connected", "A sudden strong accent", "Gradually faster", "Sweetly"], hint: "'Force' — sudden punch on one note/chord!" },
  { level: "L6", q: "Which Baroque keyboard instrument did J.S. Bach write his Inventions and Brandenburg Concerto No. 5 for?", a: "Harpsichord", pool: ["Harpsichord", "Modern Grand Piano", "Accordion", "Synthesizer"], hint: "The strings are plucked, giving crisp terraced dynamics!" },
  { level: "L6", q: "In RCM Level 6 History, what are the sections of 'Binary Form'?", a: "Two sections: A B", pool: ["Two sections: A B", "Three sections: A B A", "Five sections: A B A C A", "One continuous section"], hint: "Bi- = 2 (like bicycle)!" },
  { level: "L6", q: "Who composed 'Eine kleine Nachtmusik, K 525' (Classical Era)?", a: "W.A. Mozart", pool: ["W.A. Mozart", "J.S. Bach", "L. van Beethoven", "F. Chopin"], hint: "Mozart is one of the giant stars of the Classical Era!" },
  { level: "L6", q: "Which era features 'terraced dynamics' (sudden loud/soft shifts) and polyphonic counterpoint?", a: "Baroque Era", pool: ["Baroque Era", "Classical Era", "Romantic Era", "Modern Era"], hint: "Think J.S. Bach (1600–1750)!" },
];

function genTermsHistoryQuestion(levelMode) {
  const candidates =
    levelMode === "L3-L5"
      ? TERMS_HISTORY_BANK.filter((t) => t.level === "L3-L5")
      : levelMode === "L6"
      ? TERMS_HISTORY_BANK.filter((t) => t.level === "L6")
      : TERMS_HISTORY_BANK;

  const item = pick(candidates);
  const { options, answerIndex } = makeOptions(item.a, item.pool);

  return {
    id: `th_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    signature: `terms:${item.q}`,
    gameId: "terms_history",
    level: item.level,
    prompt: item.q,
    hint: item.hint,
    visualHtml: `<div class="terms-badge">${item.level} · Terms, Degrees & History</div>`,
    audioAction: null,
    options,
    answerIndex,
    explanation: `${item.a} (${item.hint})`,
  };
}

// ---------- 6. ECHO PIANO (PLAYBACK GAME) ----------
const ECHO_MELODIES = [
  {
    level: "L3-L5",
    keyLabel: "C Major",
    tonicChord: [60, 64, 67],
    notes: [
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1.5 },
    ],
    names: ["C", "D", "E", "C"],
    hint: "Starts on Do (C), steps up C–D–E, then skips back to C!",
  },
  {
    level: "L3-L5",
    keyLabel: "C Major",
    tonicChord: [60, 64, 67],
    notes: [
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1.5 },
    ],
    names: ["E", "G", "F", "E", "D"],
    hint: "Starts on Mi (E), skips up to G, then steps straight down E–D!",
  },
  {
    level: "L3-L5",
    keyLabel: "F Major",
    tonicChord: [65, 69, 72],
    notes: [
      { midi: 65, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 70, beats: 1 },
      { midi: 69, beats: 1.5 },
    ],
    names: ["F", "G", "A", "B♭", "A"],
    hint: "Starts on F, walks up to B♭ (watch the black key!), steps back to A.",
  },
  {
    level: "L6",
    keyLabel: "G Major",
    tonicChord: [67, 71, 74],
    notes: [
      { midi: 67, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 66, beats: 1 },
      { midi: 67, beats: 1.5 },
    ],
    names: ["G", "B", "A", "F♯", "G"],
    hint: "Watch the leading tone F♯ right before ending on G!",
  },
  {
    level: "L6",
    keyLabel: "A minor",
    tonicChord: [69, 72, 76],
    notes: [
      { midi: 69, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 68, beats: 1 },
      { midi: 69, beats: 1.5 },
    ],
    names: ["A", "C", "B", "G♯", "A"],
    hint: "A minor! Starts A–C, steps down to G♯ (raised 7th), resolves to A.",
  },
  {
    level: "L6",
    keyLabel: "D minor",
    tonicChord: [62, 65, 69],
    notes: [
      { midi: 62, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 61, beats: 1 },
      { midi: 62, beats: 1.5 },
    ],
    names: ["D", "F", "E", "C♯", "D"],
    hint: "D minor! Skips D–F, steps to E, dips to C♯, lands on D.",
  },
];

function genEchoPianoQuestion(levelMode) {
  const candidates =
    levelMode === "L3-L5"
      ? ECHO_MELODIES.filter((m) => m.level === "L3-L5")
      : levelMode === "L6"
      ? ECHO_MELODIES.filter((m) => m.level === "L6")
      : ECHO_MELODIES;

  const item = pick(candidates);
  return {
    id: `echo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    signature: `echo:${item.keyLabel}:${item.names.join("-")}`,
    gameId: "echo_piano",
    level: item.level,
    prompt: `Echo this ${item.names.length}-note melody in ${item.keyLabel} (Starting note highlighted!):`,
    hint: item.hint,
    visualHtml: `<div class="echo-info">Key: <strong>${item.keyLabel}</strong> · Starting note: <strong>${item.names[0]}</strong></div>`,
    audioAction: { type: "echo", tonicChord: item.tonicChord, notes: item.notes },
    options: [],
    answerIndex: 0,
    echoConfig: {
      expectedMidis: item.notes.map((n) => n.midi),
      noteNames: item.names,
      startMidi: item.notes[0].midi,
    },
    explanation: `Melody notes: ${item.names.join(" – ")} (${item.hint})`,
  };
}

export function generateQuestion(gameId, levelMode = "All") {
  const mode = levelMode === "L7" ? "L6" : levelMode;
  switch (gameId) {
    case "key_sprint":
      return genKeySignatureQuestion(mode);
    case "interval_ninja":
      return genIntervalQuestion(mode);
    case "chord_cadence":
      return genChordCadenceQuestion(mode);
    case "rhythm_blaster":
      return genRhythmQuestion(mode);
    case "terms_history":
      return genTermsHistoryQuestion(mode);
    case "echo_piano":
      return genEchoPianoQuestion(mode);
    default:
      return genKeySignatureQuestion(mode);
  }
}

export function generateQuizSet(gameId, levelMode = "All", count = 8, mistakeVault = []) {
  if (gameId === "mistake_vault") {
    return shuffle(mistakeVault).slice(0, Math.max(1, Math.min(count, mistakeVault.length)));
  }

  const questions = [];
  const seenSignatures = new Set();
  let attempts = 0;

  while (questions.length < count && attempts < count * 8) {
    attempts++;
    const q = generateQuestion(gameId, levelMode);
    if (!seenSignatures.has(q.signature) || attempts > count * 5) {
      seenSignatures.add(q.signature);
      questions.push(q);
    }
  }
  return questions;
}

export function addMistakeToVault(state, question) {
  const vault = state.gamification.mistakeVault || [];
  if (vault.some((m) => m.signature === question.signature)) {
    return state;
  }
  const next = JSON.parse(JSON.stringify(state));
  next.gamification.mistakeVault = [
    ...vault,
    {
      ...question,
      addedAt: new Date().toISOString(),
    },
  ].slice(-40);
  return next;
}

export function removeMistakeFromVault(state, signature) {
  const next = JSON.parse(JSON.stringify(state));
  const before = (next.gamification.mistakeVault || []).length;
  next.gamification.mistakeVault = (next.gamification.mistakeVault || []).filter(
    (m) => m.signature !== signature
  );
  const removed = before - next.gamification.mistakeVault.length;
  if (removed > 0) {
    next.gamification.vaultClearedCount = (next.gamification.vaultClearedCount || 0) + removed;
  }
  return next;
}

export function recordQuizResult(state, gameId, correctCount, totalCount) {
  const next = JSON.parse(JSON.stringify(state));
  const stats = next.gamification.quizStats || {};
  const prev = stats[gameId] || { attempts: 0, correct: 0, total: 0, bestPct: 0 };
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  stats[gameId] = {
    attempts: prev.attempts + 1,
    correct: prev.correct + correctCount,
    total: prev.total + totalCount,
    bestPct: Math.max(prev.bestPct, pct),
    lastPlayedAt: new Date().toISOString(),
  };

  next.gamification.quizStats = stats;
  const bonusXp = correctCount * 5 + (pct >= 80 ? 15 : 0);
  next.gamification.xp = (next.gamification.xp || 0) + bonusXp;
  return { state: next, bonusXp, pct };
}
