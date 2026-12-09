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

export function normalizeEarLevel(levelMode = "All") {
  if (levelMode === "L3-L5") return "L3-L5";
  if (levelMode === "L6") return "L6";
  if (levelMode === "L7") return "L7";
  return "L7"; // "All" trains up through L7
}

const INTERVAL_BANK = {
  m2: {
    id: "m2",
    name: "Minor 2nd",
    st: 1,
    upClue: "'Jaws' shark theme (half-step sneak)",
    downClue: "'Für Elise' / 'Joy to the World' top step",
  },
  M2: {
    id: "M2",
    name: "Major 2nd",
    st: 2,
    upClue: "'Happy Birthday' first step / Do–Re",
    downClue: "'Three Blind Mice' / 'Mary Had a Little Lamb'",
  },
  m3: {
    id: "m3",
    name: "Minor 3rd",
    st: 3,
    upClue: "'Greensleeves' / Brahms 'Lullaby'",
    downClue: "'Hey Jude' / 'Frosty the Snowman'",
  },
  M3: {
    id: "M3",
    name: "Major 3rd",
    st: 4,
    upClue: "'When the Saints' / 'Kumbaya'",
    downClue: "'Swing Low, Sweet Chariot' / Beethoven 5th",
  },
  P4: {
    id: "P4",
    name: "Perfect 4th",
    st: 5,
    upClue: "'Here Comes the Bride' / 'O Canada'",
    downClue: "'Born Free' / 'Eine Kleine Nachtmusik'",
  },
  P5: {
    id: "P5",
    name: "Perfect 5th",
    st: 7,
    upClue: "'Star Wars' / 'Twinkle Twinkle'",
    downClue: "'The Flintstones' / Bach Minuet in G",
  },
  m6: {
    id: "m6",
    name: "Minor 6th",
    st: 8,
    upClue: "'The Entertainer' / Bittersweet wide leap",
    downClue: "'Love Story' opening drop",
  },
  M6: {
    id: "M6",
    name: "Major 6th",
    st: 9,
    upClue: "'My Bonnie Lies Over the Ocean' / NBC chime",
    downClue: "'Nobody Knows the Trouble I've Seen'",
  },
  m7: {
    id: "m7",
    name: "Minor 7th",
    st: 10,
    upClue: "'Somewhere' (West Side Story) / Star Trek theme",
    downClue: "'Watermelon Man' wide drop",
  },
  P8: {
    id: "P8",
    name: "Octave (P8)",
    st: 12,
    upClue: "'Somewhere Over the Rainbow'",
    downClue: "Same letter high-to-low drop!",
  },
};

const INTERVAL_LEVEL_POOLS = {
  "L3-L5": {
    above: ["m3", "M3", "P4", "P5", "P8"],
    below: ["m3", "M3", "P5"],
  },
  L6: {
    above: ["M2", "m3", "M3", "P4", "P5", "m6", "M6", "P8"],
    below: ["m3", "M3", "P4", "P5", "m6", "P8"],
  },
  L7: {
    above: ["m2", "M2", "m3", "M3", "P4", "P5", "m6", "M6", "m7", "P8"],
    below: ["M2", "m3", "M3", "P4", "P5", "m6", "M6", "P8"],
  },
};

const CHORD_TYPES = [
  { id: "maj", name: "Major Triad", intervals: [0, 4, 7], clue: "Sunny, solid, settled sound", minLevel: "L3-L5" },
  { id: "min", name: "Minor Triad", intervals: [0, 3, 7], clue: "Darker, thoughtful, serious colour", minLevel: "L3-L5" },
  { id: "dom7", name: "Dominant 7th (V7)", intervals: [0, 4, 7, 10], clue: "Tense & bluesy — wants to resolve home!", minLevel: "L6" },
  { id: "dim7", name: "Diminished 7th (dim7)", intervals: [0, 3, 6, 9], clue: "Spooky, suspenseful mystery chord!", minLevel: "L7" },
];

function getChordsForLevel(earLevel) {
  if (earLevel === "L3-L5") return CHORD_TYPES.slice(0, 2);
  if (earLevel === "L6") return CHORD_TYPES.slice(0, 3);
  return CHORD_TYPES;
}

