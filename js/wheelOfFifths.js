export const WHEEL_SLICES = [
  {
    idx: 0,
    clockLabel: "12:00",
    major: "C Major",
    minor: "A minor",
    shortMajor: "C",
    shortMinor: "Am",
    sharps: 0,
    flats: 0,
    rimLabel: "0",
    accidentalsText: "Zero sharps, zero flats (all white keys!)",
    side: "top",
    majorMidis: [60, 64, 67, 72],
    minorMidis: [57, 60, 64, 69],
    storyTip: "12 o'clock is Home Base! C Major & A minor need zero sharps and zero flats.",
  },
  {
    idx: 1,
    clockLabel: "1:00",
    major: "G Major",
    minor: "E minor",
    shortMajor: "G",
    shortMinor: "Em",
    sharps: 1,
    flats: 0,
    rimLabel: "1♯",
    accidentalsText: "1 sharp: F♯",
    side: "sharp",
    majorMidis: [67, 71, 74, 79],
    minorMidis: [64, 67, 71, 76],
    storyTip: "Jump 1 step clockwise (a Perfect 5th up from C → G) and add your first sharp: Father (F♯)!",
  },
  {
    idx: 2,
    clockLabel: "2:00",
    major: "D Major",
    minor: "B minor",
    shortMajor: "D",
    shortMinor: "Bm",
    sharps: 2,
    flats: 0,
    rimLabel: "2♯",
    accidentalsText: "2 sharps: F♯, C♯",
    side: "sharp",
    majorMidis: [62, 66, 69, 74],
    minorMidis: [59, 62, 66, 71],
    storyTip: "Up a 5th from G → D! Keep F♯ and add Charles (C♯).",
  },
  {
    idx: 3,
    clockLabel: "3:00",
    major: "A Major",
    minor: "F♯ minor",
    shortMajor: "A",
    shortMinor: "F♯m",
    sharps: 3,
    flats: 0,
    rimLabel: "3♯",
    accidentalsText: "3 sharps: F♯, C♯, G♯",
    side: "sharp",
    majorMidis: [69, 73, 76, 81],
    minorMidis: [66, 69, 73, 78],
    storyTip: "3 o'clock = 3 sharps! Father (F♯), Charles (C♯), Goes (G♯).",
  },
  {
    idx: 4,
    clockLabel: "4:00",
    major: "E Major",
    minor: "C♯ minor",
    shortMajor: "E",
    shortMinor: "C♯m",
    sharps: 4,
    flats: 0,
    rimLabel: "4♯",
    accidentalsText: "4 sharps: F♯, C♯, G♯, D♯",
    side: "sharp",
    majorMidis: [64, 68, 71, 76],
    minorMidis: [61, 64, 68, 73],
    storyTip: "4 o'clock = 4 sharps! Down (D♯) joins the team.",
  },
  {
    idx: 5,
    clockLabel: "5:00",
    major: "B Major",
    minor: "G♯ minor",
    shortMajor: "B",
    shortMinor: "G♯m",
    sharps: 5,
    flats: 0,
    rimLabel: "5♯",
    accidentalsText: "5 sharps: F♯, C♯, G♯, D♯, A♯",
    side: "sharp",
    majorMidis: [59, 63, 66, 71],
    minorMidis: [68, 71, 75, 80],
    storyTip: "5 o'clock = 5 sharps! Father Charles Goes Down And (A♯).",
  },
  {
    idx: 6,
    clockLabel: "6:00",
    major: "F♯ / G♭ Major",
    minor: "D♯m / E♭m",
    shortMajor: "F♯/G♭",
    shortMinor: "D♯m/E♭m",
    sharps: 6,
    flats: 6,
    rimLabel: "6♯/♭",
    accidentalsText: "6 sharps (F♯–E♯) OR 6 flats (B♭–C♭) — Enharmonic Twins!",
    side: "bottom",
    majorMidis: [66, 70, 73, 78],
    minorMidis: [63, 66, 70, 75],
    storyTip: "6 o'clock is where the Sharp Side and Flat Side meet! F♯ and G♭ play the exact same piano keys.",
  },
  {
    idx: 7,
    clockLabel: "7:00",
    major: "D♭ Major",
    minor: "B♭ minor",
    shortMajor: "D♭",
    shortMinor: "B♭m",
    sharps: 0,
    flats: 5,
    rimLabel: "5♭",
    accidentalsText: "5 flats: B♭, E♭, A♭, D♭, G♭",
    side: "flat",
    majorMidis: [61, 65, 68, 73],
    minorMidis: [58, 61, 65, 70],
    storyTip: "On the Flat Side, turning clockwise REDUCES flats — turning counter-clockwise ADDS flats! Here are 5 flats.",
  },
  {
    idx: 8,
    clockLabel: "8:00",
    major: "A♭ Major",
    minor: "F minor",
    shortMajor: "A♭",
    shortMinor: "Fm",
    sharps: 0,
    flats: 4,
    rimLabel: "4♭",
    accidentalsText: "4 flats: B♭, E♭, A♭, D♭",
    side: "flat",
    majorMidis: [68, 72, 75, 80],
    minorMidis: [65, 68, 72, 77],
    storyTip: "4 flats = B-E-A-D! Look: 2nd-to-last flat is A♭ → A♭ Major.",
  },
  {
    idx: 9,
    clockLabel: "9:00",
    major: "E♭ Major",
    minor: "C minor",
    shortMajor: "E♭",
    shortMinor: "Cm",
    sharps: 0,
    flats: 3,
    rimLabel: "3♭",
    accidentalsText: "3 flats: B♭, E♭, A♭",
    side: "flat",
    majorMidis: [63, 67, 70, 75],
    minorMidis: [60, 63, 67, 72],
    storyTip: "9 o'clock = 3 steps left from 12:00 → 3 flats! E♭ Major & C minor.",
  },
  {
    idx: 10,
    clockLabel: "10:00",
    major: "B♭ Major",
    minor: "G minor",
    shortMajor: "B♭",
    shortMinor: "Gm",
    sharps: 0,
    flats: 2,
    rimLabel: "2♭",
    accidentalsText: "2 flats: B♭, E♭",
    side: "flat",
    majorMidis: [58, 62, 65, 70],
    minorMidis: [67, 70, 74, 79],
    storyTip: "2 steps left from 12:00 → 2 flats! B♭ Major & G minor.",
  },
  {
    idx: 11,
    clockLabel: "11:00",
    major: "F Major",
    minor: "D minor",
    shortMajor: "F",
    shortMinor: "Dm",
    sharps: 0,
    flats: 1,
    rimLabel: "1♭",
    accidentalsText: "1 flat: B♭",
    side: "flat",
    majorMidis: [65, 69, 72, 77],
    minorMidis: [62, 65, 69, 74],
    storyTip: "Turn 1 step LEFT (down a 5th from C → F) and add your very first flat: Battle (B♭)!",
  },
];