const PROGRESSIONS_BANK = [
  {
    id: "I-V-I",
    name: "I – V – I",
    levels: ["L3-L5", "L6"],
    clue: "Home → Bold Dominant tension → crisp resolution home.",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 7, r + 11, r + 14],
      [r, r + 4, r + 7],
    ],
  },
  {
    id: "I-IV-I",
    name: "I – IV – I",
    levels: ["L3-L5", "L6"],
    clue: "Home → Soft 'Amen' lift → warm Plagal return home.",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 5, r + 9, r + 12],
      [r, r + 4, r + 7],
    ],
  },
  {
    id: "I-IV-V-I",
    name: "I – IV – V – I",
    levels: ["L6", "L7"],
    clue: "4-chord journey: Home → Subdominant → Dominant → Home!",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 5, r + 9, r + 12],
      [r + 7, r + 11, r + 14],
      [r, r + 4, r + 7],
    ],
  },
  {
    id: "I-IV-V7-I",
    name: "I – IV – V7 – I",
    levels: ["L7"],
    clue: "4 chords with crunchy Dominant 7th spice on chord #3!",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 5, r + 9, r + 12],
      [r - 5, r - 1, r + 2, r + 5],
      [r, r + 4, r + 7],
    ],
  },
  {
    id: "I-V-vi",
    name: "I – V – vi (Deceptive)",
    levels: ["L7"],
    clue: "Sounds like it will go home to I, then surprises onto minor vi!",
    build: (r) => [
      [r, r + 4, r + 7],
      [r + 7, r + 11, r + 14],
      [r + 9, r + 12, r + 16],
    ],
  },
  {
    id: "i-iv-V-i",
    name: "i – iv – V – i (Minor)",
    levels: ["L7"],
    clue: "Minor home → Minor iv → bright Major V → dark Minor home!",
    build: (r) => [
      [r, r + 3, r + 7],
      [r + 5, r + 8, r + 12],
      [r + 7, r + 11, r + 14],
      [r, r + 3, r + 7],
    ],
  },
];