function polarToXY(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function ringSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const p1 = polarToXY(cx, cy, rOuter, startDeg);
  const p2 = polarToXY(cx, cy, rOuter, endDeg);
  const p3 = polarToXY(cx, cy, rInner, endDeg);
  const p4 = polarToXY(cx, cy, rInner, startDeg);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
}

export function renderWheelSVG({ selectedIdx = 0, mode = "clock", foundIdxs = [] } = {}) {
  const cx = 260;
  const cy = 260;
  const rRim = 224;
  const rMid = 156;
  const rInner = 92;
  const foundSet = new Set(foundIdxs);
  const isChallenge = mode === "challenge";

  let wedgesSvg = "";

  WHEEL_SLICES.forEach((slice, i) => {
    const centerDeg = -90 + i * 30;
    const startDeg = centerDeg - 15;
    const endDeg = centerDeg + 15;
    const isSel = !isChallenge && i === selectedIdx;
    const isFound = isChallenge && foundSet.has(i);

    let outerFill = "#f8f7f4";
    if (slice.side === "top") outerFill = "#fef3c7";
    else if (slice.side === "sharp") outerFill = "#ecfdf5";
    else if (slice.side === "flat") outerFill = "#eff6ff";
    else if (slice.side === "bottom") outerFill = "#f3e8ff";

    let innerFill = "#ffffff";

    if (isSel || isFound) {
      outerFill = "#81b64c";
      innerFill = mode === "twins" ? "#81b64c" : "#d9f99d";
    } else if (mode === "twins") {
      innerFill = "#fef3c7";
    }

    const outerPath = ringSectorPath(cx, cy, rMid, rRim, startDeg, endDeg);
    const innerPath = ringSectorPath(cx, cy, rInner, rMid, startDeg, endDeg);
    const outerPos = polarToXY(cx, cy, (rMid + rRim) / 2, centerDeg);
    const innerPos = polarToXY(cx, cy, (rInner + rMid) / 2, centerDeg);
    const rimPos = polarToXY(cx, cy, rRim + 18, centerDeg);

    const outerTextColor = isSel || isFound ? "#ffffff" : "#262421";
    const innerTextColor = isSel || isFound ? "#14532d" : "#475569";

    wedgesSvg += `
      <g class="wheel-wedge ${isSel ? "is-selected" : ""}" data-wheel-slice="${i}" role="button" tabindex="0" aria-label="${slice.major} / ${slice.minor}">
        <path d="${outerPath}" fill="${outerFill}" stroke="${isSel ? "#262421" : "#cbd5e1"}" stroke-width="${isSel ? "3.2" : "1.8"}"/>
        <path d="${innerPath}" fill="${innerFill}" stroke="${isSel ? "#262421" : "#cbd5e1"}" stroke-width="${isSel ? "2.8" : "1.6"}"/>
        <text x="${outerPos.x}" y="${outerPos.y + 7}" text-anchor="middle" font-size="${slice.shortMajor.length > 3 ? "15.5" : "21"}" font-weight="900" fill="${outerTextColor}">${slice.shortMajor}</text>
        <text x="${innerPos.x}" y="${innerPos.y + 5}" text-anchor="middle" font-size="${slice.shortMinor.length > 4 ? "11.5" : "15"}" font-weight="800" fill="${innerTextColor}">${slice.shortMinor}</text>
        ${
          !isChallenge
            ? `<text x="${rimPos.x}" y="${rimPos.y + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#475569">${slice.rimLabel}</text>`
            : ""
        }
      </g>
    `;
  });

  const activeSlice = WHEEL_SLICES[selectedIdx] || WHEEL_SLICES[0];
  const hubTop = isChallenge ? "TAP A" : activeSlice.rimLabel;
  const hubMain = isChallenge ? "SLICE!" : activeSlice.shortMajor;
  const hubSub = isChallenge ? `${foundSet.size}/5 Found` : activeSlice.shortMinor;

  return `
    <svg class="wheel-svg" width="520" height="520" viewBox="0 0 520 520" role="img" aria-label="Interactive Wheel of Fifths">
      <circle cx="${cx}" cy="${cy}" r="254" fill="#ffffff" stroke="#dddad3" stroke-width="2.5"/>
      ${wedgesSvg}
      <circle cx="${cx}" cy="${cy}" r="${rInner - 3}" fill="#262421" stroke="#5d8a32" stroke-width="4"/>
      <text x="${cx}" y="${cy - 24}" text-anchor="middle" font-size="17" font-weight="800" fill="#a3e635">${hubTop}</text>
      <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="${hubMain.length > 3 ? "21" : "28"}" font-weight="900" fill="#ffffff">${hubMain}</text>
      <text x="${cx}" y="${cy + 36}" text-anchor="middle" font-size="${hubSub.length > 6 ? "14" : "17"}" font-weight="800" fill="#c3c2bf">${hubSub}</text>
    </svg>
  `.trim();
}