function buildIntervalQuestion(earLevel, direction, idx) {
  const poolKey = direction === "down" ? "below" : "above";
  const poolKeys = INTERVAL_LEVEL_POOLS[earLevel][poolKey];
  const pool = poolKeys.map((k) => INTERVAL_BANK[k]);
  const target = pick(pool);
  const distractors = shuffle(pool.filter((x) => x.id !== target.id)).slice(0, Math.min(3, pool.length - 1));
  const choices = shuffle([target, ...distractors]);

  const baseRoot = pick([60, 62, 64, 65, 67, 69]);
  const topRoot = pick([67, 69, 71, 72, 74]);
  const midi1 = direction === "up" ? baseRoot : topRoot;
  const midi2 = direction === "up" ? baseRoot + target.st : topRoot - target.st;
  const dirLabel = direction === "up" ? "Ascending ↗" : "Descending ↘";
  const clueText = direction === "up" ? target.upClue : target.downClue;

  return {
    id: `ear_int_${earLevel}_${direction}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    kind: `Interval (${dirLabel})`,
    direction,
    prompt:
      direction === "up"
        ? "Hear the two notes going UP. Which interval above is this?"
        : "Hear the two notes going DOWN. Which interval below is this?",
    clue: clueText,
    options: choices.map((c) => c.name),
    answerIndex: choices.findIndex((c) => c.id === target.id),
    audioType: "interval",
    audioPayload: [midi1, midi2],
    explanation: `${target.name} (${dirLabel}, ${target.st} semitones): ${clueText}.`,
  };
}

export function generateEarBattleSet(levelMode = "L6", count = 8) {
  const earLevel = normalizeEarLevel(levelMode);
  const roots = [60, 62, 64, 65, 67, 58];
  const chords = getChordsForLevel(earLevel);
  const progs = PROGRESSIONS_BANK.filter((p) => p.levels.includes(earLevel));
  const questions = [];

  for (let i = 0; i < count; i++) {
    const mod = i % 3;
    const root = pick(roots);

    if (mod === 0) {
      const target = pick(chords);
      const midis = target.intervals.map((iv) => root + iv);
      const options = chords.map((c) => c.name);
      questions.push({
        id: `ear_chord_${earLevel}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        kind: `${earLevel} Chord Colour`,
        prompt: "Listen to this chord (broken then blocked). Which chord quality matches?",
        clue: target.clue,
        options,
        answerIndex: options.indexOf(target.name),
        audioType: "chord",
        audioPayload: midis,
        explanation: `${target.name}: ${target.clue}.`,
      });
    } else if (mod === 1) {
      const dir = i % 2 === 1 ? "down" : "up";
      questions.push(buildIntervalQuestion(earLevel, dir, i));
    } else {
      const target = pick(progs);
      const options = progs.map((p) => p.name);
      questions.push({
        id: `ear_prog_${earLevel}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        kind: `${earLevel} Progression`,
        prompt: "Listen closely to the chord sequence. Which Roman numeral progression matches?",
        clue: target.clue,
        options,
        answerIndex: options.indexOf(target.name),
        audioType: "progression",
        audioPayload: target.build(root),
        explanation: `${target.name} — ${target.clue}`,
      });
    }
  }

  return shuffle(questions);
}

export function generateIntervalDojoSet(levelMode = "L6", directionMode = "mix", count = 8) {
  const earLevel = normalizeEarLevel(levelMode);
  const questions = [];
  for (let i = 0; i < count; i++) {
    const dir =
      directionMode === "up"
        ? "up"
        : directionMode === "down"
        ? "down"
        : i % 2 === 0
        ? "up"
        : "down";
    questions.push(buildIntervalQuestion(earLevel, dir, i));
  }
  return shuffle(questions);
}

const RHYTHM_CLAPBACK_BANK = [
  // L3-L5: Simple 4/4 & 3/4
  {
    id: "rc_35_44_a",
    level: "L3-L5",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩   ♩   ♫   ♩",
    counts: "1  2  3-&  4",
    events: [{ beats: 1 }, { beats: 1 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Count '1  2  3-&  4' — a pair of eighths sits cleanly on beat 3!",
  },
  {
    id: "rc_35_44_b",
    level: "L3-L5",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♫   ♩   ♫   ♩",
    counts: "1-&  2  3-&  4",
    events: [{ beats: 0.5 }, { beats: 0.5 }, { beats: 1 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Two eighth-pairs on beats 1 and 3: '1-&  2  3-&  4'!",
  },
  {
    id: "rc_35_44_c",
    level: "L3-L5",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩.   ♪   𝅗𝅥",
    counts: "1 (2) &  3–4",
    events: [{ beats: 1.5 }, { beats: 0.5 }, { beats: 2 }],
    tip: "Long dotted quarter holds through beat 2, quick '&', then a 2-beat half note!",
  },
  {
    id: "rc_35_44_d",
    level: "L3-L5",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩   𝄽   ♫   ♩",
    counts: "1  (rest)  3-&  4",
    events: [{ beats: 1 }, { beats: 1, rest: true }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Watch beat 2 — silence (quarter rest) right after beat 1!",
  },
  {
    id: "rc_35_34_a",
    level: "L3-L5",
    timeSig: "3/4",
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    visual: "♩   ♫   ♩",
    counts: "1  2-&  3",
    events: [{ beats: 1 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Waltz 3/4 feel: '1  2-&  3'.",
  },
  {
    id: "rc_35_34_b",
    level: "L3-L5",
    timeSig: "3/4",
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    visual: "♫   ♩   ♩",
    counts: "1-&  2  3",
    events: [{ beats: 0.5 }, { beats: 0.5 }, { beats: 1 }, { beats: 1 }],
    tip: "Quick eighth-note start on '1-&', then two steady quarters!",
  },
  {
    id: "rc_35_34_c",
    level: "L3-L5",
    timeSig: "3/4",
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    visual: "𝅗𝅥   ♩",
    counts: "1–2  3",
    events: [{ beats: 2 }, { beats: 1 }],
    tip: "Hold the half note for beats 1–2, then step on beat 3.",
  },
  {
    id: "rc_35_34_d",
    level: "L3-L5",
    timeSig: "3/4",
    tempoBpm: 96,
    countInBeats: 3,
    beatUnit: 1,
    visual: "♩.   ♪   ♩",
    counts: "1 (2) &  3",
    events: [{ beats: 1.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Long-short dotted quarter + eighth, ending on beat 3!",
  },

  // L6: Compound 6/8 + L6 4/4
  {
    id: "rc_6_68_a",
    level: "L6",
    timeSig: "6/8",
    tempoBpm: 96,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♩.   ♪♪♪",
    counts: "1–2–3  4-5-6",
    events: [{ beats: 1.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }],
    tip: "6/8 skips in twos! Big dotted-quarter on beat 1, then three fast eighths (4-5-6)!",
  },
  {
    id: "rc_6_68_b",
    level: "L6",
    timeSig: "6/8",
    tempoBpm: 96,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♪♪♪   ♩.",
    counts: "1-2-3  4–5–6",
    events: [{ beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1.5 }],
    tip: "Three quick eighths first (1-2-3), landing on a long dotted quarter (4-5-6)!",
  },
  {
    id: "rc_6_68_c",
    level: "L6",
    timeSig: "6/8",
    tempoBpm: 96,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♩ ♪   ♩ ♪",
    counts: "1-2  3  |  4-5  6",
    events: [{ beats: 1 }, { beats: 0.5 }, { beats: 1 }, { beats: 0.5 }],
    tip: "Trotting 6/8 gallop: LONG-short, LONG-short (1-2  3, 4-5  6)!",
  },
  {
    id: "rc_6_68_d",
    level: "L6",
    timeSig: "6/8",
    tempoBpm: 96,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♩ ♪   ♪♪♪",
    counts: "1-2  3  |  4-5-6",
    events: [{ beats: 1 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }],
    tip: "Gallop on the first beat (1-2  3), then 3 even eighths (4-5-6)!",
  },
  {
    id: "rc_6_44_a",
    level: "L6",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩   ♩.   ♪   ♩",
    counts: "1  2 (3) &  4",
    events: [{ beats: 1 }, { beats: 1.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Beat 1 steady, then dotted quarter across beat 2–3 before '& 4'!",
  },
  {
    id: "rc_6_44_b",
    level: "L6",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♫   ♫   ♩.   ♪",
    counts: "1-&  2-&  3 (4) &",
    events: [{ beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1.5 }, { beats: 0.5 }],
    tip: "Four running eighths at the start, then dotted quarter into final '&'!",
  },
  {
    id: "rc_6_44_c",
    level: "L6",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "𝅗𝅥   ♫   ♫",
    counts: "1–2  3-&  4-&",
    events: [{ beats: 2 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }],
    tip: "Hold the half note on 1–2, then four quick eighths on 3-& 4-&!",
  },
  {
    id: "rc_6_44_d",
    level: "L6",
    timeSig: "4/4",
    tempoBpm: 92,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩   ♪ ♩ ♪   ♩",
    counts: "1  2  &-3  &  4",
    events: [{ beats: 1 }, { beats: 0.5 }, { beats: 1 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Syncopated middle! 'Short–LONG–short' between beats 2 and 3!",
  },

  // L7: Syncopation, 16ths & Compound 6/8
  {
    id: "rc_7_44_a",
    level: "L7",
    timeSig: "4/4",
    tempoBpm: 88,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩   ♬   ♫   ♩",
    counts: "1  2-e-&-a  3-&  4",
    events: [
      { beats: 1 },
      { beats: 0.25 },
      { beats: 0.25 },
      { beats: 0.25 },
      { beats: 0.25 },
      { beats: 0.5 },
      { beats: 0.5 },
      { beats: 1 },
    ],
    tip: "Listen for the 4 lightning-fast 16th notes ('2-e-&-a') on beat 2!",
  },
  {
    id: "rc_7_44_b",
    level: "L7",
    timeSig: "4/4",
    tempoBpm: 88,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♬   ♩   ♩   ♫",
    counts: "1-e-&-a  2  3  4-&",
    events: [
      { beats: 0.25 },
      { beats: 0.25 },
      { beats: 0.25 },
      { beats: 0.25 },
      { beats: 1 },
      { beats: 1 },
      { beats: 0.5 },
      { beats: 0.5 },
    ],
    tip: "Starts right away with 4 fast 16ths ('1-e-&-a'), then steady quarters!",
  },
  {
    id: "rc_7_44_c",
    level: "L7",
    timeSig: "4/4",
    tempoBpm: 88,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♪ ♩ ♪   ♫   ♩",
    counts: "1  &-2  &  3-&  4",
    events: [{ beats: 0.5 }, { beats: 1 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Syncopation right on beat 1 ('short–LONG–short'), then 3-& 4!",
  },
  {
    id: "rc_7_44_d",
    level: "L7",
    timeSig: "4/4",
    tempoBpm: 88,
    countInBeats: 4,
    beatUnit: 1,
    visual: "♩   ♪. 𝅘𝅥𝅰   ♫   ♩",
    counts: "1  2--a  3-&  4",
    events: [{ beats: 1 }, { beats: 0.75 }, { beats: 0.25 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Snappy dotted-eighth + 16th ('LONG-a!') on beat 2 into '3-& 4'!",
  },
  {
    id: "rc_7_68_a",
    level: "L7",
    timeSig: "6/8",
    tempoBpm: 92,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♪ ♩   ♪ ♩",
    counts: "1  2-3  |  4  5-6",
    events: [{ beats: 0.5 }, { beats: 1 }, { beats: 0.5 }, { beats: 1 }],
    tip: "Reversed compound swing: 'short-LONG, short-LONG'!",
  },
  {
    id: "rc_7_68_b",
    level: "L7",
    timeSig: "6/8",
    tempoBpm: 92,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♩.   ♪. 𝅘𝅥𝅰 ♪",
    counts: "1–2–3  |  4-a-5  6",
    events: [{ beats: 1.5 }, { beats: 0.75 }, { beats: 0.25 }, { beats: 0.5 }],
    tip: "Dotted quarter hold, then a snappy dotted-8th/16th skip into beat 6!",
  },
  {
    id: "rc_7_68_c",
    level: "L7",
    timeSig: "6/8",
    tempoBpm: 92,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♪ ♬ ♪   ♩.",
    counts: "1  2-&  3  |  4–5–6",
    events: [{ beats: 0.5 }, { beats: 0.25 }, { beats: 0.25 }, { beats: 0.5 }, { beats: 1.5 }],
    tip: "Little 16th-note ripple tucked inside beat 1 before the long dotted quarter!",
  },
  {
    id: "rc_7_68_d",
    level: "L7",
    timeSig: "6/8",
    tempoBpm: 92,
    countInBeats: 2,
    beatUnit: 1.5,
    visual: "♪ ♩   ♪♪♪",
    counts: "1  2-3  |  4-5-6",
    events: [{ beats: 0.5 }, { beats: 1 }, { beats: 0.5 }, { beats: 0.5 }, { beats: 0.5 }],
    tip: "Short-LONG first group ('1  2-3'), then three even eighths ('4-5-6')!",
  },
];

export function generateRhythmClapbackSet(levelMode = "L6", count = 6) {
  const earLevel = normalizeEarLevel(levelMode);
  const pool = RHYTHM_CLAPBACK_BANK.filter((p) => p.level === earLevel);
  const targets = shuffle(pool).slice(0, count);

  return targets.map((target, idx) => {
    const sameSigPool = pool.filter((p) => p.id !== target.id && p.timeSig === target.timeSig);
    const distractors = shuffle(
      sameSigPool.length >= 3 ? sameSigPool : pool.filter((p) => p.id !== target.id)
    ).slice(0, 3);
    const choices = shuffle([target, ...distractors]);

    return {
      id: `clap_${earLevel}_${idx}_${target.id}`,
      targetId: target.id,
      timeSig: target.timeSig,
      tempoBpm: target.tempoBpm,
      countInBeats: target.countInBeats,
      beatUnit: target.beatUnit,
      events: target.events,
      counts: target.counts,
      visual: target.visual,
      tip: target.tip,
      choices: choices.map((c) => ({ id: c.id, visual: c.visual, counts: c.counts })),
      answerIndex: choices.findIndex((c) => c.id === target.id),
    };
  });
}

// All MIDI notes strictly inside [55..79] (G3..G5) for the 2-octave interactive piano
const MELODY_PLAYBACK_BANK = [
  // L3-L5 (4-note phrases)
  {
    id: "mp_35_c",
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
    hint: "Steps up C–D–E, then skips straight back home to C!",
  },
  {
    id: "mp_35_g",
    level: "L3-L5",
    keyLabel: "G Major",
    tonicChord: [67, 71, 74],
    notes: [
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 67, beats: 1.5 },
    ],
    names: ["G", "A", "B", "G"],
    hint: "Starts on G4, walks up G–A–B, returns to G!",
  },
  {
    id: "mp_35_f",
    level: "L3-L5",
    keyLabel: "F Major",
    tonicChord: [65, 69, 72],
    notes: [
      { midi: 65, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1.5 },
    ],
    names: ["F", "A", "G", "F"],
    hint: "Major 3rd skip F up to A, then steps gently down A–G–F!",
  },
  {
    id: "mp_35_am",
    level: "L3-L5",
    keyLabel: "A minor",
    tonicChord: [69, 72, 76],
    notes: [
      { midi: 69, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1.5 },
    ],
    names: ["A", "C", "B", "A"],
    hint: "Sad Minor 3rd skip A–C, steps down through B to A!",
  },
  {
    id: "mp_35_d",
    level: "L3-L5",
    keyLabel: "D Major",
    tonicChord: [62, 66, 69],
    notes: [
      { midi: 62, beats: 1 },
      { midi: 66, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1.5 },
    ],
    names: ["D", "F♯", "E", "D"],
    hint: "Bright D up to F♯ (black key!), steps E–D home!",
  },

  // L6 (5-note melodies)
  {
    id: "mp_6_c",
    level: "L6",
    keyLabel: "C Major",
    tonicChord: [60, 64, 67],
    notes: [
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1.5 },
    ],
    names: ["C", "E", "G", "F", "E"],
    hint: "Broken tonic chord C–E–G, then steps down G–F–E!",
  },
  {
    id: "mp_6_g",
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
    hint: "Skips G–B, dips to leading-tone F♯, resolves to G!",
  },
  {
    id: "mp_6_am",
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
    hint: "Harmonic minor alert! Drops down to raised 7th G♯ before A!",
  },
  {
    id: "mp_6_dm",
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
    hint: "D–F minor skip, steps down to E, leading-tone C♯, then D!",
  },
  {
    id: "mp_6_f",
    level: "L6",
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
    hint: "Walks cleanly up F–G–A–B♭ and settles back on A!",
  },
  {
    id: "mp_6_em",
    level: "L6",
    keyLabel: "E minor",
    tonicChord: [64, 67, 71],
    notes: [
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 66, beats: 1 },
      { midi: 63, beats: 1 },
      { midi: 64, beats: 1.5 },
    ],
    names: ["E", "G", "F♯", "D♯", "E"],
    hint: "Uses both F♯ (key sig) and raised leading tone D♯ right below E!",
  },

  // L7 (6-note melodies with 4th/5th leaps & chromatic leading tones)
  {
    id: "mp_7_d",
    level: "L7",
    keyLabel: "D Major",
    tonicChord: [62, 66, 69],
    notes: [
      { midi: 62, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 0.75 },
      { midi: 66, beats: 0.75 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1.5 },
    ],
    names: ["D", "A", "G", "F♯", "E", "D"],
    hint: "Big Perfect 5th leap right from D up to A, then cascades down the scale!",
  },
  {
    id: "mp_7_bb",
    level: "L7",
    keyLabel: "B♭ Major",
    tonicChord: [58, 62, 65],
    notes: [
      { midi: 58, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 63, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 58, beats: 1.5 },
    ],
    names: ["B♭", "D", "F", "E♭", "D", "B♭"],
    hint: "B♭ Major arpeggio up (B♭–D–F), touches E♭, walks back to B♭!",
  },
  {
    id: "mp_7_gm",
    level: "L7",
    keyLabel: "G minor",
    tonicChord: [67, 70, 74],
    notes: [
      { midi: 67, beats: 1 },
      { midi: 70, beats: 1 },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 70, beats: 1 },
      { midi: 67, beats: 1.5 },
    ],
    names: ["G", "B♭", "D", "C", "B♭", "G"],
    hint: "Climbs the G minor chord G–B♭–D, steps down C–B♭, drops to G!",
  },
  {
    id: "mp_7_g",
    level: "L7",
    keyLabel: "G Major",
    tonicChord: [67, 71, 74],
    notes: [
      { midi: 67, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 66, beats: 1 },
      { midi: 67, beats: 1.5 },
    ],
    names: ["G", "C", "B", "A", "F♯", "G"],
    hint: "Starts with a Perfect 4th leap G → C, walks down to F♯, ends on G!",
  },
  {
    id: "mp_7_bm",
    level: "L7",
    keyLabel: "B minor",
    tonicChord: [59, 62, 66],
    notes: [
      { midi: 59, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 66, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 61, beats: 1.5 },
    ],
    names: ["B", "D", "F♯", "E", "D", "C♯"],
    hint: "Climbs B–D–F♯, walks down E–D, lands on half-cadence C♯!",
  },
  {
    id: "mp_7_f",
    level: "L7",
    keyLabel: "F Major",
    tonicChord: [65, 69, 72],
    notes: [
      { midi: 65, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 70, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1.5 },
    ],
    names: ["F", "C", "B♭", "A", "G", "F"],
    hint: "Starts with a bold Perfect 5th jump F → C, then walks straight down!",
  },
];

export function generateMelodyPlaybackSet(levelMode = "L6", count = 6) {
  const earLevel = normalizeEarLevel(levelMode);
  const pool = MELODY_PLAYBACK_BANK.filter((m) => m.level === earLevel);
  const selected = [];
  let bag = shuffle(pool);
  while (selected.length < count) {
    if (bag.length === 0) bag = shuffle(pool);
    const nextItem = bag.pop();
    selected.push({
      ...nextItem,
      expectedMidis: nextItem.notes.map((n) => n.midi),
      startMidi: nextItem.notes[0].midi,
    });
  }
  return selected;
}