export const WHEEL_OF_FIFTHS_LESSON = {
  weekId: "wheel_of_fifths",
  levelTag: "Masterclass",
  title: "The Wheel of Fifths",
  bookPointer: "Celebrate Theory L6 · Circle of Fifths",
  bookSkipLabel: "Finish Wheel of Fifths Masterclass",
  steps: [
    {
      id: "wof_s1",
      type: "wheel_lab",
      mode: "clock",
      label: "Sharp Side",
      title: "1. Meet the Music Clock: Turn Right for Sharps!",
      coachText:
        "Think of the Wheel of Fifths like a giant clock! Start at 12 o'clock (C Major = 0 sharps). Every time you step 1 hour CLOCKWISE, you jump up 5 notes (a Perfect 5th) and add ONE sharp!",
      trick: "Clockwise = +5 notes up & +1 sharp! Watch them stack in Father Charles Goes Down And order!",
      initialIdx: 1,
    },
    {
      id: "wof_s2",
      type: "wheel_lab",
      mode: "flats",
      label: "Flat Side",
      title: "2. Turn Left for Flats & Meet 6 O'Clock!",
      coachText:
        "Start at 12 o'clock (C) and turn LEFT (counter-clockwise) instead! Each step left goes DOWN a 5th (C → F → B♭ → E♭ → A♭ → D♭) and adds ONE flat. At 6 o'clock, both sides collide in Enharmonic Twins (F♯ = G♭)!",
      trick: "Turn Left = +1 flat in B-E-A-D-G order! Notice how 9 o'clock is 3 steps left from 12 = 3 flats!",
      initialIdx: 11,
    },
    {
      id: "wof_s3",
      type: "wheel_lab",
      mode: "twins",
      label: "Minor Twins",
      title: "3. The Inner Ring: Relative Minor Twins!",
      coachText:
        "Every Major slice on the outside ring has a Relative Minor twin sitting right underneath it on the inside ring! They share the EXACT SAME key signature — tap any slice to hear Major then Minor!",
      trick: "To jump from the outer ring (Major) to the inner ring (Minor), count 3 semitones DOWN on the piano!",
      initialIdx: 0,
    },
    {
      id: "wof_s4",
      type: "wheel_lab",
      mode: "challenge",
      label: "Wheel Game",
      title: "4. Wheel Explorer Game (5 Tap Quests!)",
      coachText:
        "The sharp/flat badges on the outside are hidden! Use the clock positions to tap the right slice directly on the wheel!",
      trick: "Clockwise steps = number of sharps. Counter-clockwise steps from 12:00 = number of flats!",
      challenges: [
        { targetIdx: 0, prompt: "Tap 12 o'clock (0 sharps, 0 flats)!", hint: "Home base right at the very top!" },
        { targetIdx: 2, prompt: "Tap the key 2 steps CLOCKWISE from C (2 sharps)!", hint: "1:00 is G (1♯), so 2:00 is...?" },
        { targetIdx: 11, prompt: "Tap the key with 1 FLAT (1 step left from C)!", hint: "11 o'clock!" },
        { targetIdx: 3, prompt: "Tap the Major key with 3 SHARPS (3 o'clock)!", hint: "C → G → D → ?" },
        { targetIdx: 9, prompt: "Tap the Major key with 3 FLATS (9 o'clock)!", hint: "C → F → B♭ → ?" },
      ],
    },
    {
      id: "wof_s5",
      type: "diagnostic",
      label: "Quiz",
      title: "5. Wheel of Fifths Mastery Check (6 Questions)",
      coachText: "Pass 5/6 (80%+) to earn +50 XP and unlock the Wheel Wizard trophy badge!",
      trick: "Picture the clock in your head: 1–5 o'clock = 1♯–5♯; 11–7 o'clock = 1♭–5♭!",
      questions: [
        {
          id: "wof_q1",
          signature: "diag:wof_q1",
          prompt: "If you start at G Major (1:00) and move 2 steps CLOCKWISE, which key do you land on?",
          hint: "1:00 G → 2:00 D → 3:00 ?",
          visualHtml: `<div class="rhythm-card">1:00 (G)  +2 steps clockwise → ?</div>`,
          audioAction: null,
          options: ["D Major (2♯)", "A Major (3♯)", "E Major (4♯)", "F Major (1♭)"],
          answerIndex: 1,
          explanation: "3 o'clock is A Major (3 sharps).",
        },
        {
          id: "wof_q2",
          signature: "diag:wof_q2",
          prompt: "Which Relative Minor twin sits inside the E♭ Major slice (9:00, 3 flats)?",
          hint: "Count 3 semitones down from E♭!",
          visualHtml: `<div class="rhythm-card">9:00 · Outer: E♭ Major  |  Inner: ?</div>`,
          audioAction: null,
          options: ["G minor", "C minor", "F minor", "B♭ minor"],
          answerIndex: 1,
          explanation: "E♭ Major and C minor share the 9 o'clock (3 flats) slice.",
        },
        {
          id: "wof_q3",
          signature: "diag:wof_q3",
          prompt: "Moving 1 step COUNTER-CLOCKWISE (left) on the wheel jumps by what interval?",
          hint: "C down to F (or C up to F is a 4th, C down to F is a 5th)!",
          visualHtml: `<div class="rhythm-card">12:00 (C)  ← 1 step left  11:00 (F)</div>`,
          audioAction: null,
          options: ["Down a Perfect 5th (or up a 4th)", "Up a Major 2nd", "Down a 3rd", "Up a Perfect 5th"],
          answerIndex: 0,
          explanation: "Clockwise = up a Perfect 5th; Counter-clockwise = down a Perfect 5th.",
        },
        {
          id: "wof_q4",
          signature: "diag:wof_q4",
          prompt: "Which two Enharmonic Twin Major keys meet at 6 o'clock at the bottom of the wheel?",
          hint: "6 sharps vs. 6 flats!",
          visualHtml: `<div class="rhythm-card">6:00 Bottom of the Wheel</div>`,
          audioAction: null,
          options: ["B and C♭", "F♯ and G♭", "D♭ and C♯", "E and F♭"],
          answerIndex: 1,
          explanation: "F♯ Major (6♯) and G♭ Major (6♭) meet at 6 o'clock.",
        },
        {
          id: "wof_q5",
          signature: "diag:wof_q5",
          prompt: "How many flats does the 8 o'clock slice (A♭ Major / F minor) have?",
          hint: "Count steps left from 12:00: 11 (1♭), 10 (2♭), 9 (3♭), 8 (?)",
          visualHtml: `<div class="rhythm-card">8:00 · A♭ Major / F minor</div>`,
          audioAction: null,
          options: ["2 flats", "3 flats", "4 flats", "5 flats"],
          answerIndex: 2,
          explanation: "8 o'clock is 4 steps left from 12:00 → 4 flats (B♭, E♭, A♭, D♭).",
        },
        {
          id: "wof_q6",
          signature: "diag:wof_q6",
          prompt: "At 5 o'clock (5 sharps), which Major and Relative Minor twins live together?",
          hint: "F-C-G-D-A → 1 semitone above A♯ = ?",
          visualHtml: `<div class="rhythm-card">5:00 · 5 Sharps</div>`,
          audioAction: null,
          options: ["E Major / C♯ minor", "B Major / G♯ minor", "D♭ Major / B♭ minor", "A Major / F♯ minor"],
          answerIndex: 1,
          explanation: "5 o'clock (5 sharps) = B Major / G♯ minor.",
        },
      ],
    },
    {
      id: "wof_s6",
      type: "summary",
      label: "Trophy",
      title: "Wheel Wizard Unlocked!",
      bookPointer: "Celebrate Theory L6 · Circle of Fifths",
      bookSkipLabel: "Claim +50 XP & Wheel Wizard Badge",
      passPct: 80,
    },
  ],
};
